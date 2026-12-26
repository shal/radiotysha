import {
  TEAMS, esc, I, wave, teamColor, p, brand, subbar, hud, steps, top, title, card, chead, count, btn, actions, status, foot,
  code, say, words, wordsCard, picker, field, seg, player, emptySeat, teamCard, teams, summary, outcome, resRows, stat, two,
  timer, banner, rec, online, notes, roundRow, sheet, qrInvite, chip,
} from './ui.js'

const PHASE = { clues: 0, hit: 1, own: 2, result: 3 }
const dash = c => c.join('‑')
const same = (a, b) => !!a && !!b && a.join() === b.join()

export const homeLink = () => btn('На головну: інша гра', { 'data-home': true }, 'link')
const helpLink = () => btn('Як грати', { 'data-tut': 0 }, 'link')

export function home(last) {
  return screen(
    title('Радіотиша', null, null, null, true), wave(),
    p('Гра для компанії від 4 людей. Дві команди, у кожного свій телефон. Передай код своїм так, щоб чужі не зрозуміли.'),
    last ? btn(`Повернутися до гри ${esc(last)}`, { 'data-room': last }) : '',
    card(chead('Нова гра') + p('Створи гру й покажи друзям QR-код. Реєстрація не потрібна.', 't-sm mute') + btn('Створити гру', { 'data-create': true })),
    `<form class="card" id="enter">${field({ id: 'rc', label: 'Маєш код гри?', ph: '6 цифр', inputmode: 'numeric', pattern: '[0-9]*', enterkeyhint: 'go', maxlength: 6 })}${btn('Зайти', { type: 'submit' }, 'outline')}</form>`,
    actions(helpLink(), p('Імена й ігри видаляються за добу після останнього ходу.', 't-sm mute" style="text-align:center')),
  )
}

export function gone(room) {
  return screen(
    brand(), title(`Гри ${esc(room)} вже немає`, null, null, 'Перевір код або створи нову. Ігри видаляються за добу після останнього ходу.'),
    card(chead('Нова гра') + p('Створи гру й покажи друзям QR-код.', 't-sm mute') + btn('Створити гру', { 'data-create': true })),
    actions(btn('На головну', { 'data-home': true }, 'link')),
  )
}

const screen = (...parts) => `<div class="screen">${parts.filter(Boolean).join('')}</div>`

export function guest(st, ui, room) {
  if (st.pending) return screen(
    brand(`Гра ${esc(room)}`),
    title('Чекаємо на дозвіл', null, null, `${st.phase === 'lobby' ? 'Адмін або твій напарник' : st.pending.join ? 'Хтось із команди, де менше людей,' : 'Хтось із твоєї команди'} має натиснути «Пустити» для імені ${esc(st.pending.name)}. Скажи їм номер:`),
    card(`<span class="waitnum">${st.pending.num}</span>`),
    actions(btn('Скасувати', { 'data-a': 'cancel' }, 'outline'), homeLink()),
  )
  const lob = st.phase === 'lobby'
  const back = st.players.map((pl, i) => `<button class="pickrow" data-claim="${pl.who}">${row(pl, i)}</button>`).join('')
  const form = `<form class="card" id="join">${field({ id: 'nm', label: lob ? 'Як тебе звати?' : 'Ще не в грі?', ph: "Ім'я", maxlength: 16, autocapitalize: 'words', enterkeyhint: 'go', err: ui.joinErr })}${btn(lob ? 'Приєднатися' : 'Попроситися в гру', { type: 'submit' })}${lob && !st.players.length ? p('Хто заходить першим, той адмін: ділить команди й починає гру.', 't-sm mute') : ''}</form>`
  if (lob) return screen(
    brand(`Гра ${esc(room)}`), title('Заходь у гру', null, null, "Тебе покликали в Радіотишу. Напиши ім'я, яке знають друзі."),
    form, back ? summary('dback', 'Я вже в грі, але мене викинуло', null, `<div>${back}</div>`) : '',
    actions(helpLink(), homeLink()),
  )
  return screen(
    brand(`Гра ${esc(room)}`), title('Гра вже йде. Хто ти?', null, null, 'Щоб повернутися, потрібен дозвіл твоєї команди.'),
    card(`<div>${back}</div>`, 'flat'), form, actions(homeLink()),
  )
}
const row = (pl, i) => `<div class="row"${i === 0 ? '' : ''}><span class="av ${teamColor(pl.team ?? 0)}">${esc([...pl.name][0].toUpperCase())}</span><span class="grow t-smb">${esc(pl.name)}</span><span class="mute" style="display:flex">${I.arrow()}</span></div>`

export function lobby(st, ui, room) {
  const a = st.me.admin, boss = st.players.find(x => x.admin)
  const byTeam = t => st.players.filter(x => x.team === t)
  const enough = [0, 1].every(t => byTeam(t).length > 1)
  const reading = st.players.filter(x => !x.ready && !x.me).map(x => x.name)
  const rowOf = x => {
    const tag = [x.me && 'ти', x.admin && !a && 'адмін'].filter(Boolean).join(' · ')
    const sub = !x.online ? "не на зв'язку" : x.ready ? '' : 'читає правила'
    const acts = a && ui.edit ? btn('Перевести', { 'data-move': x.who, 'data-to': 1 - x.team }, 'outline') + (x.me ? '' : btn('Вилучити', { 'data-kick': x.who, 'data-ask': 'Точно?' }, 'danger')) : ''
    return player(x, tag, sub, acts)
  }
  const teamOf = t => teamCard(t, [...byTeam(t).map(rowOf), ...(byTeam(t).length < 2 ? [emptySeat()] : [])])
  const modes = [['live', 'Наживо', I.mic], ['phone', 'У телефоні', I.keys]]
  const modeText = st.mode === 'live' ? 'Загадувач каже підказки вголос, суперники записують їх у телефон. Рахунок гра веде сама.' : 'Загадувач пише підказки в телефоні, усі відповідають там само. Можна грати й на відстані.'
  const modeCard = a ? card(chead('Як граємо') + seg(modes, st.mode) + p(modeText, 't-sm mute'))
    : card(chead('Як граємо', `<span class="kicker t-smb">${(st.mode === 'live' ? I.mic : I.keys)(16)}${st.mode === 'live' ? 'Наживо' : 'У телефоні'}</span>`) + p(modeText, 't-sm mute'))
  const short = [0, 1].find(t => byTeam(t).length < 2)
  const start = enough ? btn('Почати гру', { 'data-a': 'start', 'data-ask': reading.length ? `Ще читають правила: ${reading.join(', ')}. Почати?` : undefined })
    : `${status(`<span class="kicker c-bad bad">${'<span class="dot c-bad"></span>'}${st.players.length < 4 ? `Треба ще ${4 - st.players.length}: грають від 4 людей` : `У команді ${TEAMS[short]} має бути щонайменше двоє`}</span>`)}${btn('Почати гру', {}, 'disabled')}`
  if (a) return screen(
    brand('Ти адмін'), title('Збираємо команди'), qrInvite(room), teams(teamOf(0), teamOf(1), ui.edit ? 'edit' : ''),
    two(btn('Перемішати', { 'data-a': 'shuffle' }, 'outline'), btn(ui.edit ? 'Готово' : 'Змінити склад', { 'data-edit': true, 'aria-pressed': String(!!ui.edit) }, 'outline'), 'tight'),
    modeCard, actions(start),
    foot(helpLink(), btn('Скинути все', { 'data-a': 'reset', 'data-ask': 'Усі вийдуть і зайдуть заново. Точно?' }, 'link'), homeLink()),
  )
  const me = st.players.find(x => x.me)
  return screen(
    brand(`Гра ${esc(room)}`), title('Ти в грі', null, null, `Чекаємо, поки ${esc(boss?.name || 'адмін')} почне гру. Тримай телефон під рукою.`),
    teams(teamOf(0), teamOf(1)), modeCard,
    btn(`Перейти в ${TEAMS[1 - me.team]}`, { 'data-move': me.who, 'data-to': 1 - me.team }, 'outline'),
    actions(btn('Надіслати запрошення', { 'data-copy': true }, 'outline', I.share), btn('Вийти з гри', { 'data-a': 'leave', 'data-ask': 'Точно вийти? Натисни ще раз' }, 'link')),
    foot(helpLink()),
  )
}

const past = (st, t, n) => st.history[t].flatMap(r => r.code.includes(n) ? [r.clues[r.code.indexOf(n)]] : [])
const notesOf = (st, t) => [1, 2, 3, 4].map(n => past(st, t, n))
const pickLabels = (st, t, own, hidden) => [1, 2, 3, 4].map(n => own ? (hidden ? '' : esc(st.words[n - 1])) : esc(past(st, t, n).join(', ')) || '<span class="mute">ще не було</span>')

function gameTop(st) {
  const over = st.phase === 'over'
  const label = over ? `Раунд ${st.round}` : `Раунд ${st.round} з ${st.maxRounds}`
  return top(hud(st.score, st.me.team, label), over ? '' : steps(PHASE[st.phase], st.round === 1 ? 1 : undefined))
}

function stakes(st) {
  const s = st.score, out = []
  for (const t of [0, 1]) {
    if (s[t].hit === 1) out.push(`Ще одне перехоплення — і ${TEAMS[t]} виграє.`)
    if (s[t].miss === 1) out.push(`Ще один збій — і ${TEAMS[t]} програє.`)
  }
  return out.join(' ')
}

function answerScreen(st, ui) {
  const t = st.turn, own = st.phase === 'own', mine = st.me.team, k = st.key
  const tc = teamColor(mine)
  if (st.prop && !ui.repick[k]) {
    const labels = st.clues.map((c, i) => [c, st.prop.code[i], own ? (ui.hidden ? '' : esc(st.words[st.prop.code[i] - 1])) : esc(past(st, t, st.prop.code[i]).join(', ')) || 'ще не було'])
    if (st.prop.mine) return [
      title('Чекаємо згоди команди', 'Порадьтеся', tc, `Ти запропонував ${dash(st.prop.code)}. Відповідь піде, коли хтось іще з команди погодиться.`),
      code(st.prop.code), resRows(labels),
      actions(btn('Змінити відповідь', { 'data-repick': k }, 'outline')),
    ]
    return [
      title(`${esc(st.prop.name)} пропонує ${own ? 'відповідь' : 'перехопити'}`, 'Порадьтеся', tc),
      code(st.prop.code), resRows(labels),
      p('Відповідь піде, коли хтось іще з команди погодиться.', 't-sm mute'),
      actions(btn('Погоджуюсь, надіслати', { 'data-agree': true }), btn('Запропонувати інший код', { 'data-repick': k }, 'outline')),
    ]
  }
  const pk = ui.picks[k] ||= [0, 0, 0]
  const labels = pickLabels(st, t, own, ui.hidden)
  const team = st.players.filter(x => own ? x.team === t : x.team !== t).filter(x => x.online && (!own || x.name !== st.enc))
  const ready = !pk.includes(0)
  const go = ready ? btn(team.length > 1 ? `Запропонувати команді ${dash(pk)}` : `Надіслати ${dash(pk)}`, { 'data-guess': true })
    : btn(pk.some(Boolean) ? `Вибрано ${pk.filter(Boolean).length} з 3` : 'Вибери слово до кожної підказки', {}, 'disabled')
  return [
    own ? title(`Відгадай код ${esc(st.enc)}`, 'Твій хід', tc) : title('Перехопіть код', 'Твій хід', tc, 'Біля номерів — старі підказки суперників.'),
    ...st.clues.map((c, i) => picker(i, c, labels, pk[i], k)),
    actions(go),
  ]
}

function cluesInput(st, ui) {
  const fields = st.code.map((n, i) => field({ id: 'c' + i, label: ui.hidden ? 'Слово сховано' : esc(st.words[n - 1]), n, ph: 'Твоя підказка', maxlength: 60, enterkeyhint: i < 2 ? 'next' : 'send', 'data-k': `|${st.round}|c${i}` }))
  return [
    title('Загадай код напарнику', 'Твій хід', 'c-hot', `Код ${dash(st.code)} бачиш тільки ти. По одній підказці до кожного слова.`),
    ...fields,
    summary('dhint', 'Не знаю, що написати', null, p('Підійде слово, фраза, фільм, спільний спогад. Для «море» можна «Одеса» чи «відпустка».', 't-sm mute') + p('Не можна писати саме слово, натякати на літери чи номер або повторювати старі підказки.', 't-sm mute')),
    actions(btn('Надіслати підказки', { 'data-clues': true })),
  ]
}

function draftInput(st, foe) {
  const fields = [0, 1, 2].map(i => field({ id: 'd' + i, label: ['Перша підказка', 'Друга підказка', 'Третя підказка'][i], n: i + 1, ph: st.draft[i] ? '' : 'Слухаємо…', value: st.draft[i], maxlength: 60, enterkeyhint: i < 2 ? 'next' : 'send', 'data-draft': i }))
  return [
    title(`Запишіть, що каже ${esc(st.enc)}`, 'Ваш хід', teamColor(foe), 'По черзі, як чуєте. Пише будь-хто з команди, інші бачать одразу.'),
    ...fields,
    actions(btn(st.round === 1 ? 'Записали' : 'Записали, перехоплюємо', { 'data-send-draft': true })),
  ]
}

const drafted = st => st.draft.filter(Boolean).length
const draftCard = (st, label) => card(chead(label, count(`${drafted(st)} з 3`)) + `<div>${[0, 1, 2].map(i => rec(i + 1, st.draft[i], !!st.draft[i])).join('')}</div>`, 'flat')
const wordsBtn = () => btn('Ваші секретні слова', { 'data-words': true }, 'outline')

function stuck(st) {
  const enc = st.players.find(x => x.name === st.enc)
  const mine = st.players.filter(x => x.team === st.me.team)
  const ago = s => s == null || s < 60 ? "не на зв'язку" : `немає ${Math.round(s / 60)} хв`
  return [
    title(`${esc(st.enc)} не на зв'язку`, 'Хід застряг', 'c-bad', 'Схоже, телефон заблоковано або закрито вкладку.'),
    card(chead('Ваша команда') + `<div>${mine.map(x => online(x, x.online, x.online ? 'тут' : ago(x.ago))).join('')}</div>`, 'flat'),
    p(`Код буде новий. ${esc(enc?.name || '')} загадає наступного разу.`, 't-sm mute'),
    actions(btn('Загадаю цей хід я', { 'data-a': 'take' }), btn('Почекати ще', { 'data-dismiss-stuck': true }, 'link')),
  ]
}

function round(st, ui) {
  const t = st.turn, m = st.me.team, us = t === m, foe = 1 - t, live = st.mode === 'live', enc = esc(st.enc)
  const r1 = st.round === 1
  if (st.phase === 'clues') {
    if (st.mine) return live ? [
      title('Дай три підказки вголос', 'Твій хід'),
      say(st.code.map(n => [n, ui.hidden ? '' : st.words[n - 1]])),
      draftCard(st, `${TEAMS[foe]} записує`),
      actions(btn('Передати хід іншому', { 'data-a': 'pass', 'data-ask': 'Код буде новий. Натисни ще раз' }, 'link')),
    ] : cluesInput(st, ui)
    if (us) {
      if (!st.encOnline && ui.stuckOk !== st.key) return stuck(st)
      return live ? [
        title(`Загадує ${enc}`, 'Слухай', teamColor(m), `${TEAMS[foe]} записує підказки. Щойно запише, вибереш код тут.`),
        draftCard(st, 'Почуті підказки'), wordsCard(st.words, ui.hidden),
        actions(status(r1 ? 'У першому раунді суперники не перехоплюють' : 'Відповідаєш після суперників')),
      ] : [
        title(`${enc} пише підказки`, 'Чекай', 'c-mute', 'Щойно надішле, ти спробуєш відгадати код.'),
        timer(`${enc} думає`, st.since), wordsCard(st.words, ui.hidden),
        actions(status('Не підглядай у телефон напарника')),
      ]
    }
    if (live) return draftInput(st, m)
    return [
      title(`${TEAMS[t]} пише підказки`, 'Чекай', 'c-mute', `Пише ${enc}. ${r1 ? "У першому раунді просто запам'ятовуйте підказки." : 'Щойно надішле, ви першими спробуєте перехопити.'}`),
      timer(`${enc} думає`, st.since),
      card(chead('Що ми знаємо про суперників') + notes(notesOf(st, t))),
      actions(wordsBtn()),
    ]
  }
  if (st.phase === 'hit' || st.phase === 'own') {
    if (st.answering) return answerScreen(st, ui)
    const own = st.phase === 'own'
    if (st.mine) return [
      title(own ? 'Напарник відгадує твій код' : `${TEAMS[foe]} перехоплює твій код`, 'Чекай', 'c-mute', own ? 'Мовчи й не підказуй, навіть обличчям.' : 'Потім код вгадує напарник, і гра порахує результат сама.'),
      resRows(st.clues.map((c, i) => [c, st.code[i], ui.hidden ? '' : esc(st.words[st.code[i] - 1])])),
      actions(status('Нічого натискати не треба')),
    ]
    if (us) return [
      title(`${TEAMS[foe]} перехоплює ваш код`, 'Чекай', 'c-mute', 'Поки суперники радяться, подумай, що відповіси.'),
      timer(`${TEAMS[foe]} радиться`, st.since),
      card(chead(`Підказки ${enc}`) + resRows(st.clues.map(c => [c, '?', '…']))),
      actions(wordsBtn()),
    ]
    return [
      title(`${TEAMS[t]} відгадує свій код`, 'Чекай', 'c-mute', 'Ви вже відповіли. Скоро побачите код.'),
      timer(`${TEAMS[t]} думає`, st.since),
      card(chead('Що ми знаємо про суперників') + notes(notesOf(st, t))),
      actions(wordsBtn()),
    ]
  }
  if (st.phase === 'result') {
    const r = st.history[t].at(-1), ok = same(r.own, r.code), hit = same(r.hit, r.code)
    const head = hit ? (us ? 'Суперники перехопили ваш код' : 'Ви перехопили код!') : ok ? (us ? 'Ви відгадали код' : 'Суперники відгадали свій код') : us ? 'Збій: код не відгадано' : 'У суперників збій'
    const [k, kc] = hit ? [`${TEAMS[foe]} перехоплює`, teamColor(foe)] : ok ? [`Раунд ${st.round}`, 'c-ok'] : [`Раунд ${st.round}: збій`, 'c-bad']
    const next = st.last ? 'Хто переміг?' : t === 0 ? `Далі: загадує ${esc(st.next)}` : `Раунд ${st.round + 1}: загадує ${TEAMS[0]}`
    return [
      outcome(k, kc, head, `${TEAMS[t]}: код був ${dash(r.code)}. ${stakes(st)}`),
      resRows(r.clues.map((c, i) => [c, r.code[i], us && !ui.hidden ? esc(st.words[r.code[i] - 1]) : ''])),
      two(stat(us ? 'Ваша відповідь' : `${TEAMS[t]} сказала`, dash(r.own), ok ? 'правильно' : 'збій', ok ? 'ok' : 'bad'),
        r.hit ? stat(us ? `${TEAMS[foe]} сказала` : 'Ви перехоплювали', dash(r.hit), hit ? 'перехоплено' : 'не вийшло', hit === us ? 'bad' : 'ok') : stat('Перехоплення', '—', 'у 1-му раунді немає', 'mute')),
      actions(btn(next, { 'data-a': 'next' })),
    ]
  }
  return over(st, ui)
}

function over(st, ui) {
  const w = st.winner, m = st.me.team, win = w === 0 || w === 1
  const why = st.reason === 'points' ? 'За очками: перехоплення мінус збої.' : st.reason === 'hit' ? `${TEAMS[w]} двічі перехопила код.` : `У команди ${TEAMS[1 - w]} два збої.`
  const theirs = st.theirs ? card(chead('Слова суперників') + words(st.theirs)) : ''
  const ours = card(chead('Ваші слова') + words(st.words))
  const again = st.me.admin ? btn('Грати ще раз', { 'data-a': 'again' }) : status('Нову гру починає адмін')
  const review = btn('Огляд гри', { 'data-review': true }, 'link')
  if (w === null) return [outcome('Кінець гри', 'c-mute', 'Гру завершено', 'Переможця немає. Ось слова обох команд.'), theirs, ours, actions(again, review)]
  if (w === 'tie') {
    const pts = t => st.score[t].hit - st.score[t].miss
    return [
      outcome('Кінець гри', 'c-mute', 'Нічия', st.revealed ? 'Хто вгадав більше слів суперників, той і переміг.' : 'Останній крок: кожна команда вголос називає чотири слова суперників. Хто вгадає більше, той переміг.', true),
      two(...[0, 1].map(t => stat(TEAMS[t], `${pts(t)} очок`, `перехоплень: ${st.score[t].hit}, збоїв: ${st.score[t].miss}`, 'mute'))),
      theirs,
      theirs ? actions(again, review) : actions(btn('Відкрити слова обох команд', { 'data-a': 'reveal', 'data-ask': 'Усі вже назвали слова? Натисни ще раз' }), st.me.admin ? btn('Грати ще раз', { 'data-a': 'again' }, 'outline') : '', review),
    ]
  }
  return [outcome('Кінець гри', teamColor(w), w === m ? 'Ви перемогли!' : 'Цього разу перемогли суперники', `Перемогла команда ${TEAMS[w]}. ${why}`, true), theirs, ours, actions(again, review)]
}

export function review(st, ui, room) {
  const t = ui.reviewTeam ?? st.me.team
  const ws = t === st.me.team ? st.words : st.theirs
  const rows = st.history[t].map(r => {
    const ok = same(r.own, r.code), hit = same(r.hit, r.code)
    return roundRow(r.round, r.clues, r.code, hit ? 'перехопили' : ok ? 'відгадали' : 'збій', hit || !ok ? 'bad' : 'ok')
  })
  return screen(
    subbar(`Гра ${esc(room)}`, '<button class="link t-smb" data-review>Закрити</button>'),
    title('Огляд гри'),
    `<div class="seg" role="group">${[0, 1].map(x => `<button aria-pressed="${x === t}" data-rteam="${x}"><span class="dot ${teamColor(x)}"></span>${TEAMS[x]}</button>`).join('')}</div>`,
    ws ? card(words(ws)) : '',
    card(rows.join('') || p('Ще не було раундів.', 't-sm mute')),
    actions(btn('Поділитися підсумком', { 'data-share-review': true }, 'outline', I.share)),
  )
}

export function intro(st, ui) {
  return screen(
    gameTop(st),
    title('Ваші слова на всю гру', 'Гра почалась', 'c-hot', "Запам'ятайте їх. Незнайоме слово можна замінити, поки не почались підказки."),
    card(ui.swap ? `<div class="words">${st.words.map((w, i) => `<button class="word pick" data-swap="${i}" data-ask="Замінити «${esc(w)}»?">${chip(i + 1)}<span>${esc(w)}</span></button>`).join('')}</div>${p('Торкнись слова, яке хочеш замінити.', 't-sm mute')}`
      : words(st.words) + (st.swapped ? p('Ваша команда вже замінила слово.', 't-sm mute') : btn('Замінити одне слово', { 'data-swapmode': true }, 'outline') + p('Один раз на команду. Бачить уся ваша команда.', 't-sm mute'))),
    actions(btn('Зрозуміло, граємо', { 'data-intro': st.game })),
  )
}

export function game(st, ui, room) {
  const body = round(st, ui).filter(Boolean)
  const canPass = st.phase === 'clues' && st.turn === st.me.team && !st.mine
  const takeover = st.adminGone ? banner("Адмін не на зв'язку. Без адміна не змінити команди й не завершити гру.", '', '<button data-a="admin" data-ask="Стати адміном? Натисни ще раз">Стати адміном</button>') : ''
  return screen(
    gameTop(st), takeover, ...body,
    foot(helpLink(), st.me.admin ? btn('Керування грою', { 'data-admin-menu': true }, 'link') : '', canPass && st.encOnline ? btn('Передати хід', { 'data-a': 'pass', 'data-ask': 'Код буде новий. Натисни ще раз' }, 'link') : '', `<span class="t-cap mute" style="align-self:center">Гра ${esc(room)}</span>`),
  )
}

export function requestsSheet(st) {
  const r = (st.requests || [])[0]
  if (!r) return ''
  const head = r.self ? 'Хтось хоче зайти під твоїм іменем' : r.join ? `${esc(r.name)} хоче до вашої команди` : `${esc(r.name)} просить пустити назад`
  return sheet(
    `<h2 class="t-h2">${head}</h2>`,
    `<div class="kicker"><span class="t-sm mute">Номер запиту</span><span class="bignum">${r.num}</span></div>`,
    p(r.self ? 'Якщо це не ти з іншого телефона, відмов.' : 'Спитай уголос, чи в людини на екрані цей номер. Хто зайде, побачить ваші слова.', 't-sm mute'),
    two(btn('Пустити', { 'data-ref': r.ref, 'data-yes': 1 }), btn('Відмовити', { 'data-ref': r.ref }, 'outline').replace('class="btn outline"', 'class="btn outline" style="height:56px"'), 'tight'),
  )
}

export function adminSheet(st) {
  const over = st.phase === 'over', canPass = st.phase === 'clues'
  return sheet(
    `<div class="chead"><h2 class="t-h2">Керування грою</h2><button class="iconbtn" data-close aria-label="Закрити">${I.x()}</button></div>`,
    canPass ? btn('Передати хід іншому', { 'data-a': 'pass', 'data-ask': 'Код буде новий. Натисни ще раз' }, 'outline') : '',
    btn('Змінити команди', { 'data-a': 'lobby', 'data-ask': 'Гра закінчиться. Натисни ще раз' }, 'outline'),
    over ? '' : btn('Завершити й відкрити слова', { 'data-a': 'finish', 'data-ask': 'Слова побачать усі. Натисни ще раз' }, 'danger'),
    over ? '' : btn('Почати заново з новими словами', { 'data-a': 'again', 'data-ask': 'Рахунок зникне. Натисни ще раз' }, 'danger'),
    btn('Скинути все: усі заходять заново', { 'data-a': 'reset', 'data-ask': 'Усі вийдуть і зайдуть заново. Точно?' }, 'link'),
  )
}

export const wordsSheet = (st, ui) => sheet(`<div class="chead"><h2 class="t-h2">Ваші секретні слова</h2><button class="iconbtn" data-close aria-label="Закрити">${I.x()}</button></div>`, words(st.words, ui.hidden))

const EX = ['море', 'лікар', 'сніг', 'хліб'], EXC = ['халат', 'пекарня', 'пляж'], EXA = [2, 4, 1]
export const TUT_STEPS = 5
export function tutorial(i, ex, mode) {
  const body = [
    () => [title('У вас є чотири секретні слова', null, null, 'Ви граєте команда на команду. Ти й напарник бачите однакові слова під номерами. Суперники їх не бачать, у них свої.'), card(words(EX)), p('Це приклад. У грі слова будуть інші.', 't-sm mute')],
    () => [title('Один загадує код', null, null, 'Код — це три номери слів. Його бачить тільки той, хто зараз загадує.'), code(EXA), p('До кожного номера — підказка, у тому самому порядку:'), resRows(EXA.map((n, k) => [EXC[k], n, EX[n - 1]]))],
    () => [title('Напарник відгадує. Спробуй!', null, null, 'Три підказки — які це номери слів?'), ...EXC.map((c, k) => picker(k, c, EX, ex[k], 'ex')),
      ex.includes(0) ? '' : ex.join() === EXA.join() ? p('Так, код 2‑4‑1! Саме так і треба грати.', 't-smb ok') : p('Ще не те. Хто носить халат? Що печуть у пекарні?', 't-smb bad')],
    () => [title('Суперники підслуховують', null, null, 'Слів суперники не знають, але після кожного ходу код відкривається, і вони збирають підказки під номерами.'), card(chead('Що ми знаємо про суперників') + notes([['пляж', 'сіль'], ['халат'], [], ['хліб?']])), p('Почули «корабель» — схоже на номер 1. Вгадали весь код — це перехоплення.')],
    () => [title('Хто за ким ходить', null, null, 'Раунд: загадує Маяк, потім Хвиля. Кожен хід — чотири кроки.'), card(`<div>${['Підказки: загадувач дає три', 'Перехоплення: суперники вгадують код (з 2-го раунду)', 'Відгадка: своя команда вгадує код', 'Підсумок: гра рахує сама'].map((x, k) => `<div class="row">${chip(k + 1, 'sunk')}<span class="grow t-smb">${x}</span></div>`).join('')}</div>`, 'flat'),
      p(`<b>2 перехоплення</b> — ваша перемога. <b>2 збої</b> — поразка. Максимум 8 раундів, далі очки.`, 't-body'),
      p(mode === 'phone' ? 'У телефоні загадувач пише підказки сам.' : 'Наживо загадувач каже підказки вголос, а суперники записують їх у телефон.', 't-sm mute')],
  ][i]()
  return screen(
    subbar(`Як грати · ${i + 1} з ${TUT_STEPS}`, `<button class="link t-smb" data-tut="${TUT_STEPS}">Закрити</button>`),
    `<div class="progress">${Array.from({ length: TUT_STEPS }, (_, k) => `<span class="${k <= i ? 'on' : ''}"></span>`).join('')}</div>`,
    ...body,
    actions(btn(i === TUT_STEPS - 1 ? 'Зрозуміло!' : 'Далі', { 'data-tut': i + 1 }), i ? btn('Назад', { 'data-tut': i - 1 }, 'outline') : ''),
  )
}
