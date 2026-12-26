export const TEAMS = ['Маяк', 'Хвиля']
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';')
const attrs = o => Object.entries(o).filter(([, v]) => v !== undefined && v !== false && v !== null).map(([k, v]) => v === true ? ` ${k}` : ` ${k}="${esc(v)}"`).join('')

const icon = (d, size = 20) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`
export const I = {
  mic: s => icon('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>', s),
  keys: s => icon('<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/>', s),
  share: s => icon('<path d="M12 3v12M7 8l5-5 5 5M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5"/>', s),
  eye: s => icon('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', s),
  shut: s => icon('<path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6A17 17 0 0 0 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6M9.9 9.9a3 3 0 0 0 4.2 4.2"/>', s),
  chev: s => icon('<path d="M6 9l6 6 6-6"/>', s),
  arrow: s => icon('<path d="M5 12h14M13 6l6 6-6 6"/>', s),
  check: s => icon('<path d="M5 12l5 5L20 7"/>', s),
  x: s => icon('<path d="M6 6l12 12M18 6L6 18"/>', s),
}
export const wave = () => '<svg class="wave" viewBox="0 0 132 28" fill="none" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 14h30l5-10 7 20 7-20 5 10h22" stroke="#F2542D"/><path d="M78 14l5-10 7 20 7-20 5 10h26" stroke="#3D6BFF"/></svg>'
export const teamColor = t => `c-t${t}`
export const initial = n => [...String(n || '?')][0].toUpperCase()

export const dot = c => `<span class="dot ${c}"></span>`
export const p = (t, cls = 'lead') => `<p class="${cls}">${t}</p>`

export const screen = (...parts) => parts.filter(Boolean).join('')

export const brand = (right = '') => `<div class="bar"><span class="brand">Радіотиша</span><span class="t-cap mute">${right}</span></div>`
export const subbar = (label, action) => `<div class="bar"><span class="t-smb">${label}</span>${action}</div>`

export function pill(t, s, me) {
  const hits = [0, 1].map(i => `<i class="hit${s.hit > i ? ' on' : ''}"></i>`).join('')
  const miss = [0, 1].map(i => `<i class="miss${s.miss > i ? ' on' : ''}">${I.x(10)}</i>`).join('')
  return `<span class="pill t-cap ${teamColor(t)}${me ? ' me' : ''}">${dot(teamColor(t))}<span class="name">${TEAMS[t]}</span>${hits}${miss}<span class="sr">${me ? 'Ваша команда. ' : ''}${TEAMS[t]}: перехоплень ${s.hit} з 2, збоїв ${s.miss} з 2.</span></span>`
}
export const hud = (score, me, label) => `<div class="hud">${pill(0, score[0], me === 0)}${pill(1, score[1], me === 1)}<span class="rnd t-cap mute">${label}</span></div>`
export const STEPS = ['Підказки', 'Перехоп\u00ADлення', 'Відгадка', 'Підсумок']
export const steps = (on, skip) => `<ol class="steps">${STEPS.map((x, i) => `<li class="${i === on ? 'on' : ''}${i === skip ? ' skip' : ''}"${i === on ? ' aria-current="step"' : ''}>${x}</li>`).join('')}</ol>`
export const top = (...rows) => `<div class="top">${rows.filter(Boolean).join('')}</div>`

export const kicker = (text, c = 'c-hot') => `<span class="kicker t-smb">${dot(c)}${text}</span>`
export function title(h, k, kc, lead, display) {
  return `<div class="title">${k ? kicker(k, kc) : ''}<h1 class="${display ? 't-display' : 't-h1'}" tabindex="-1">${h}</h1>${lead ? `<p class="lead">${lead}</p>` : ''}</div>`
}

export const card = (inner, cls = '') => `<div class="card ${cls}">${inner}</div>`
export const chead = (h, right = '') => `<div class="chead"><h2 class="t-h2">${h}</h2>${right}</div>`
export const count = t => `<span class="t-cap mute">${t}</span>`

export function btn(text, data = {}, kind = 'primary', ic) {
  const o = { ...data }
  const disabled = kind === 'disabled'
  return `<button type="${o.type || 'button'}" class="btn ${disabled ? '' : kind}"${attrs({ ...o, type: undefined, disabled })}>${ic ? ic() : ''}${text}</button>`
}
export const actions = (...items) => `<div class="actions">${items.filter(Boolean).join('')}</div>`
export const status = t => `<div class="status t-smb mute">${t}</div>`
export const foot = (...items) => `<div class="foot">${items.filter(Boolean).join('')}</div>`

export const tile = (n, cls = '') => `<span class="tile ${cls}">${esc(n)}</span>`
export const chip = (n, cls = '') => `<span class="chip ${cls}">${esc(n)}</span>`
export const code = ds => `<div class="code" aria-label="Код ${ds.join(' ')}">${ds.map(d => tile(d, 'lg')).join('')}</div>`
export const say = rows => `<ol class="say">${rows.map(([n, w]) => `<li>${tile(n)}<span>${esc(w)}</span></li>`).join('')}</ol>`
export const words = (ws, hidden) => `<div class="words${hidden ? ' hide' : ''}">${ws.map((w, i) => `<div class="word">${chip(i + 1)}<span>${esc(w)}</span></div>`).join('')}</div>`
export const wordsCard = (ws, hidden, label = 'Ваші секретні слова') => card(chead(label, `<button class="iconbtn" data-hide aria-pressed="${hidden}" aria-label="${hidden ? 'Показати слова' : 'Сховати слова від чужих очей'}">${hidden ? I.shut() : I.eye()}</button>`) + words(ws, hidden))

export function picker(i, clue, labels, sel, key) {
  return `<div class="picker"><span class="t-h2">${i + 1}. «${esc(clue)}»</span><div class="opts">${labels.map((l, n) => `<button class="opt" aria-pressed="${sel === n + 1}" data-pick="${esc(key)}" data-i="${i}" data-n="${n + 1}">${chip(n + 1)}<span>${l}</span></button>`).join('')}</div></div>`
}
export function field({ id, label, n, value = '', ph = '', err, ...rest }) {
  const extra = attrs({ id, value, placeholder: ph, autocomplete: 'off', ...rest })
  return `<div class="field"><label class="flabel" for="${esc(id)}">${n ? chip(n, 'sunk') : ''}${label}</label><input class="input${err ? ' err' : ''}"${extra}>${err ? `<p class="t-sm ferr">${esc(err)}</p>` : ''}</div>`
}
export const seg = (opts, on) => `<div class="seg" role="group">${opts.map(([k, text, ic]) => `<button aria-pressed="${on === k}" data-mode="${k}">${ic(16)}${text}</button>`).join('')}</div>`

export const av = (name, t) => `<span class="av ${teamColor(t)}">${esc(initial(name))}</span>`
export const row = (inner, cls = '') => `<div class="row ${cls}">${inner}</div>`
export const player = (pl, tag, sub, acts = '') => row(`${av(pl.name, pl.team)}<span class="grow">${esc(pl.name)}${tag ? `<span class="tag"> · ${tag}</span>` : ''}${sub ? `<span class="sub">${sub}</span>` : ''}</span>${acts ? `<span class="acts">${acts}</span>` : ''}`, 'player')
export const emptySeat = () => row(`<span class="av empty">+</span><span class="grow t-smb mute">вільне місце</span>`, 'player')
export const teamhead = t => `<span class="teamhead">${dot(teamColor(t))}${TEAMS[t]}</span>`
export const teamCard = (t, rows) => card(teamhead(t) + rows.join(''))
export const teams = (a, b, cls = '') => `<div class="teams ${cls}">${a}${b}</div>`

export function summary(id, label, n, inner) {
  return `<details class="summary" id="${id}"><summary><span>${label}${n != null ? `<span class="mute" style="font-weight:500"> · ${n}</span>` : ''}</span>${I.chev()}</summary><div>${inner}</div></details>`
}
export const outcome = (k, kc, head, lead, dark) => `<div class="outcome${dark ? ' dark' : ''}">${kicker(k, kc)}<h1 class="t-h1" tabindex="-1">${head}</h1><p class="t-sm lead">${lead}</p></div>`
export const resRows = rows => `<div class="rr">${rows.map(([c, n, w]) => `<div><span>«${esc(c)}»</span>${n === '?' ? tile('?', 'sm q') : tile(n, 'sm')}<span>${w}</span></div>`).join('')}</div>`
export const stat = (label, val, note, cls) => card(`<span class="t-cap mute">${label}</span><span class="num" style="font-size:20px">${esc(val)}</span><span class="t-smb ${cls}">${note}</span>`, 'stat')
export const two = (a, b, cls = '') => `<div class="two ${cls}">${a}${b}</div>`
export const timer = (label, since) => `<div class="timer"><span class="t-smb">${label}</span><span class="num" style="font-size:20px" data-since="${since || ''}">0:00</span></div>`
export const banner = (text, kind = '', action = '') => `<div class="banner ${kind}"><span class="grow">${text}</span>${action}</div>`
export const rec = (i, text, done) => row(`${chip(i, 'sunk')}<span class="grow t-smb${done ? '' : ' mute'}">${done ? esc(text) : 'слухаємо…'}</span><span class="${done ? 'ok' : 'mute'}" style="display:flex">${done ? I.check() : '…'}</span>`)
export const online = (pl, ok, label) => row(`${av(pl.name, pl.team)}<span class="grow t-smb">${esc(pl.name)}</span><span class="state ${ok ? 'c-ok' : 'c-bad'}">${dot(ok ? 'c-ok' : 'c-bad')}${label}</span>`)
export const notes = cols => `<div class="notes">${cols.map((col, i) => `<div>${chip(i + 1, 'sunk')}${col.map(x => `<span class="t-smb">${esc(x)}</span>`).join('') || '<span class="t-sm mute">—</span>'}</div>`).join('')}</div>`
export function roundRow(r, clues, code, res, cls) {
  return `<div class="round"><div class="bar" style="min-height:0"><span class="t-cap mute">Раунд ${r}</span><span class="t-cap ${cls}">${res}</span></div><div class="clues">${clues.map((w, i) => `<span>${chip(code ? code[i] : '?', code ? 'hot' : 'sunk')}${esc(w)}</span>`).join('')}</div></div>`
}
export const sheet = (...items) => `<div class="sheet" role="dialog" aria-modal="true"><span class="grip"></span>${items.filter(Boolean).join('')}</div>`
export const qrInvite = room => card(`<div class="invite"><div class="qr"><img src="/qr/${esc(room)}.svg" alt="QR-код із посиланням на гру"></div><div><span class="t-cap mute">Код гри</span><span class="codebig">${esc(room)}</span><span class="t-sm mute">Наведіть камеру на QR або введіть код на сайті</span></div></div>` + btn('Надіслати запрошення', { 'data-copy': true }, 'outline', I.share))
