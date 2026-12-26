import assert from 'node:assert/strict'
import fs from 'node:fs'
import net from 'node:net'
import os from 'node:os'
import path from 'node:path'
import { randomBytes } from 'node:crypto'

import { devServer } from './dev.mjs'

const DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'radiotysha-'))
const PORT = 4141, U = `http://127.0.0.1:${PORT}`
const srv = devServer(PORT, DIR, { IP_HEADER: 'x-test-ip', EMPTY_TTL_MS: 3000 })
const up = () => srv.up(), down = s => srv.down(s)

const tok = () => randomBytes(16).toString('hex')
let ipN = 0
const call = async (room, p, a, b = {}, raw) => {
  const r = await fetch(`${U}/api/${a}`, { method: 'POST', headers: { 'x-player': p, 'x-room': room, 'x-test-ip': `10.0.0.${ipN++ % 200}` }, body: raw ?? JSON.stringify(b) })
  return { ok: r.ok, status: r.status, ...await r.json() }
}
const get = async (room, p = '', ip = 'reader') => (await fetch(U + '/api/state', { headers: { 'x-player': p, 'x-room': room, 'x-test-ip': ip + (ipN++ % 50) } })).json()
const yes = async x => { const r = await x; assert(r.ok, JSON.stringify(r)); return r }
const no = async x => { const r = await x; assert(!r.ok && r.status < 500, JSON.stringify(r)); return r }
const create = async () => (await yes(call('', '', 'create'))).room
async function seat(names, mode = 'live') {
  const R = await create(), P = []
  for (const name of names) { const t = tok(); await yes(call(R, t, 'join', { name })); P.push(t) }
  if (mode === 'phone') await yes(call(R, P[0], 'mode', { mode }))
  return [R, P]
}
const FOUR = ['Оля', 'Іван', 'Марко', 'Леся']
const all = (R, P) => Promise.all(P.map(p => get(R, p)))
const swap = c => [c[1], c[0], c[2]]
let n = 0

async function answer(R, P, who, key, code) {
  await yes(call(R, P[who[0]], 'guess', { key, code }))
  if (who.length > 1) {
    const s = await get(R, P[who[1]])
    assert.deepEqual([s.prop.code, s.prop.mine, s.phase === (who.hit ? 'hit' : s.phase)], [code, false, true])
    await yes(call(R, P[who[1]], 'guess', { key, code }))
  }
}
async function turn(R, P, own, hit, live) {
  let v = await all(R, P)
  const { turn, round, key } = v[0], w = v.findIndex(s => s.mine), code = v[w].code
  assert.equal(v.filter(s => s.mine).length, 1)
  assert.equal(v[w].me.team, turn)
  v.forEach((s, i) => assert(i === w || (!s.code && !s.clues && !s.theirs)))
  const mates = v.flatMap((s, i) => s.me.team === turn && i !== w ? [i] : []), foes = v.flatMap((s, i) => s.me.team !== turn ? [i] : [])
  const clues = [1, 2, 3].map(() => 'підказка ' + n++)
  if (live) {
    await no(call(R, P[w], 'draft', { key, i: 0, text: clues[0] }))
    await no(call(R, P[w], 'clues', { key, clues }))
    await yes(call(R, P[foes[0]], 'draft', { key, i: 0, text: clues[0] }))
    assert.equal((await get(R, P[w])).draft[0], clues[0])
    await yes(call(R, P[foes.at(-1)], 'clues', { key, clues }))
  } else {
    await no(call(R, P[foes[0]], 'clues', { key, clues }))
    await no(call(R, P[w], 'clues', { key, clues: [`ой ${v[w].words[0]}, так`, 'а', 'б'] }))
    await yes(call(R, P[w], 'clues', { key, clues }))
  }
  let k = (await get(R, P[0])).key
  if (round > 1) {
    await no(call(R, P[mates[0]], 'guess', { key: k, code }))
    await answer(R, P, foes, k, hit ? code : swap(code))
    v = await all(R, P); v.forEach((s, i) => assert(i === w || !s.code)); k = v[0].key
  }
  for (const i of [w, foes[0]]) await no(call(R, P[i], 'guess', { key: k, code }))
  await answer(R, P, mates, k, own ? code : swap(code))
  k = (await get(R, P[0])).key
  await yes(call(R, P[0], 'next', { key: k }))
  await no(call(R, P[1], 'next', { key: k }))
  return { code, w }
}
const phoneTurn = (R, P, own, hit) => turn(R, P, own, hit, false)
const liveTurn = (R, P, own = 1, hit = 0) => turn(R, P, own, hit, true)
async function phoneRound(R, P, own, hit) {
  await phoneTurn(R, P, own[0], hit[1]); await phoneTurn(R, P, own[1], hit[0])
  return get(R, P[0])
}

const tests = {
  async 'phone mode: every way to finish'() {
    const [R, P] = await seat(FOUR, 'phone')
    await yes(call(R, P[0], 'start'))
    const again = async () => yes(call(R, P[0], 'again', { key: (await get(R, P[0])).key }))
    await phoneRound(R, P, [1, 1], [0, 0]); await phoneRound(R, P, [1, 1], [1, 0])
    let s = await phoneRound(R, P, [1, 1], [1, 0])
    assert.deepEqual([s.phase, s.winner, s.reason], ['over', 0, 'hit']); assert(s.theirs); await again()
    await phoneRound(R, P, [0, 1], [0, 0]); s = await phoneRound(R, P, [0, 1], [0, 0])
    assert.deepEqual([s.winner, s.reason], [1, 'miss']); await again()
    await phoneRound(R, P, [0, 0], [0, 0]); s = await phoneRound(R, P, [0, 0], [0, 0])
    assert.equal(s.winner, 'tie'); assert(!s.theirs)
    await yes(call(R, P[2], 'reveal')); assert((await get(R, P[0])).theirs); await again()
    for (let i = 1; i <= 8; i++) { s = await phoneRound(R, P, [1, 1], [0, 0]); assert.equal(s.phase, i < 8 ? 'clues' : 'over') }
  },
  async 'live mode: opponents type the clues, same rules and limit'() {
    const [R, P] = await seat(FOUR)
    await yes(call(R, P[0], 'start'))
    const words = (await all(R, P)).map(s => s.words), codes = []
    for (let i = 0; i < 16; i++) {
      const { code } = await liveTurn(R, P)
      assert(!codes.slice(-6).includes(code.join())); codes.push(code.join())
    }
    let s = await get(R, P[0])
    assert.deepEqual([s.phase, s.winner, s.reason], ['over', 'tie', 'points'])
    assert.deepEqual((await all(R, P)).map(s => s.words), words)
    await yes(call(R, P[0], 'again', { key: s.key }))
    await liveTurn(R, P); await liveTurn(R, P)
    await liveTurn(R, P, 1, 1); await liveTurn(R, P)
    s = await get(R, P[0]); assert.equal(s.score[1].hit, 1); assert.equal(s.phase, 'clues')
    await liveTurn(R, P, 1, 1); await liveTurn(R, P); s = await get(R, P[0])
    assert.deepEqual([s.phase, s.winner, s.reason], ['over', 1, 'hit']); assert(s.theirs)
  },
  async 'a team answer needs a second player, and either can change it'() {
    const [R, P] = await seat(['А', 'Б', 'В', 'Г', 'Ґ', 'Д'], 'phone')
    await yes(call(R, P[0], 'start'))
    await phoneTurn(R, P, 1, 0); await phoneTurn(R, P, 1, 0)
    let v = await all(R, P); const w = v.findIndex(s => s.mine), code = v[w].code
    await yes(call(R, P[w], 'clues', { key: v[0].key, clues: ['раз', 'два', 'три'] }))
    const foes = v.flatMap((s, i) => s.me.team !== v[0].turn ? [i] : []), mates = v.flatMap((s, i) => s.me.team === v[0].turn && i !== w ? [i] : [])
    let k = (await get(R, P[0])).key
    await yes(call(R, P[foes[0]], 'guess', { key: k, code: swap(code) }))
    await yes(call(R, P[foes[1]], 'guess', { key: k, code }))
    let s = await get(R, P[foes[0]]); assert.equal(s.phase, 'hit'); assert.deepEqual([s.prop.code, s.prop.mine], [code, false])
    assert.equal((await get(R, P[mates[0]])).answering, false)
    await yes(call(R, P[foes[2]], 'guess', { key: k, code }))
    s = await get(R, P[0]); assert.equal(s.phase, 'own'); assert.equal(s.prop, null)
    await answer(R, P, mates, s.key, code)
    assert.equal((await get(R, P[0])).phase, 'result')
  },
  async 'live mode: round 1 has no interception, finish reveals'() {
    const [R, P] = await seat(FOUR)
    await yes(call(R, P[0], 'start'))
    const v = await all(R, P), w = v.findIndex(s => s.mine), foe = v.findIndex(s => s.me.team !== v[w].me.team)
    await yes(call(R, P[foe], 'clues', { key: v[0].key, clues: ['а', 'б', 'в'] }))
    const s0 = await get(R, P[0]); assert.equal(s0.phase, 'own')
    await no(call(R, P[1], 'finish', { key: s0.key })); await yes(call(R, P[0], 'finish', { key: s0.key }))
    const s = await get(R, P[1]); assert.deepEqual([s.phase, s.winner, s.reason], ['over', null, 'ended']); assert(s.theirs)
  },
  async 'one word swap per team, only before the first clues'() {
    const [R, P] = await seat(FOUR)
    await yes(call(R, P[0], 'start'))
    const v = await all(R, P), w = v.findIndex(s => s.mine), foe = v.findIndex(s => s.me.team !== v[w].me.team)
    const before = v[w].words
    await no(call(R, P[w], 'swap', { i: 7 }))
    await yes(call(R, P[w], 'swap', { i: 2 }))
    const after = (await get(R, P[w])).words
    assert.notEqual(after[2], before[2]); assert.deepEqual([after[0], after[1], after[3]], [before[0], before[1], before[3]])
    await no(call(R, P[w], 'swap', { i: 1 }))
    await yes(call(R, P[foe], 'draft', { key: v[0].key, i: 0, text: 'щось' }))
    await yes(call(R, P[foe], 'swap', { i: 0 }))
    await no(call(R, P[foe], 'swap', { i: 0 }))
  },
  async 'the team can take a stuck turn'() {
    const [R, P] = await seat(FOUR)
    await yes(call(R, P[0], 'start'))
    const v = await all(R, P), w = v.findIndex(s => s.mine), mate = v.findIndex((s, i) => i !== w && s.me.team === v[w].me.team), foe = v.findIndex(s => s.me.team !== v[w].me.team)
    const admin = 0
    if (mate !== admin) await no(call(R, P[mate], 'take', { key: v[0].key }))
    await no(call(R, P[foe], 'take', { key: v[0].key }))
    if (w !== admin && v[admin].me.team === v[w].me.team) {
      await yes(call(R, P[admin], 'take', { key: v[0].key }))
      const s = await get(R, P[admin]); assert(s.mine); assert.deepEqual(s.code, v[w].code)
    }
  },
  async 'passing the turn gives a new person and a new code'() {
    const [R, P] = await seat(FOUR)
    await yes(call(R, P[0], 'start'))
    let v = await all(R, P); const w = v.findIndex(s => s.mine), mate = v.findIndex((s, i) => i !== w && s.me.team === v[w].me.team), foe = v.findIndex((s, i) => i !== 0 && s.me.team !== v[w].me.team)
    await no(call(R, P[foe], 'pass', { key: v[0].key })); await yes(call(R, P[mate], 'pass', { key: v[0].key }))
    const u = await all(R, P); assert(u[mate].mine && !u[w].code); assert.notDeepEqual(u[mate].code, v[w].code)
  },
  async 'only the admin manages, and the role moves on'() {
    const [R, P] = await seat(FOUR)
    const who = async i => (await get(R, P[i])).players.find(p => p.me).who
    for (const a of ['shuffle', 'start', 'lobby', 'reset']) await no(call(R, P[1], a))
    await no(call(R, P[1], 'move', { who: await who(0), team: 1 })); await no(call(R, P[1], 'kick', { who: await who(2) }))
    await no(call(R, P[1], 'admin'))
    await yes(call(R, P[1], 'move', { who: await who(1), team: 0 })); await yes(call(R, P[0], 'shuffle'))
    assert.equal((await get(R, P[0])).players.filter(p => p.team).length, 2)
    await yes(call(R, P[0], 'leave')); assert((await get(R, P[1])).me.admin)
    await yes(call(R, P[1], 'reset')); assert.equal((await get(R, P[1])).players.length, 0)
  },
  async 're-entry needs the team, and impostors can be told apart'() {
    const [R, P] = await seat(FOUR)
    const who = async i => (await get(R, P[i])).players.find(p => p.me).who
    await yes(call(R, P[0], 'start'))
    const v = await all(R, P), me = 0, mate = v.findIndex((s, i) => i && s.me.team === v[0].me.team), foe = v.findIndex(s => s.me.team !== v[0].me.team)
    const real = tok(), fake = tok(), w = await who(me)
    await yes(call(R, real, 'claim', { who: w })); await yes(call(R, fake, 'claim', { who: w }))
    const a = await get(R, real), b = await get(R, fake)
    assert(!a.words && !a.code && !a.me && a.pending.num !== b.pending.num)
    assert.equal((await get(R, P[foe])).requests.length, 0)
    const req = (await get(R, P[mate])).requests; assert.equal(req.length, 2)
    const ref = req.find(r => r.num === a.pending.num).ref
    await no(call(R, P[foe], 'allow', { ref, yes: true })); await no(call(R, fake, 'allow', { ref, yes: true }))
    await yes(call(R, P[mate], 'allow', { ref, yes: true }))
    assert((await get(R, real)).words); assert((await get(R, real)).me.admin)
    for (const t of [fake, P[me]]) { const s = await get(R, t); assert(!s.words && !s.me && !s.pending) }
  },
  async 're-entry in the lobby: alone, opponent, cancel, kick'() {
    const [R, P] = await seat(['Адмін'])
    const admin = (await get(R, P[0])).players[0].who, thief = tok()
    await yes(call(R, thief, 'claim', { who: admin })); assert(!(await get(R, thief)).me && (await get(R, P[0])).me.admin)
    await yes(call(R, thief, 'cancel')); assert(!(await get(R, thief)).pending)
    const B = tok(); await yes(call(R, B, 'join', { name: 'Бо' }))
    await yes(call(R, thief, 'claim', { who: admin })); assert.equal((await get(R, B)).requests.length, 0)
    const bo = (await get(R, B)).players.find(p => p.me).who, x = tok()
    await yes(call(R, x, 'claim', { who: bo })); await yes(call(R, P[0], 'kick', { who: bo })); assert(!(await get(R, x)).pending)
    await yes(call(R, B, 'join', { name: 'Бо' })); assert(!(await get(R, x)).pending)
  },
  async 'a newcomer can join a running game with approval'() {
    const [R, P] = await seat(FOUR)
    await yes(call(R, P[0], 'start'))
    const before = (await all(R, P)).map(s => s.words), t = tok()
    await no(call(R, t, 'join', { name: 'Оля' })); await yes(call(R, t, 'join', { name: 'Зоя' }))
    assert((await get(R, t)).pending.join)
    const v = await all(R, P), i = v.findIndex(s => s.requests.length)
    assert.equal(v.filter(s => s.requests.length).length, 2)
    await yes(call(R, P[i], 'allow', { ref: v[i].requests[0].ref, yes: true }))
    assert.deepEqual((await get(R, t)).words, v[i].words); assert.deepEqual((await all(R, P)).map(s => s.words), before)
    const Q = [...P, t], givers = new Set()
    for (let k = 0; k < 6; k++) givers.add((await liveTurn(R, Q)).w)
    assert.equal(givers.size, 5)
  },
  async '5 to 8 players: everyone gets a turn'() {
    for (const size of [5, 6, 7, 8]) {
      const [R, P] = await seat(Array.from({ length: size }, (_, i) => 'Гравець ' + i))
      await yes(call(R, P[0], 'start'))
      const givers = new Set(); for (let k = 0; k < 8; k++) givers.add((await liveTurn(R, P)).w)
      assert.equal(givers.size, size)
    }
  },
  async 'rooms are isolated, also under parallel load'() {
    const [A, pa] = await seat(FOUR), [B, pb] = await seat(FOUR)
    await yes(call(A, pa[0], 'start')); await yes(call(B, pb[0], 'start'))
    const wa = (await get(A, pa[0])).words, wb = (await get(B, pb[0])).words
    assert(!(await get(B, pa[0])).me); await no(call(B, pa[0], 'lobby'))
    for (let i = 0; i < 10; i++) await Promise.all([liveTurn(A, pa), liveTurn(B, pb)])
    await yes(call(A, pa[0], 'reset'))
    assert.deepEqual((await get(B, pb[0])).words, wb); assert.notDeepEqual(wa, wb)
  },
  async 'parallel taps act once'() {
    const [R, P] = await seat(FOUR)
    const r = await Promise.all(Array.from({ length: 6 }, () => call(R, P[0], 'start'))); assert.equal(r.filter(x => x.ok).length, 1)
    const { key } = await get(R, P[0])
    const q = await Promise.all(Array.from({ length: 6 }, () => call(R, P[0], 'again', { key }))); assert.equal(q.filter(x => x.ok).length, 1)
  },
  async 'restart keeps every phase'() {
    const [R, P] = await seat(FOUR, 'phone')
    await yes(call(R, P[0], 'start'))
    const check = async () => {
      const strip = v => v.map(({ players, encOnline, adminGone, now, ...s }) => s)
      const a = strip(await all(R, P)); await down(); await up(); assert.deepEqual(strip(await all(R, P)), a)
    }
    await check(); await phoneRound(R, P, [1, 1], [0, 0])
    const v = await all(R, P), w = v.findIndex(s => s.mine)
    await yes(call(R, P[w], 'clues', { key: v[0].key, clues: ['раз', 'два', 'три'] })); await check()
    await new Promise(r => setTimeout(r, 700)); const before = (await get(R, P[0])).key
    await down('SIGKILL'); await up(); assert.equal((await get(R, P[0])).key, before)
  },
  async 'bad input never breaks the server'() {
    const raw = line => new Promise(r => { const s = net.connect(PORT, '127.0.0.1', () => s.write(line + '\r\nHost: a\r\nConnection: close\r\n\r\n')); let t = ''; s.on('data', d => { t += d }); s.on('close', () => r(t)); s.on('error', () => r(t)) })
    for (const p of ['//', 'http://', '//[', '/%', '/api/__proto__']) assert.match(await raw(`GET ${p} HTTP/1.1`), /^HTTP\/1\.1 [34]\d\d/)
    const [R, P] = await seat(FOUR); await yes(call(R, P[0], 'start'))
    const v = (await get(R, P[0])).v
    for (const body of ['null', '[]', '5', '{', '"x"']) assert.equal((await call(R, P[0], 'next', {}, body)).status, 400)
    for (const a of ['__proto__', 'constructor', 'toString']) assert.equal((await call(R, P[0], a)).status, 404)
    for (const a of ['move', 'kick', 'allow', 'guess', 'clues', 'draft', 'swap', 'take', 'pass', 'claim', 'mode']) for (const b of [{}, { who: {}, ref: [], code: {}, clues: 5, key: {} }, { who: null, key: null }]) await no(call(R, P[1], a, b))
    assert.equal((await call(R, P[0], 'next', {}, 'x'.repeat(9000))).status, 413)
    assert.equal((await get(R, P[0])).v, v)
    const [L, Q] = await seat(FOUR); for (const a of ['guess', 'clues', 'draft', 'take', 'pass', 'finish', 'swap', 'next']) { const r = await call(L, Q[0], a, { key: '||' + '|lobby|', code: [1, 2, 3] }); assert(r.status < 500) }
  },
  async 'names are cleaned and limited'() {
    const R = await create(), t = tok()
    for (const name of ['', '   ', '\u200b', {}, null]) await no(call(R, tok(), 'join', { name }))
    await yes(call(R, t, 'join', { name: ' О\u200bля\u0000  К ' })); assert.equal((await get(R, t)).me.name, 'Оля К')
    await yes(call(R, t, 'join', { name: 'Інше' })); assert.equal((await get(R, t)).players.length, 1)
    await yes(call(R, tok(), 'join', { name: 'Андрій' })); await no(call(R, tok(), 'join', { name: 'Андрій'.normalize('NFD') })); await no(call(R, 'short', 'join', { name: 'Юра' }))
    for (let i = 0; i < 10; i++) await yes(call(R, tok(), 'join', { name: 'п' + i })); await no(call(R, tok(), 'join', { name: 'зайвий' }))
    const body = Buffer.from(JSON.stringify({ name: 'Оля' })), at = body.indexOf(0xd0) + 1, R2 = await create(), t2 = tok()
    await new Promise(r => { const s = net.connect(PORT, '127.0.0.1', async () => { s.write(`POST /api/join HTTP/1.1\r\nHost: a\r\nConnection: close\r\nx-room: ${R2}\r\nx-player: ${t2}\r\nContent-Length: ${body.length}\r\n\r\n`); s.write(body.subarray(0, at)); await new Promise(q => setTimeout(q, 60)); s.write(body.subarray(at)) }); s.resume(); s.on('close', r) })
    assert.equal((await get(R2, t2)).me.name, 'Оля')
  },
  async 'limits: room guessing and mass creation'() {
    let last; for (let i = 0; i < 35; i++) last = await fetch(U + '/api/state', { headers: { 'x-room': '000000', 'x-test-ip': 'guesser' } }); assert.equal(last.status, 429)
    for (let i = 0; i < 35; i++) last = await fetch(U + '/api/create', { method: 'POST', headers: { 'x-test-ip': 'spammer' } }); assert.equal(last.status, 429)
    assert((await get('000000')).gone)
  },
  async 'empty rooms expire'() {
    const R = await create()
    assert.equal((await get(R)).gone, undefined)
    await new Promise(r => setTimeout(r, 4500))
    assert((await get(R)).gone)
  },
  async 'a socket gets every change pushed'() {
    const [R, P] = await seat(FOUR)
    const ws = new WebSocket(`ws://127.0.0.1:${PORT}/api/live?room=${R}`), got = []
    await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no })
    ws.onmessage = e => got.push(JSON.parse(e.data))
    const next = async n => { for (let i = 0; i < 50 && got.length < n; i++) await new Promise(r => setTimeout(r, 50)); assert(got.length >= n, 'no push'); return got[n - 1] }
    ws.send(JSON.stringify({ pid: P[1] }))
    assert.equal((await next(1)).me.name, FOUR[1])
    await yes(call(R, P[0], 'start'))
    const s = await next(2)
    assert.equal(s.phase, 'clues'); assert.equal(s.me.name, FOUR[1]); assert.equal(s.words.length, 4)
    ws.close()
    const bad = new WebSocket(`ws://127.0.0.1:${PORT}/api/live?room=000000`)
    assert.equal(await new Promise(r => { bad.onopen = () => r('open'); bad.onerror = () => r('error') }), 'error')
  },
}

let failed = 0
await up()
for (const [name, run] of Object.entries(tests)) {
  try { await run(); console.log('ok   ' + name) } catch (e) { failed++; console.log('FAIL ' + name + '\n' + e.stack); if (!srv.alive) await up() }
}
await down()
fs.rmSync(DIR, { recursive: true })
console.log(failed ? `${failed} failed` : 'all passed')
process.exit(failed ? 1 : 0)
