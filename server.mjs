import http from 'node:http'
import fs from 'node:fs'
import os from 'node:os'
import { fileURLToPath } from 'node:url'
import { createHash, randomInt } from 'node:crypto'
import QR from 'qrcode'
import { act, fail, newRoom, upgrade, view } from './game.mjs'

const here = name => fileURLToPath(new URL(name, import.meta.url))
const PORT = process.env.PORT || 4040
const FILE = process.env.STATE || here('./state.json')
// Render sets RENDER_EXTERNAL_URL itself.
const PUBLIC_URL = (process.env.PUBLIC_URL || process.env.RENDER_EXTERNAL_URL)?.replace(/\/+$/, '')
// Set only behind a proxy that overwrites or appends this header, e.g. fly-client-ip or x-forwarded-for.
const IP_HEADER = process.env.CLIENT_IP_HEADER?.toLowerCase()

const MINUTE = 60_000
const ROOM_TTL = 24 * 60 * MINUTE
const EMPTY_TTL = 30 * MINUTE
const MAX_ROOMS = 2000
const MAX_BODY = 5000

const STATIC = {
  '/icon.svg': 'image/svg+xml', '/icon.png': 'image/png', '/og.png': 'image/png', '/manifest.webmanifest': 'application/manifest+json',
}
const BUILD = createHash('sha256').update(fs.readFileSync(here('./index.html'))).digest('hex').slice(0, 12)

// ---- rooms and storage

const rooms = new Map()
const seen = new Map()
const bootedAt = Date.now()
const seenIn = code => pub => seen.get(`${code}/${pub}`) ?? bootedAt
const expired = room => Date.now() - room.at > (room.players.length ? ROOM_TTL : EMPTY_TTL)

function newCode() {
  let code
  do code = String(randomInt(100_000, 1_000_000)); while (rooms.has(code))
  return code
}

function load() {
  let text
  try { text = fs.readFileSync(FILE, 'utf8') } catch (e) { if (e.code === 'ENOENT') return; throw e }
  try {
    for (const [code, room] of Object.entries(JSON.parse(text).rooms)) rooms.set(code, upgrade(room))
  } catch (e) {
    rooms.clear()
    const bad = `${FILE}.bad-${Date.now()}`
    fs.renameSync(FILE, bad)
    console.error(`state file is damaged, moved to ${bad}:`, e.message)
  }
}

let timer = null
function save() {
  clearTimeout(timer)
  timer = null
  try {
    const fd = fs.openSync(FILE + '.tmp', 'w', 0o600)
    try {
      fs.writeSync(fd, JSON.stringify({ rooms: Object.fromEntries(rooms) }))
      fs.fsyncSync(fd)
    } finally { fs.closeSync(fd) }
    fs.renameSync(FILE + '.tmp', FILE)
  } catch (e) {
    console.error('save failed, will retry:', e.message)
    timer = setTimeout(save, 5000)
  }
}
const saveSoon = () => { timer ??= setTimeout(save, 500) }

function purge() {
  let dropped = false
  for (const [code, room] of rooms) if (expired(room)) { rooms.delete(code); dropped = true }
  for (const key of seen.keys()) if (!rooms.has(key.split('/')[0])) seen.delete(key)
  if (dropped) saveSoon()
}

function getRoom(code, ip) {
  const room = rooms.get(code)
  if (room && !expired(room)) return room
  limit(ip, 'miss', 30, MINUTE)
  throw Object.assign(new Error('Такої гри немає'), { user: true, status: 404, gone: true })
}

// ---- rate limits: fixed windows per address

const windows = new Map()
function limit(ip, what, max, ms) {
  const key = `${what} ${ip}`, now = Date.now()
  let w = windows.get(key)
  if (!w || w.until < now) windows.set(key, w = { n: 0, until: now + ms })
  if (++w.n > max) fail('Забагато запитів. Спробуй за хвилину.', 429)
}

setInterval(() => {
  purge()
  for (const [key, w] of windows) if (w.until < Date.now()) windows.delete(key)
}, MINUTE).unref()

// ---- http

function clientIP(req) {
  const header = IP_HEADER && req.headers[IP_HEADER]
  return header ? String(header).split(',').at(-1).trim() : req.socket.remoteAddress
}

function baseURL(req) {
  if (PUBLIC_URL) return PUBLIC_URL
  const host = req.headers.host || ''
  if (/^[\w.-]+(:\d+)?$/.test(host) && !/^(localhost|127\.)/.test(host)) return `http://${host}`
  const nets = os.networkInterfaces()
  const ip = [...(nets.en0 || []), ...Object.values(nets).flat()].find(i => i.family === 'IPv4' && !i.internal)
  return `http://${ip?.address || 'localhost'}:${PORT}`
}

const HEADERS = {
  'cache-control': 'no-store',
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'no-referrer',
  'content-security-policy': "default-src 'self'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'",
}
function reply(res, status, type, body, extra) {
  if (res.headersSent) return res.end()
  res.writeHead(status, { ...HEADERS, 'content-type': type, ...extra })
  res.end(body)
}
const json = (res, status, o, extra) => reply(res, status, 'application/json', JSON.stringify(o), extra)

async function readBody(req) {
  req.setEncoding('utf8')
  let text = ''
  for await (const chunk of req) {
    text += chunk
    if (text.length > MAX_BODY) throw Object.assign(new Error('Забагато даних'), { user: true, status: 413, close: true })
  }
  let body
  try { body = JSON.parse(text || '{}') } catch { fail('Погані дані') }
  if (!body || typeof body !== 'object' || Array.isArray(body)) fail('Погані дані')
  return body
}

async function handle(req, res) {
  const url = URL.parse(req.url, 'http://x') || fail('Погана адреса')
  const path = url.pathname, get = req.method === 'GET' || req.method === 'HEAD'
  if (path === '/healthz') return json(res, 200, { ok: true })

  const ip = clientIP(req)
  limit(ip, 'all', 3000, MINUTE)

  if (get && /^\/(\d{4}|\d{6})?$/.test(path)) {
    const html = fs.readFileSync(here('./index.html'), 'utf8').replaceAll('{{BASE}}', baseURL(req))
    return reply(res, 200, 'text/html; charset=utf-8', html)
  }
  if (get && Object.hasOwn(STATIC, path)) return reply(res, 200, STATIC[path], fs.readFileSync(here('.' + path)), { 'cache-control': 'public, max-age=86400' })
  const qr = get && path.match(/^\/qr\/(\d{4}|\d{6})\.svg$/)
  if (qr) return reply(res, 200, 'image/svg+xml', await QR.toString(`${baseURL(req)}/${qr[1]}`, { type: 'svg', margin: 2 }))

  const token = req.headers['x-player'], code = req.headers['x-room']
  if (get && path === '/api/state') {
    const S = getRoom(code, ip), now = Date.now()
    const me = S.players.find(p => p.id === token)
    if (me) seen.set(`${code}/${me.pub}`, now)
    return json(res, 200, { ...view(S, token, seenIn(code), now), build: BUILD, room: code, url: `${baseURL(req)}/${code}` })
  }
  if (req.method !== 'POST' || !path.startsWith('/api/')) {
    return get && !path.startsWith('/api/') ? reply(res, 302, 'text/plain', '', { location: '/' }) : json(res, 404, { error: 'Не знайдено' })
  }

  const body = await readBody(req)
  const action = path.slice(5)
  if (action === 'create') {
    limit(ip, 'create', 30, 60 * MINUTE)
    purge()
    if (rooms.size >= MAX_ROOMS) fail('Зараз забагато ігор. Спробуй за кілька хвилин.', 503)
    const room = newCode()
    rooms.set(room, { ...newRoom(), at: Date.now() })
    saveSoon()
    return json(res, 200, { room })
  }
  const S = getRoom(code, ip), now = Date.now()
  act(S, action, token, body, seenIn(code), now)
  S.at = now
  saveSoon()
  json(res, 200, {})
}

load()
const server = http.createServer((req, res) => {
  handle(req, res).catch(e => {
    if (!e.user) console.error(e)
    const extra = e.close ? { connection: 'close' } : {}
    json(res, e.user ? e.status || 400 : 500, { error: e.user ? e.message : 'Щось зламалося', gone: e.gone }, extra)
  })
})
// Longer than typical proxy idle timeouts, so the proxy never reuses a closed connection.
server.keepAliveTimeout = 75_000
server.listen(PORT, '0.0.0.0', () => console.log(`listening on ${PORT}, open ${baseURL({ headers: {} })}`))

for (const signal of ['SIGTERM', 'SIGINT']) {
  process.on(signal, () => {
    save()
    server.close()
    server.closeAllConnections()
    process.exit(0)
  })
}
