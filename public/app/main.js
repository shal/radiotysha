import * as S from './screens.js'

const $ = id => document.getElementById(id)
const room = location.pathname.slice(1)
const store = (() => { try { localStorage.setItem('_', '1'); localStorage.removeItem('_'); return localStorage } catch { return {} } })()
const newPid = () => [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join('')

let pid = store['pid:' + room] || '', st = null, busy = false, asked = 0, shown = 0, offset = 0
const ui = { hidden: store.hidden === '1', picks: {}, repick: {}, edit: false, joinErr: '', review: false, reviewTeam: null, sheet: null, swap: false, stuckOk: '', tut: -1, ex: [0, 0, 0] }

const call = (path, o = {}) => fetch(path, { ...o, headers: { 'x-player': pid, 'x-room': room, ...o.headers }, signal: AbortSignal.timeout?.(8000) })

function toast(msg, kind = 'bad', ms = 3500) {
  const t = $('toast')
  t.innerHTML = `<div class="banner ${kind}"><span class="grow">${msg}</span></div>`
  t.classList.add('on')
  clearTimeout(toast.t)
  if (ms) toast.t = setTimeout(() => t.classList.remove('on'), ms)
}
const untoast = () => { clearTimeout(toast.t); $('toast').classList.remove('on') }

const sig = e => e.id || JSON.stringify(e.dataset)
function patch(box, html) {
  if (box.dataset.html === html) return
  box.dataset.html = html
  const a = box.contains(document.activeElement) ? document.activeElement : null
  const key = a && sig(a), caret = a?.selectionStart, val = a?.tagName === 'INPUT' ? a.value : null
  const typed = [...box.querySelectorAll('input[id]:not([data-k]):not([data-draft])')].map(e => [e.id, e.value])
  const open = [...box.querySelectorAll('details[open]')].map(e => e.id)
  box.innerHTML = html
  for (const [i, v] of typed) if ($(i) && v) $(i).value = v
  for (const i of open) if (i && $(i)) $(i).open = true
  if (st?.game) box.querySelectorAll('input[data-k]').forEach(e => { e.value = store[st.game + e.dataset.k] || '' })
  const re = armedBtn(box); if (re) arm(re)
  if (a) {
    const e = [...box.querySelectorAll('button,input')].find(e => sig(e) === key)
    if (e) { if (val != null) e.value = val; e.focus({ preventScroll: true }); if (caret != null) e.setSelectionRange?.(caret, caret) }
  }
}

let armed = null
function arm(b) { b.was ??= b.innerHTML; b.textContent = b.dataset.ask; b.classList.add('sure') }
const armedBtn = box => armed && [...box.querySelectorAll('[data-ask]')].find(e => sig(e) === armed.sig)
function disarm() {
  const b = armedBtn(document); armed = null; clearTimeout(disarm.t)
  if (b?.was != null) { b.innerHTML = b.was; b.was = null; b.classList.remove('sure') }
}

function show(j, ok, n) {
  if (n < shown) return
  shown = n
  if (j.gone) return gone()
  if (!ok || !j.build) throw 0
  if (show.b && show.b !== j.build) return location.reload()
  show.b = j.build
  if (j.now) offset = Date.now() - j.now
  const k = j.me && j.key + j.me.name
  const vt = document.startViewTransition && draw.k && k && k !== draw.k && !document.hidden && !matchMedia('(prefers-reduced-motion: reduce)').matches
  st = j; tidy()
  if (vt) { const t = document.startViewTransition(draw); for (const x of [t.ready, t.finished, t.updateCallbackDone]) x?.catch(() => {}) } else draw()
  if (load.off) { load.off = false; untoast(); document.body.classList.remove('offline') }
}
async function load() {
  const n = ++asked
  try { const r = await call('/api/state'); show(await r.json(), r.ok, n) } catch { if (n >= shown) { load.off = true; toast("Немає зв'язку. Перепідключаємось… Слова й хід збережено.", '', 0); document.body.classList.add('offline') } }
}
let ws, ended = false
const connected = () => ws?.readyState === 1
function sync() { if (!connected()) return load(); ws.at = Date.now(); ws.send(JSON.stringify({ pid })) }
function connect() {
  if (ended || ws || document.hidden || !window.WebSocket || !room) return
  const s = ws = new WebSocket(location.origin.replace(/^http/, 'ws') + '/api/live?room=' + room)
  s.onopen = sync
  s.onmessage = e => { try { show(JSON.parse(e.data), true, ++asked) } catch {} }
  s.onclose = () => { if (ws === s) ws = null; setTimeout(connect, 2000) }
}
async function send(a, b = {}) {
  if (busy) return false
  busy = true
  if (a === 'join' || a === 'claim') { if (!pid) pid = newPid(); store['pid:' + room] = pid; store.last = room }
  let ok = false
  try {
    const r = await call('/api/' + a, { method: 'POST', body: JSON.stringify(b) }), j = await r.json()
    ok = r.ok
    if (!r.ok) { if (a === 'join') { ui.joinErr = j.error; draw() } else toast(j.error) }
  } catch { toast("Немає зв'язку, спробуй ще раз") }
  busy = false; sync()
  return ok
}
function tidy() {
  const k = 'game:' + room, old = store[k]
  if (!st.game || old === st.game) return
  if (old) for (const x of Object.keys(store)) if (x.startsWith(old + '|')) delete store[x]
  store[k] = st.game
}

function render(html, sheet = '') {
  patch($('app'), html)
  patch($('sheet'), sheet)
  document.body.classList.toggle('sheet-open', !!sheet)
}

function draw() {
  if (!room) return
  if (!st) return
  if (!st.me) return render(S.guest(st, ui, room))
  if (!store.seen && ui.tut < 0 && !draw.shown) { draw.shown = true; goTut(0) }
  if (store.seen && !st.players.find(x => x.me).ready && draw.ready !== pid && !busy) { draw.ready = pid; setTimeout(() => send('ready')) }
  awake()
  let html
  if (st.phase === 'lobby') html = S.lobby(st, ui, room)
  else if (ui.review && st.phase === 'over') html = S.review(st, ui, room)
  else if (st.round === 1 && st.phase === 'clues' && !store['intro:' + st.game]) html = S.intro(st, ui)
  else html = S.game(st, ui, room)
  const sheet = st.requests?.length ? S.requestsSheet(st) : ui.sheet === 'admin' && st.me.admin && st.phase !== 'lobby' ? S.adminSheet(st) : ui.sheet === 'words' && st.words ? S.wordsSheet(st, ui) : ''
  render(html, sheet)
  tick()
  const k = st.key + st.me.name
  if (draw.k !== k) {
    const h = $('app').querySelector('h1')
    $('say').textContent = [...$('app').querySelectorAll('.kicker,h1')].slice(0, 2).map(e => e.textContent).join('. ')
    const mine = !!$('app').querySelector('.title .kicker .c-hot, [data-clues], [data-guess], [data-send-draft]')
    document.title = (mine ? 'Твій хід · ' : '') + 'Радіотиша'
    if (draw.k) {
      if (document.activeElement?.tagName !== 'INPUT') scrollTo(0, 0)
      if (mine) { navigator.vibrate?.(200); const b = document.body; b.classList.remove('flash'); void b.offsetWidth; b.classList.add('flash'); setTimeout(() => b.classList.remove('flash'), 800) }
    }
    ui.swap = false
    draw.k = k
    if (h && document.activeElement === document.body) h.focus({ preventScroll: true })
  }
}

function tick() {
  for (const e of document.querySelectorAll('[data-since]')) {
    const since = +e.dataset.since
    if (!since) { e.textContent = ''; continue }
    const s = Math.max(0, Math.floor((Date.now() - offset - since) / 1000))
    e.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
  }
}
setInterval(tick, 1000)

function gone() {
  if (store.last === room) delete store.last
  delete store['pid:' + room]
  ended = true; const s = ws; ws = null; s?.close(); clearInterval(poll); ui.tut = -1; drawTut()
  render(S.gone(room))
}

function drawTut() {
  const e = $('tut'), on = ui.tut >= 0
  e.classList.toggle('on', on); $('app').inert = on; document.body.style.overflow = on ? 'hidden' : ''
  if (!on) { e.innerHTML = ''; delete e.dataset.html; return }
  patch(e, S.tutorial(ui.tut, ui.ex, st?.mode))
}
function goTut(n) {
  if (n >= S.TUT_STEPS) { ui.tut = -1; store.seen = 1; if (st?.me && !st.players.find(x => x.me).ready) send('ready') } else ui.tut = n
  drawTut(); $('tut').scrollTop = 0
  if (ui.tut >= 0) $('tut').querySelector('h1')?.focus()
}

async function create() {
  if (busy) return
  busy = true
  try { const r = await call('/api/create', { method: 'POST' }), j = await r.json(); if (r.ok) return location.href = '/' + j.room; toast(j.error) } catch { toast("Немає зв'язку, спробуй ще раз") }
  busy = false
}
async function copy(x) {
  try { await navigator.clipboard.writeText(x); return true } catch { return false }
}
async function share(text, url) {
  if (navigator.share) return navigator.share({ title: 'Радіотиша', text, url }).catch(() => {})
  toast((await copy(url ? `${text} ${url}` : text)) ? 'Скопійовано' : 'Не вийшло скопіювати', '', 2000)
}
async function awake() {
  try { if (!document.hidden && !awake.lock) { awake.lock = await navigator.wakeLock.request('screen'); awake.lock.addEventListener('release', () => { awake.lock = null }) } } catch {}
}

const draftTimers = {}
function sendDraft(i, text) {
  clearTimeout(draftTimers[i])
  draftTimers[i] = setTimeout(() => call('/api/draft', { method: 'POST', body: JSON.stringify({ key: st.key, i, text }) }).catch(() => {}), 350)
}

document.addEventListener('input', e => {
  const d = e.target.dataset
  if (d.k && st?.game) store[st.game + d.k] = e.target.value
  if (d.draft != null && st) sendDraft(+d.draft, e.target.value)
  if (e.target.id === 'nm' && ui.joinErr) { ui.joinErr = ''; e.target.classList.remove('err'); e.target.parentElement.querySelector('.ferr')?.remove() }
})
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (ui.tut >= 0) return goTut(S.TUT_STEPS); if (ui.sheet) { ui.sheet = null; draw() } }
  const m = e.key === 'Enter' && e.target.id?.match(/^([cd])([0-2])$/)
  if (!m) return
  e.preventDefault()
  if (m[2] < 2) $(m[1] + (+m[2] + 1))?.focus()
  else document.querySelector(m[1] === 'c' ? '[data-clues]' : '[data-send-draft]')?.click()
})
document.addEventListener('submit', e => {
  e.preventDefault()
  if (e.target.id === 'enter') { const c = $('rc').value.trim(); return /^(\d{4}|\d{6})$/.test(c) ? location.href = '/' + c : toast('Код гри — це 6 цифр') }
  send('join', { name: $('nm').value, ready: store.seen === '1' })
})
document.addEventListener('click', e => {
  if (e.target.id === 'sheet') { ui.sheet = null; return draw() }
  const b = e.target.closest('button'); if (!b) return
  const d = b.dataset
  if (d.ask) {
    if (armed?.sig !== sig(b)) { disarm(); armed = { sig: sig(b), t: Date.now() }; arm(b); disarm.t = setTimeout(disarm, 4000); $('say').textContent = d.ask; return }
    if (Date.now() - armed.t < 700) return
    clearTimeout(disarm.t); armed = null
  }
  if (d.tut != null) goTut(+d.tut)
  else if (d.pick) {
    const p = d.pick === 'ex' ? ui.ex : ui.picks[d.pick], n = +d.n
    p.forEach((x, j) => { if (x === n) p[j] = 0 }); p[+d.i] = n
    d.pick === 'ex' ? drawTut() : draw()
  }
  else if ('guess' in d) send('guess', { key: st.key, code: ui.picks[st.key] }).then(ok => { if (ok) delete ui.repick[st.key] })
  else if ('agree' in d) send('guess', { key: st.key, code: st.prop.code })
  else if (d.repick) { ui.repick[d.repick] = true; ui.picks[d.repick] = [0, 0, 0]; draw() }
  else if ('clues' in d) send('clues', { key: st.key, clues: [0, 1, 2].map(i => $('c' + i).value) })
  else if ('sendDraft' in d) { for (const i in draftTimers) clearTimeout(draftTimers[i]); send('clues', { key: st.key, clues: [0, 1, 2].map(i => $('d' + i).value) }) }
  else if ('edit' in d) { ui.edit = !ui.edit; draw() }
  else if ('hide' in d) { ui.hidden = !ui.hidden; store.hidden = ui.hidden ? '1' : '0'; draw() }
  else if (d.mode) send('mode', { mode: d.mode })
  else if ('create' in d) create()
  else if ('home' in d) location.href = '/'
  else if (d.room) location.href = '/' + d.room
  else if ('copy' in d) share(`Заходь у Радіотишу, код гри ${room}`, st.url)
  else if (d.ref) send('allow', { ref: d.ref, yes: !!d.yes })
  else if (d.claim) send('claim', { who: d.claim })
  else if (d.move) send('move', { who: d.move, team: +d.to })
  else if (d.kick) send('kick', { who: d.kick })
  else if ('adminMenu' in d) { ui.sheet = 'admin'; draw() }
  else if ('words' in d) { ui.sheet = 'words'; draw() }
  else if ('close' in d) { ui.sheet = null; draw() }
  else if ('review' in d) { ui.review = !ui.review; ui.reviewTeam = null; scrollTo(0, 0); draw() }
  else if (d.rteam) { ui.reviewTeam = +d.rteam; draw() }
  else if ('shareReview' in d) share(`Радіотиша: ${st.score.map((s, t) => `${['Маяк', 'Хвиля'][t]} ${s.hit} перехоп., ${s.miss} збоїв`).join(' · ')}`, location.origin)
  else if ('swapmode' in d) { ui.swap = true; draw() }
  else if (d.swap != null) send('swap', { i: +d.swap }).then(() => { ui.swap = false; draw() })
  else if (d.intro) { store['intro:' + d.intro] = '1'; draw() }
  else if ('dismissStuck' in d) { ui.stuckOk = st.key; draw() }
  else if (d.a) { if (['pass', 'lobby', 'finish', 'again', 'reset', 'take'].includes(d.a)) ui.sheet = null; send(d.a, { key: st.key }) }
})

const veil = on => document.body.classList.toggle('away', on)
addEventListener('pagehide', () => veil(true)); addEventListener('pageshow', () => veil(false))
document.addEventListener('visibilitychange', () => {
  veil(document.hidden)
  if (!room || ended) return
  if (document.hidden) { const s = ws; ws = null; return s?.close() }
  load(); connect()
})

let poll
async function start() {
  if (room) {
    load(); connect()
    poll = setInterval(() => document.hidden || busy || (connected() ? Date.now() - ws.at > 10000 && sync() : load()), 1200)
    return
  }
  render(S.home())
  if (store.last) try { const r = await call('/api/state', { headers: { 'x-room': store.last } }); r.ok ? render(S.home(store.last)) : r.status === 404 && delete store.last } catch {}
}
start()

Object.defineProperties(window, { st: { get: () => st }, ws: { get: () => ws } })
Object.assign(window, { room, send, draw, cache: { reset: () => document.querySelectorAll('[data-html]').forEach(e => delete e.dataset.html) } })
