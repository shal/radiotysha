import { spawn } from 'node:child_process'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { devServer } from './dev.mjs'

const DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'radiotysha-e2e-'))
const SHOTS = process.env.SHOTS
const PORT = 4151, U = `http://127.0.0.1:${PORT}`
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const sleep = ms => new Promise(r => setTimeout(r, ms))
const srv = devServer(PORT, DIR)
await srv.up()
const chrome = spawn(CHROME, ['--headless=new', '--disable-gpu', '--no-first-run', '--remote-debugging-port=0', `--user-data-dir=${DIR}/chrome`], { stdio: ['ignore', 'ignore', 'pipe'] })
const ws = new WebSocket(await new Promise(r => { let t = ''; chrome.stderr.on('data', d => { t += d; const m = t.match(/ws:\/\/\S+/); if (m) r(m[0]) }) }))
await new Promise(r => { ws.onopen = r })
let seq = 0; const waiting = new Map(), errors = []
ws.onmessage = e => {
  const m = JSON.parse(e.data)
  if (m.id) { const w = waiting.get(m.id); waiting.delete(m.id); m.error ? w.no(new Error(m.error.message)) : w.ok(m.result) }
  else if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text)
}
const cdp = (method, params = {}, sessionId) => new Promise((ok, no) => { const id = ++seq; waiting.set(id, { ok, no }); ws.send(JSON.stringify({ id, method, params, sessionId })) })

async function phone(url = U, width = 375, height = 667) {
  const { browserContextId } = await cdp('Target.createBrowserContext')
  const { targetId } = await cdp('Target.createTarget', { url: 'about:blank', browserContextId })
  const { sessionId: s } = await cdp('Target.attachToTarget', { targetId, flatten: true })
  await cdp('Page.enable', {}, s); await cdp('Runtime.enable', {}, s)
  await cdp('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: true }, s)
  const p = {
    js: async x => { const r = await cdp('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true }, s); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description); return r.result.value },
    go: async u => { await cdp('Page.navigate', { url: u }, s); await sleep(350) },
    text: () => p.js('document.body.innerText'),
    until: async (x, why = x) => { for (let i = 0; i < 60; i++) { if (await p.js(x).catch(() => false)) return; await sleep(100) } throw new Error(`timeout: ${why}\n${await p.text()}`) },
    sees: t => p.until(`document.body.innerText.toLowerCase().includes(${JSON.stringify(t.toLowerCase())})`, t),
    tap: async (t, times = 1) => {
      const find = `[...document.querySelectorAll('button,summary')].find(b=>(b.checkVisibility?.()??true)&&!b.closest('[inert]')&&(b.innerText.includes(${JSON.stringify(t)})||b.was?.includes(${JSON.stringify(t)})))`
      await p.until(`!!${find}&&!${find}.disabled`, 'button ' + t)
      for (let i = 0; i < times; i++) { if (i) await sleep(800); await p.js(`${find}.click()`) }
      await sleep(120)
    },
    type: (sel, v) => p.js(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});e.focus();e.value=${JSON.stringify(v)};e.dispatchEvent(new Event('input',{bubbles:true}))})()`),
    shot: async (name, full) => {
      const wide = await p.js('document.documentElement.scrollWidth-innerWidth'); assert(wide <= 0, `${name} overflows by ${wide}px`)
      if (!SHOTS) return
      const h = full ? await p.js('document.documentElement.scrollHeight') : height
      if (full) await cdp('Emulation.setDeviceMetricsOverride', { width, height: h, deviceScaleFactor: 1, mobile: true }, s)
      fs.writeFileSync(`${SHOTS}/${name}.png`, Buffer.from((await cdp('Page.captureScreenshot', {}, s)).data, 'base64'))
      if (full) await cdp('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: true }, s)
    },
    cdp: (m, a) => cdp(m, a, s),
  }
  await p.go(url)
  return p
}
const enter = async (p, name, skip = true) => { await p.until("!!document.querySelector('#nm')"); await p.type('#nm', name); await p.tap('Приєднатися'); if (skip) { await p.sees('Як грати ·'); await p.tap('Закрити') } }
const giver = async ps => { for (const p of ps) if (await p.js('!!st.mine')) return p }

const pick = (p, i, n) => p.js(`document.querySelector('#app [data-pick][data-i="${i}"][data-n="${n}"]').click()`)
const rot = c => [c[1], c[2], c[0]]
async function answer(ps, team, code, shot) {
  let who = []
  for (let n = 0; n < 60 && !who.length; n++) { for (const p of ps) if (await p.js(`!!st.answering&&st.me.team===${team}`)) who.push(p); if (!who.length) await sleep(100) }
  assert(who.length, `nobody in team ${team} is answering`)
  const [first, second] = who
  for (const i of [0, 1, 2]) await pick(first, i, code[i])
  if (shot) await first.shot(shot)
  if (second) {
    await first.tap('Запропонувати команді'); await second.sees('пропонує'); if (shot) await second.shot(shot + '-confirm')
    await first.sees('Чекаємо згоди'); await second.tap('Погоджуюсь')
  } else await first.tap('Надіслати')
}
const intro = async ps => { for (const p of ps) { await p.sees('Ваші слова на всю гру'); await p.tap('Зрозуміло, граємо') } }

const steps = {
  async 'landing, create, tutorial, invite'(x) {
    const a = await phone(); await a.sees('від 4 людей'); await a.shot('01-landing')
    await a.tap('Створити гру'); await a.sees('Хто заходить першим'); await a.shot('02-first')
    x.url = U + '/' + await a.js('room'); assert.match(await a.js('room'), /^\d{6}$/)
    await enter(a, 'Оленка', false); await a.sees('Як грати · 1 з 5'); await a.shot('03-tut1'); await a.tap('Далі'); await a.tap('Далі')
    for (const [i, n] of [[0, 2], [1, 4], [2, 1]]) await a.js(`document.querySelector('#tut [data-pick=ex][data-i="${i}"][data-n="${n}"]').click()`)
    await a.sees('Саме так'); await a.tap('Далі'); await a.tap('Далі'); await a.sees('суперники записують'); await a.shot('03-tut5'); await a.tap('Зрозуміло'); await a.sees('Треба ще 3')
    x.ps = [a]
  },
  async 'typed name survives others joining'(x) {
    const b = await phone(x.url), c = await phone(x.url); await b.sees('Як тебе звати'); await b.type('#nm', 'Соломі')
    await enter(c, 'Юрко'); await sleep(1500)
    assert.equal(await b.js("document.querySelector('#nm').value+document.activeElement.id"), 'Соломіnm')
    await enter(b, 'Соломія'); const d = await phone(x.url, 360, 640); await enter(d, 'Максиміліан-Юрій'); x.ps.push(c, b, d)
    await x.ps[0].sees('Почати гру'); await x.ps[0].shot('04-lobby-admin', true); await d.shot('05-lobby-member', true)
  },
  async 'lobby on small phones: code on one line, share text, icons'(x) {
    const a = x.ps[0]
    for (const w of [320, 375, 430]) {
      await a.cdp('Emulation.setDeviceMetricsOverride', { width: w, height: 700, deviceScaleFactor: 1, mobile: true }); await sleep(150)
      const [h, size, text] = await a.js("(()=>{const e=document.querySelector('.invite .codebig');return [e.getBoundingClientRect().height,parseFloat(getComputedStyle(e).fontSize),e.textContent]})()")
      assert.equal(text, await a.js('room')); assert(h < size * 1.5, `room code wraps at ${w}px: ${h}px high`)
      assert(await a.js('document.documentElement.scrollWidth<=innerWidth'), `lobby overflows at ${w}px`)
    }
    await a.cdp('Emulation.setDeviceMetricsOverride', { width: 375, height: 667, deviceScaleFactor: 1, mobile: true })
    await a.js("navigator.share=o=>{window.shared=o;return Promise.resolve()}"); await a.tap('Надіслати запрошення')
    const shared = await a.js('window.shared'); assert(shared.text.includes(await a.js('room')), JSON.stringify(shared)); assert.equal(shared.url, x.url)
    assert(await a.js("!!document.querySelector('meta[name=format-detection][content=\"telephone=no\"]')"))
    const icon = await a.js("fetch('/manifest.webmanifest').then(r=>r.json()).then(async m=>{const i=m.icons.find(i=>i.purpose==='maskable');const r=await fetch(i.src);return r.ok&&r.headers.get('content-type')})"); assert.equal(icon, 'image/png')
  },
  async 'a confirm button stays armed through pushes, then resets'(x) {
    const [a, , , d] = x.ps, ask = "[...document.querySelectorAll('#app button[data-ask]')].find(b=>b.checkVisibility())"
    await a.until(`!!${ask}`, 'confirm button')
    const label = await a.js(`${ask}.textContent`), question = await a.js(`${ask}.dataset.ask`)
    await a.js(`(()=>{const b=${ask};b.old=1;b.click()})()`); assert.equal(await a.js(`${ask}.textContent`), question)
    const me = await d.js("st.players.find(p=>p.me)"); await d.js(`send('move',{who:${JSON.stringify(me.who)},team:${1 - me.team}})`)
    await a.until(`st.players.find(p=>p.who===${JSON.stringify(me.who)}).team===${1 - me.team}`)
    await a.js("cache.reset();draw()")
    assert.equal(await a.js(`${ask}.old`), undefined, 'button was not re-rendered')
    assert.equal(await a.js(`${ask}.textContent`), question); assert(await a.js(`${ask}.classList.contains('sure')`))
    await sleep(4200); assert.equal(await a.js(`${ask}.textContent`), label)
    await d.js(`send('move',{who:${JSON.stringify(me.who)},team:${me.team}})`); await a.until(`st.players.find(p=>p.who===${JSON.stringify(me.who)}).team===${me.team}`)
  },
  async 'secrets blur when the app goes to the background'(x) {
    const a = x.ps[0], flip = h => a.js(`(()=>{Object.defineProperty(document,'hidden',{value:${h},configurable:true});document.dispatchEvent(new Event('visibilitychange'))})()`)
    await flip(true); assert.match(await a.js("getComputedStyle(document.querySelector('#app')).filter"), /blur/)
    await flip(false); assert.equal(await a.js("getComputedStyle(document.querySelector('#app')).filter"), 'none')
    await a.js("delete document.hidden"); await a.until('ws?.readyState===1', 'socket back')
  },
  async 'live game: opponents type, team confirms, to the end'(x) {
    const ps = x.ps; for (const p of ps) await p.until('ws?.readyState===1', 'socket'); await ps[0].tap('Почати гру')
    await ps[1].sees('Ваші слова на всю гру'); await ps[1].shot('06-intro')
    const before = await ps[1].js('st.words.join()'); await ps[1].tap('Замінити одне слово'); await ps[1].js("document.querySelector('[data-swap=\"1\"]').click()"); await sleep(800); await ps[1].js("document.querySelector('[data-swap=\"1\"]').click()")
    await ps[1].until(`st.words.join()!==${JSON.stringify(before)}`, 'word swapped'); await ps[1].sees('вже замінила слово')
    await intro(ps)
    for (let i = 0; i < 4; i++) {
      for (const p of ps) await p.until(`st.round===${1 + (i >> 1)}&&st.turn===${i % 2}&&st.phase==='clues'`)
      const g = await giver(ps), t = i % 2, code = await g.js('st.code'); await g.sees('Дай три підказки вголос')
      const foes = [], mates = []; for (const p of ps) if (p !== g) (await p.js('st.me.team') === t ? mates : foes).push(p)
      await foes[0].sees('Запишіть, що каже')
      for (const k of [0, 1, 2]) await foes[k % foes.length].type('#d' + k, `натяк ${i}${k}`)
      await g.sees(`натяк ${i}2`); await mates[0].sees(`натяк ${i}1`)
      if (i === 0) { await g.shot('07-live-giver'); await mates[0].shot('08-live-mate'); await foes[0].shot('09-live-foe') }
      await foes[1].until(`document.querySelector('#d0').value==='натяк ${i}0'`, 'draft synced to teammate')
      await foes[0].tap('Записали')
      if (i > 1) await answer(ps, 1 - t, rot(code), i === 2 && '10-intercept')
      await answer(ps, t, t === 0 ? rot(code) : code, i === 1 && '11-own')
      for (const p of ps) await p.until("st.phase==='result'"); if (i === 2) await ps[0].shot('12-result', true)
      await ps[2].tap(i === 3 ? 'Хто переміг' : i % 2 ? 'Раунд' : 'Далі: загадує')
    }
    for (const p of ps) await p.sees('два збої'); await ps[0].shot('13-over', true)
    assert.equal((await Promise.all(ps.map(p => p.text()))).filter(t => t.includes('Ви перемогли!')).length, 2)
    await ps[0].tap('Огляд гри'); await ps[0].sees('Раунд 2'); await ps[0].shot('14-review', true); await ps[0].tap('Закрити')
  },
  async 'phone game, pass, late join, re-entry'(x) {
    const ps = x.ps; await ps[0].tap('Керування грою'); await ps[0].tap('Змінити команди', 2); await ps[0].tap('У телефоні'); await ps[1].sees('Можна грати й на відстані'); await ps[0].tap('Почати гру')
    for (const p of ps) await p.until("st.phase==='clues'&&st.round===1"); await intro(ps)
    await ps[3].cdp('Emulation.setDeviceMetricsOverride', { width: 320, height: 568, deviceScaleFactor: 1, mobile: true }); await sleep(150)
    assert.deepEqual(await ps[3].js("[...document.querySelectorAll('.steps li')].filter(l=>l.scrollWidth>l.clientWidth+1).map(l=>l.textContent)"), [], 'step labels overflow at 320px')
    assert(await ps[3].js('document.documentElement.scrollWidth<=innerWidth'), 'game overflows at 320px')
    await ps[3].cdp('Emulation.setDeviceMetricsOverride', { width: 360, height: 640, deviceScaleFactor: 1, mobile: true })
    let g = await giver(ps); await ps[0].tap('Керування грою'); await ps[0].tap('Передати хід іншому', 2)
    await sleep(1500); const g2 = await giver(ps); assert(g2 && g2 !== g)
    const turn = async k => {
      for (const p of ps) await p.until("st.phase==='clues'"); const g = await giver(ps), t = await g.js('st.turn'), code = await g.js('st.code')
      for (const i of [0, 1, 2]) await g.type('#c' + i, `натяк ${k}${i}`)
      await sleep(1400); assert.equal(await g.js("document.querySelector('#c2').value"), `натяк ${k}2`); if (k === 0) await g.shot('15-phone-giver')
      for (const p of ps) if (p !== g && k === 0) await p.shot((await p.js('st.me.team')) === t ? '16-phone-mate' : '17-phone-foe')
      if (k === 1) {
        const enter = id => g.js(`document.querySelector('#${id}').dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}))`)
        await g.js("document.querySelector('#c0').focus()"); await enter('c0'); assert.equal(await g.js('document.activeElement.id'), 'c1')
        assert.equal(await g.js("document.querySelector('#c2').enterKeyHint"), 'send'); await enter('c2')
      } else await g.tap('Надіслати підказки')
      if (k > 1) await answer(ps, 1 - t, code)
      await answer(ps, t, code)
      for (const p of ps) await p.until("st.phase==='result'")
      await ps[3].until("!!document.querySelector('[data-a=next]')"); await ps[3].js("document.querySelector('[data-a=next]').click()"); await sleep(300)
    }
    for (let k = 0; k < 3; k++) await turn(k)
    const n = await phone(x.url); await n.sees('Ще не в грі?'); await n.shot('18-late', true); await n.type('#nm', 'Зоя'); await n.tap('Попроситися'); await n.sees('Чекаємо на дозвіл')
    const num = await n.js("document.querySelector('.waitnum').textContent"); let host
    for (let i = 0; i < 20 && !host; i++) { for (const p of ps) if ((await p.text()).includes('Зоя хоче до вашої')) host = p; await sleep(150) }
    assert.equal(await host.js("document.querySelector('.sheet .bignum').textContent"), num); await host.shot('19-request'); await host.tap('Пустити'); await n.until('!!st.me')
    const s = await phone(x.url); await s.tap('Оленка'); await s.sees('Чекаємо'); await s.tap('Скасувати'); await s.sees('Хто ти?')
  },
  async 'survives an outage, one 500, old replies and a restart'(x) {
    const p = x.ps[1]; await p.js('window.alive=1')
    await p.js("(()=>{const f=window.fetch;let n=0;window.fetch=(u,o)=>u==='/api/state'&&!n++?Promise.resolve(new Response('{\"error\":\"x\"}',{status:500})):f(u,o)})()"); await sleep(3000); assert.equal(await p.js('window.alive'), 1)
    const before = await p.js('st.key'); await srv.down(); await p.sees('Немає зв'); await p.shot('20-offline'); await srv.up()
    await p.until("!document.querySelector('#toast').classList.contains('on')"); assert.equal(await p.js('st.key+window.alive'), before + 1)
    await p.js("(()=>{const f=window.fetch;let n=0;window.fetch=async(u,o)=>{const r=await f(u,o);if(u==='/api/state'&&!n++){const t=(await r.json());t.round=99;await new Promise(q=>setTimeout(q,2500));return new Response(JSON.stringify(t))}return r}})()")
    for (let i = 0; i < 30; i++) { assert.notEqual(await p.js('st.round'), 99); await sleep(100) }
  },
  async 'blocked storage and an unknown room'() {
    const p = await phone('about:blank'); await p.cdp('Page.addScriptToEvaluateOnNewDocument', { source: "Object.defineProperty(window,'localStorage',{get(){throw new DOMException('no','SecurityError')}})" })
    await p.go(U); await p.sees('Створити гру'); await p.tap('Створити гру'); await enter(p, 'Приват'); await p.sees('Треба ще 3')
    const q = await phone(U + '/999999'); await q.sees('вже немає'); await q.shot('21-gone')
  },
}
let failed = 0; const x = {}
for (const [name, run] of Object.entries(steps)) { try { await run(x); console.log('ok   ' + name) } catch (e) { failed++; console.log('FAIL ' + name + '\n' + e.stack) ; break } }
if (errors.length) { failed++; console.log('page errors:\n' + [...new Set(errors)].join('\n')) }
await srv.down(); const closed = new Promise(r => chrome.once('exit', r)); chrome.kill(); await closed
fs.rmSync(DIR, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
console.log(failed ? 'failed' : 'browser checks passed'); process.exit(failed ? 1 : 0)
