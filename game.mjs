import { randomInt, randomBytes } from 'node:crypto'
import WORDS from './words.mjs'

export const MAX_ROUNDS = 8
export const MAX_PLAYERS = 12
export const limits = { adminGone: 90_000, online: 20_000 }

const uid = n => randomBytes(n).toString('hex')
const same = (a, b) => a.join() === b.join()
const norm = s => s.toLowerCase().replace(/[’ʼ`]/g, "'")
const clean = (s, max) => (typeof s === 'string' ? s : '').normalize('NFC').replace(/\s+/g, ' ').replace(/\p{C}/gu, '').trim().slice(0, max).trim()

export const fail = (message, status = 400) => { throw Object.assign(new Error(message), { user: true, status }) }

function shuffle(list) {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

const CODES = [1, 2, 3, 4].flatMap(a => [1, 2, 3, 4].flatMap(b => [1, 2, 3, 4].map(c => [a, b, c]))).filter(c => new Set(c).size === 3)

export const newRoom = used => ({ v: 1, mode: 'live', phase: 'lobby', players: [], admin: null, claims: [], used: used || [] })

const team = (S, t) => S.players.filter(p => p.team === t)
const byPub = (S, pub) => S.players.find(p => p.pub === pub)
const target = (S, b) => byPub(S, b.who) || fail('Цього гравця вже немає в грі')
const inLobby = S => S.phase === 'lobby' || fail('Гра вже йде')
const inGame = S => S.phase !== 'lobby' || fail('Гра ще не почалася')
const isAdmin = (S, me) => S.admin === me.pub
const adminOnly = (S, me) => isAdmin(S, me) || fail('Це може зробити лише адмін')
export const keyOf = S => [S.game, S.round, S.turn, S.phase, S.cur?.[S.turn]?.enc].join('|')

function drawWords(S, n) {
  let pool = WORDS.filter(w => !S.used.includes(w))
  if (pool.length < n) {
    S.used = (S.words || []).flat()
    pool = WORDS.filter(w => !S.used.includes(w))
  }
  const words = shuffle(pool).slice(0, n)
  S.used.push(...words)
  return words
}

function deal(S) {
  const recent = S.dealt.slice(-6)
  const code = shuffle(CODES).find(c => !recent.some(d => same(c, d)))
  S.dealt = [...recent, code]
  return code
}

function nextEnc(S, t) {
  const ps = team(S, t)
  const enc = ps[(ps.findIndex(p => p.pub === S.last[t]) + 1) % ps.length].pub
  S.last[t] = enc
  return enc
}

function newRound(S) {
  Object.assign(S, { round: S.round + 1, turn: 0, phase: 'clues' })
  S.cur = [0, 1].map(t => ({ enc: nextEnc(S, t), code: deal(S), clues: null, draft: ['', '', ''], own: null, hit: null, prop: null }))
}

function newGame(S) {
  if (team(S, 0).length < 2 || team(S, 1).length < 2) fail('У кожній команді має бути щонайменше двоє')
  const w = drawWords(S, 8)
  Object.assign(S, {
    game: uid(6), words: [w.slice(0, 4), w.slice(4)], dealt: [], last: [null, null], round: 0, swapped: [false, false],
    history: [[], []], score: [{ hit: 0, miss: 0 }, { hit: 0, miss: 0 }], winner: null, reason: null, revealed: false,
  })
  newRound(S)
}

const ahead = S => [0, 1].map(t => S.score[t].hit >= 2 || S.score[1 - t].miss >= 2)

const endsAfter = S => S.turn === 1 && (ahead(S).includes(true) || S.round >= MAX_ROUNDS)

function advance(S) {
  const over = endsAfter(S)
  if (S.turn === 0) return Object.assign(S, { turn: 1, phase: 'clues' })
  if (!over) return newRound(S)

  const good = ahead(S), points = S.score.map(s => s.hit - s.miss)
  S.phase = 'over'
  if (good[0] !== good[1]) {
    S.winner = good[0] ? 0 : 1
    S.reason = S.score[S.winner].hit >= 2 ? 'hit' : 'miss'
  } else {
    S.winner = points[0] === points[1] ? 'tie' : points[0] > points[1] ? 0 : 1
    S.reason = 'points'
  }
  S.revealed = S.winner !== 'tie'
}

const smallerTeam = S => (team(S, 0).length <= team(S, 1).length ? 0 : 1)
const full = S => S.players.length >= MAX_PLAYERS && fail(`У грі вже ${MAX_PLAYERS} гравців`)

function canJoin(S, name) {
  if (!name) fail("Напиши ім'я")
  full(S)
  if (S.players.some(p => norm(p.name) === norm(name))) fail("Таке ім'я вже є. Якщо це ти, вибери себе у списку нижче. Якщо ні, додай літеру прізвища.")
}

const claimsFor = (S, me) => S.claims.filter(c => {
  if (c.join) return me.team === c.team
  const p = byPub(S, c.pub)
  return p && (p.team === me.team || (S.phase === 'lobby' && isAdmin(S, me)))
})

function ask(S, token, claim) {
  S.claims = S.claims.filter(c => c.token !== token)
  if (S.claims.length >= 6) fail('Забагато запитів одразу. Спробуй за хвилину.')
  let num
  do num = randomInt(10, 100); while (S.claims.some(c => c.num === num))
  S.claims.push({ ...claim, token, num, ref: uid(4) })
}

function drop(S, p) {
  S.players = S.players.filter(x => x !== p)
  S.claims = S.claims.filter(c => c.pub !== p.pub)
  if (S.admin === p.pub) S.admin = S.players[0]?.pub ?? null
}

// Actions open to someone who is not a player yet.
const guest = {
  join(S, token, b) {
    const name = clean(b.name, 16)
    canJoin(S, name)
    if (S.phase !== 'lobby') return ask(S, token, { join: true, name, team: smallerTeam(S) })
    const p = { id: token, pub: uid(4), name, team: smallerTeam(S), ready: b.ready === true }
    S.players.push(p)
    S.admin ??= p.pub
  },
  claim(S, token, b) {
    const p = target(S, b)
    ask(S, token, { pub: p.pub, name: p.name })
  },
  cancel(S, token) { S.claims = S.claims.filter(c => c.token !== token) },
}

const actions = {
  join() {},
  allow(S, me, b) {
    const c = claimsFor(S, me).find(c => c.ref === b.ref) || fail('Запит уже неактуальний')
    S.claims = S.claims.filter(x => x !== c)
    if (b.yes !== true) return
    if (!c.join) {
      byPub(S, c.pub).id = c.token
      S.claims = S.claims.filter(x => x.pub !== c.pub)
      return
    }
    canJoin(S, c.name)
    S.players.push({ id: c.token, pub: uid(4), name: c.name, team: c.team, ready: true })
  },
  ready(S, me) { me.ready = true },
  mode(S, me, b) { inLobby(S); adminOnly(S, me); S.mode = b.mode === 'phone' ? 'phone' : 'live' },
  move(S, me, b) {
    inLobby(S)
    const p = target(S, b)
    if (p !== me) adminOnly(S, me)
    p.team = b.team === 1 ? 1 : 0
  },
  shuffle(S, me) {
    inLobby(S); adminOnly(S, me)
    shuffle(S.players).forEach((p, i) => { p.team = i % 2 })
  },
  kick(S, me, b) {
    inLobby(S); adminOnly(S, me)
    const p = target(S, b)
    if (p !== me) drop(S, p)
  },
  leave(S, me) { inLobby(S); drop(S, me) },
  admin(S, me, b, ctx) {
    if (!ctx.adminGone) fail('Адмін у грі')
    S.admin = me.pub
  },
  start(S, me) { inLobby(S); adminOnly(S, me); newGame(S) },
  again(S, me) { inGame(S); adminOnly(S, me); newGame(S) },
  lobby(S, me) { adminOnly(S, me); S.phase = 'lobby' },
  reset(S, me) { adminOnly(S, me); Object.assign(S, { ...newRoom(S.used), v: S.v }) },
  finish(S, me) {
    inGame(S); adminOnly(S, me)
    if (S.phase !== 'over') Object.assign(S, { phase: 'over', winner: null, reason: 'ended', revealed: true })
  },
  pass(S, me) {
    if (S.phase !== 'clues') fail('Передати хід можна лише до підказок')
    if (me.team !== S.turn) adminOnly(S, me)
    Object.assign(S.cur[S.turn], { enc: nextEnc(S, S.turn), code: deal(S) })
  },
  take(S, me, b, ctx) {
    inGame(S)
    const c = S.cur[S.turn]
    if (S.phase !== 'clues' || me.team !== S.turn || c.enc === me.pub || c.clues) fail('Зараз не можна')
    if (ctx.online(c.enc) && !isAdmin(S, me)) fail('Загадувач на зв\'язку')
    c.enc = S.last[S.turn] = me.pub
  },
  swap(S, me, b) {
    inGame(S)
    const t = me.team, c = S.cur[t], i = b.i
    if (S.round !== 1 || S.phase !== 'clues' || S.turn > t || c.clues || (S.turn === t && c.draft.some(Boolean))) fail('Слово можна замінити лише до перших підказок')
    if (S.swapped[t]) fail('Ваша команда вже замінила слово')
    if (![0, 1, 2, 3].includes(i)) fail('Обери слово')
    S.words[t][i] = drawWords(S, 1)[0]
    S.swapped[t] = true
  },
  draft(S, me, b) {
    inGame(S)
    const c = S.cur[S.turn], i = b.i
    if (S.mode !== 'live' || S.phase !== 'clues' || me.team === S.turn) fail('Зараз не можна')
    if (![0, 1, 2].includes(i)) fail('Немає такої підказки')
    c.draft[i] = clean(b.text, 60)
  },
  clues(S, me, b) {
    const t = S.turn, live = S.mode === 'live'
    if (S.phase !== 'clues' || (live ? me.team === t : S.cur[t].enc !== me.pub)) fail('Зараз не твій хід')
    const clues = (Array.isArray(b.clues) ? b.clues : []).map(x => clean(x, 60))
    if (clues.length !== 3 || clues.some(x => !x)) fail('Потрібні три підказки')
    const old = S.history[t].flatMap(r => r.clues).map(norm)
    if (!live) clues.forEach((x, i) => {
      const parts = norm(x).split(/[^\p{L}'-]+/u)
      const secret = S.words[t].find(w => parts.includes(norm(w)))
      if (secret) fail(`У підказці є секретне слово «${secret}»`)
      if (old.includes(norm(x)) || clues.findIndex(y => norm(y) === norm(x)) !== i) fail(`Підказка «${x}» вже була`)
    })
    S.cur[t].clues = clues
    S.phase = S.round === 1 ? 'own' : 'hit'
  },
  guess(S, me, b, ctx) {
    inGame(S)
    const t = S.turn, g = b.code, c = S.cur[t]
    if (S.phase !== 'hit' && S.phase !== 'own') fail('Зараз не твій хід')
    if (!Array.isArray(g) || g.length !== 3 || new Set(g).size !== 3 || g.some(n => ![1, 2, 3, 4].includes(n))) fail('Обери три різні цифри')
    const who = answerers(S)
    if (!who.includes(me)) fail('Зараз не твій хід')
    const agreed = c.prop && c.prop.by !== me.pub && same(c.prop.code, g)
    if (!agreed && who.filter(p => p === me || ctx.online(p.pub)).length > 1) {
      c.prop = { by: me.pub, code: g }
      return
    }
    c.prop = null
    if (S.phase === 'hit') {
      c.hit = g
      S.phase = 'own'
      return
    }
    c.own = g
    if (!same(g, c.code)) S.score[t].miss++
    if (c.hit && same(c.hit, c.code)) S.score[1 - t].hit++
    S.history[t].push({ round: S.round, code: c.code, clues: c.clues, own: c.own, hit: c.hit })
    S.phase = 'result'
  },
  next(S) { if (S.phase === 'result') advance(S) },
  reveal(S) { if (S.phase === 'over') S.revealed = true },
}
const KEYED = new Set(['clues', 'draft', 'guess', 'next', 'again', 'pass', 'take', 'finish'])

function answerers(S) {
  const t = S.turn
  return S.phase === 'hit' ? team(S, 1 - t) : team(S, t).filter(p => p.pub !== S.cur[t].enc)
}

const context = (S, seen, now) => {
  const ago = pub => now - (seen(pub) ?? 0)
  return { online: pub => ago(pub) < limits.online, adminGone: !!S.admin && ago(S.admin) > limits.adminGone }
}

function upgrade(S) {
  if (!S.cur) return
  for (const c of S.cur) Object.assign(c, { draft: c.draft || ['', '', ''], prop: c.prop || null })
  S.swapped ||= [false, false]
}

export function act(S, name, token, b, seen, now) {
  upgrade(S)
  const me = S.players.find(p => p.id === token)
  if (!me && Object.hasOwn(guest, name)) {
    if (!/^[a-f0-9]{16,64}$/.test(token || '')) fail('Онови сторінку')
    guest[name](S, token, b)
  } else {
    if (!Object.hasOwn(actions, name)) fail('Не знайдено', 404)
    if (!me) fail('Спершу приєднайся до гри')
    if (KEYED.has(name) && b.key !== keyOf(S)) fail(name === 'guess' ? 'Відповідь уже надіслано, гра пішла далі' : 'Гра вже пішла далі')
    const before = keyOf(S)
    actions[name](S, me, b, context(S, seen, now))
    if (keyOf(S) !== before) S.since = now
  }
  S.v++
}

export function view(S, token, seen, now) {
  upgrade(S)
  const me = S.players.find(p => p.id === token)
  const base = { v: S.v, mode: S.mode, phase: S.phase }
  if (!me) {
    const claim = S.claims.find(c => c.token === token)
    return { ...base, players: S.players.map(p => ({ who: p.pub, name: p.name, team: p.team })), pending: claim && { name: claim.name, num: claim.num, join: !!claim.join } }
  }
  const ctx = context(S, seen, now)
  Object.assign(base, {
    players: S.players.map(p => ({ who: p.pub, name: p.name, team: p.team, me: p === me, admin: p.pub === S.admin, ready: !!p.ready, online: p === me || ctx.online(p.pub), ago: seen(p.pub) ? Math.round((now - seen(p.pub)) / 1000) : null })),
    requests: claimsFor(S, me).map(c => ({ ref: c.ref, name: c.name, num: c.num, join: !!c.join, self: c.pub === me.pub })),
    me: { name: me.name, team: me.team, admin: isAdmin(S, me) },
    adminGone: ctx.adminGone && !isAdmin(S, me),
  })
  if (S.phase === 'lobby') return base
  const c = S.cur[S.turn], mine = c.enc === me.pub
  const afterTurn = S.turn === 0 ? S.cur[1].enc : null
  const prop = c.prop && { name: byPub(S, c.prop.by)?.name, code: c.prop.code, mine: c.prop.by === me.pub }
  return {
    ...base, key: keyOf(S), game: S.game, round: S.round, turn: S.turn, maxRounds: MAX_ROUNDS,
    score: S.score, winner: S.winner, reason: S.reason, revealed: S.revealed, since: S.since, now,
    words: S.words[me.team], theirs: S.phase === 'over' && S.revealed ? S.words[1 - me.team] : null,
    swapped: S.swapped[me.team], last: S.phase === 'result' && endsAfter(S),
    enc: byPub(S, c.enc)?.name, encOnline: ctx.online(c.enc), next: afterTurn && byPub(S, afterTurn)?.name,
    mine, code: mine && S.phase !== 'over' ? c.code : null, clues: c.clues, draft: S.phase === 'clues' ? c.draft : null,
    prop, answering: ['hit', 'own'].includes(S.phase) && answerers(S).includes(me),
    history: S.history,
  }
}
