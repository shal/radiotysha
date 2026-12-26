import { DurableObject } from 'cloudflare:workers'
import { randomInt } from 'node:crypto'
import QRCode from 'qrcode/lib/core/qrcode.js'
import QRSvg from 'qrcode/lib/renderer/svg-tag.js'
import HTML from '../index.html'
import { act, fail, limits, newRoom, view } from '../game.mjs'

const MINUTE = 60_000
const ROOM_TTL = 24 * 60 * MINUTE
const EMPTY_TTL = 30 * MINUTE
const MAX_BODY = 5000
const CODE = /^(\d{4}|\d{6})$/

const BUILD = (() => {
  let h = 2166136261
  for (let i = 0; i < HTML.length; i++) h = Math.imul(h ^ HTML.charCodeAt(i), 16777619)
  return (h >>> 0).toString(16)
})()

const HEADERS = {
  'cache-control': 'no-store',
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'no-referrer',
  'content-security-policy': "default-src 'self'; frame-ancestors 'none'; base-uri 'none'",
}
const reply = (status, type, body, extra) => new Response(body, { status, headers: { ...HEADERS, 'content-type': type, ...extra } })
const json = (status, o) => reply(status, 'application/json', JSON.stringify(o))
const gone = () => Object.assign(new Error('Такої гри немає'), { user: true, status: 404, gone: true })

function failure(e) {
  if (!e.user) console.error(e)
  return json(e.user ? e.status || 400 : 500, { error: e.user ? e.message : 'Щось зламалося', gone: e.gone })
}

async function limit(limiter, key) {
  if (!(await limiter.limit({ key })).success) fail('Забагато запитів. Спробуй за хвилину.', 429)
}

async function readBody(req) {
  const text = await req.text()
  if (text.length > MAX_BODY) fail('Забагато даних', 413)
  let body
  try { body = JSON.parse(text || '{}') } catch { fail('Погані дані') }
  if (!body || typeof body !== 'object' || Array.isArray(body)) fail('Погані дані')
  return body
}

const page = (base, host) => reply(200, 'text/html; charset=utf-8', HTML.replaceAll('{{BASE}}', base).replaceAll('{{BUILD}}', BUILD), {
  'content-security-policy': `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self' wss://${host} ws://${host}; frame-ancestors 'none'; base-uri 'none'; form-action 'self'`,
})

const roomOf = (env, code) => env.ROOMS.get(env.ROOMS.idFromName(code))

async function create(env, ip) {
  await limit(env.CREATE, ip)
  for (let i = 0; i < 5; i++) {
    const code = String(randomInt(100_000, 1_000_000))
    const res = await roomOf(env, code).fetch(`https://room/create?code=${code}`, { method: 'POST' })
    if (res.ok) return json(200, { room: code })
  }
  fail('Не вдалося створити гру. Спробуй ще раз.', 503)
}

async function route(req, env) {
  const url = new URL(req.url), path = url.pathname
  const get = req.method === 'GET' || req.method === 'HEAD'
  if (path === '/healthz') return json(200, { ok: true })

  const ip = (env.IP_HEADER && req.headers.get(env.IP_HEADER)) || req.headers.get('cf-connecting-ip') || 'local'
  await limit(env.ALL, ip)
  const base = env.PUBLIC_URL?.replace(/\/+$/, '') || url.origin

  if (get && /^\/(\d{4}|\d{6})?$/.test(path)) return page(base, url.host)
  const qr = get && path.match(/^\/qr\/(\d{4}|\d{6})\.svg$/)
  if (qr) return reply(200, 'image/svg+xml', QRSvg.render(QRCode.create(`${base}/${qr[1]}`), { margin: 2 }))
  if (!path.startsWith('/api/')) return get ? reply(302, 'text/plain', '', { location: '/' }) : json(404, { error: 'Не знайдено' })
  if (path === '/api/create' && req.method === 'POST') return create(env, ip)

  const live = path === '/api/live'
  if (!live && !(get && path === '/api/state') && req.method !== 'POST') return json(404, { error: 'Не знайдено' })
  const code = live ? url.searchParams.get('room') : req.headers.get('x-room')
  if (!CODE.test(code || '')) {
    await limit(env.MISS, ip)
    throw gone()
  }
  const headers = new Headers(req.headers)
  headers.set('x-base', base)
  const res = await roomOf(env, code).fetch(new Request(req, { headers }))
  if (res.status === 404) await limit(env.MISS, ip)
  return res
}

export default {
  async fetch(req, env) {
    try { return await route(req, env) } catch (e) { return failure(e) }
  },
}

// One object per room: it keeps the room in its own storage and pushes every change to the open sockets.
export class Room extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env)
    limits.online = Number(env.ONLINE_MS) || limits.online
    limits.adminGone = Number(env.ADMIN_GONE_MS) || limits.adminGone
    this.S = null
    this.seen = new Map()
    this.booted = Date.now()
    this.stored = 0
    // The object sleeps between messages and forgets memory, so an open socket counts as present and last-seen times live in storage.
    this.seenIn = pub => this.connected().has(pub) ? Date.now() : this.seen.get(pub) ?? this.booted
    ctx.blockConcurrencyWhile(async () => {
      this.S = (await ctx.storage.get('room')) ?? null
      this.seen = new Map(Object.entries((await ctx.storage.get('seen')) ?? {}))
    })
  }

  connected() {
    const tokens = new Set(this.ctx.getWebSockets().map(ws => ws.deserializeAttachment()?.token).filter(Boolean))
    return new Set((this.S?.players ?? []).filter(p => tokens.has(p.id)).map(p => p.pub))
  }

  see(pub, now) {
    this.seen.set(pub, now)
    if (now - this.stored < 5000) return
    this.stored = now
    this.ctx.storage.put('seen', Object.fromEntries(this.seen))
  }

  ttl(S) {
    return S.players.length ? Number(this.env.ROOM_TTL_MS) || ROOM_TTL : Number(this.env.EMPTY_TTL_MS) || EMPTY_TTL
  }

  alive(now) {
    return !!this.S && now - this.S.at <= this.ttl(this.S)
  }

  async save(S) {
    this.S = S
    await this.ctx.storage.put('room', S)
    await this.ctx.storage.setAlarm(S.at + this.ttl(S))
  }

  async fetch(req) {
    try { return await this.handle(req) } catch (e) { return failure(e) }
  }

  async handle(req) {
    const url = new URL(req.url), now = Date.now()
    if (url.pathname === '/create') {
      if (this.alive(now)) return json(409, {})
      await this.save({ ...newRoom(), code: url.searchParams.get('code'), at: now })
      return json(200, {})
    }
    if (!this.alive(now)) throw gone()

    const base = req.headers.get('x-base'), token = req.headers.get('x-player') || ''
    if (url.pathname === '/api/live') {
      if (req.headers.get('upgrade') !== 'websocket') fail('Потрібен WebSocket', 426)
      const [client, server] = Object.values(new WebSocketPair())
      this.ctx.acceptWebSocket(server)
      server.serializeAttachment({ base, token: '' })
      return new Response(null, { status: 101, webSocket: client })
    }
    if (url.pathname === '/api/state') return json(200, this.snapshot(token, base, now))

    const body = await readBody(req)
    act(this.S, url.pathname.slice(5), token, body, this.seenIn, now)
    this.S.at = now
    await this.save(this.S)
    for (const ws of this.ctx.getWebSockets()) this.push(ws, ws.deserializeAttachment(), now)
    return json(200, {})
  }

  snapshot(token, base, now) {
    const me = this.S.players.find(p => p.id === token)
    if (me) this.see(me.pub, now)
    return { ...view(this.S, token, this.seenIn, now), build: BUILD, room: this.S.code, url: `${base}/${this.S.code}` }
  }

  push(ws, a, now) {
    try {
      ws.send(JSON.stringify(this.alive(now) ? this.snapshot(a.token, a.base, now) : { gone: true }))
    } catch {}
  }

  // A socket says who it is in every message; the reply is that player's view.
  webSocketMessage(ws, msg) {
    let token = ''
    try { token = String(JSON.parse(msg).pid ?? '').slice(0, 64) } catch {}
    const a = { ...ws.deserializeAttachment(), token }
    ws.serializeAttachment(a)
    this.push(ws, a, Date.now())
  }

  webSocketClose(ws, code) {
    try { ws.close(code === 1005 ? 1000 : code) } catch {}
    const { token } = ws.deserializeAttachment() ?? {}
    const me = this.S?.players.find(p => p.id === token)
    if (me) { this.stored = 0; this.see(me.pub, Date.now()) }
  }

  async alarm() {
    if (this.alive(Date.now())) return this.ctx.storage.setAlarm(this.S.at + this.ttl(this.S))
    await this.ctx.storage.deleteAll()
    this.S = null
    for (const ws of this.ctx.getWebSockets()) {
      this.push(ws, {}, Date.now())
      ws.close(1000, 'gone')
    }
  }
}
