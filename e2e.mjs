import { spawn } from 'node:child_process'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'radiotysha-e2e-'))
const SHOTS = process.env.SHOTS
const PORT = 4151, U = `http://127.0.0.1:${PORT}`
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const sleep = ms => new Promise(r => setTimeout(r, ms))
let srv
const up = async () => { srv = spawn('node', ['server.mjs'], { env: { ...process.env, PORT, STATE: path.join(DIR, 's.json') }, stdio: ['ignore', 'pipe', 'inherit'] }); await new Promise(r => srv.stdout.once('data', r)) }
await up()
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

const steps = {
  async 'landing, create, tutorial, invite'(x) {
    const a = await phone(); await a.sees('від 4 людей'); await a.shot('01-landing')
    await a.tap('Створити гру'); await a.sees('Хто заходить першим'); await a.shot('02-first')
    x.url = U + '/' + await a.js('room'); assert.match(await a.js('room'), /^\d{6}$/)
    await enter(a, 'Оленка', false); await a.sees('Як грати · 1 з 5'); await a.tap('Далі'); await a.tap('Далі')
    for (const [i, n] of [[0, 2], [1, 4], [2, 1]]) await a.js(`document.querySelector('[data-pick=ex][data-i="${i}"][data-n="${n}"]').click()`)
    await a.sees('Саме так'); await a.tap('Далі'); await a.tap('Далі'); await a.sees('Наживо:'); await a.shot('03-tut5'); await a.tap('Зрозуміло'); await a.sees('Треба ще 3')
    x.ps = [a]
  },
  async 'typed name survives others joining'(x) {
    const b = await phone(x.url), c = await phone(x.url); await b.sees('Як тебе звати'); await b.type('#nm', 'Соломі')
    await enter(c, 'Юрко'); await sleep(1500)
    assert.equal(await b.js("document.querySelector('#nm').value+document.activeElement.id"), 'Соломіnm')
    await enter(b, 'Соломія'); const d = await phone(x.url, 360, 640); await enter(d, 'Максиміліан-Юрій'); x.ps.push(c, b, d)
    await x.ps[0].sees('Почати гру'); await x.ps[0].shot('04-lobby-admin'); await d.shot('05-lobby-member', true)
  },
  async 'live game to the end'(x) {
    const ps = x.ps; await ps[0].tap('Почати гру'); for (const p of ps) await p.sees('Раунд 1')
    for (let i = 0; i < 4; i++) {
      for (const p of ps) await p.until(`st.round===${1 + (i >> 1)}&&st.turn===${i % 2}&&st.phase==='clues'`)
      const g = await giver(ps); await g.sees('Дай три підказки вголос')
      if (i === 0) { await g.shot('06-live-giver'); for (const p of ps) if (p !== g) await p.shot((await p.js('st.turn===st.me.team')) ? '07-live-mate' : '08-live-foe') }
      await g.js("(()=>{const b=document.querySelector('[data-a=open]');b.click();b.click()})()"); await sleep(200); assert.equal(await g.js('st.phase'), 'clues')
      await sleep(700); await g.js("document.querySelector('[data-a=open]').click()")
      for (const p of ps) await p.sees('код був')
      if (i % 2 === 0) { await ps[1].tap('збій'); await ps[0].until("st.mark.miss") }
      if (i === 2) await ps[0].shot('09-live-result')
      await ps[2].tap(i === 3 ? 'Хто переміг' : i % 2 ? 'Раунд' : 'Далі: загадує')
    }
    for (const p of ps) await p.sees('два збої'); await ps[0].shot('10-over', true)
    assert.equal((await Promise.all(ps.map(p => p.text()))).filter(t => t.includes('Ви перемогли!')).length, 2)
  },
  async 'phone game, picks, pass, late join, re-entry'(x) {
    const ps = x.ps; await ps[0].tap('Керування грою'); await ps[0].tap('Змінити команди', 2); await ps[0].tap('У телефоні'); await ps[1].sees('Можна грати й на відстані'); await ps[0].tap('Почати гру')
    for (const p of ps) await p.until("st.phase==='clues'&&st.round===1")
    let g = await giver(ps); await g.tap('Передати хід іншому', 2).catch(async () => { await g.tap('Керування грою'); await g.tap('Передати хід іншому', 2) })
    await sleep(1500); const g2 = await giver(ps); assert(g2 && g2 !== g); g = g2
    const turn = async k => {
      for (const p of ps) await p.until("st.phase==='clues'"); const g = await giver(ps)
      for (const i of [0, 1, 2]) await g.type('#c' + i, `натяк ${k}${i}`)
      await sleep(1400); assert.equal(await g.js("document.querySelector('#c2').value"), `натяк ${k}2`); if (k === 0) await g.shot('11-phone-giver')
      await g.tap('Надіслати підказки')
      const answer = async (p, name) => { for (const i of [0, 1, 2]) await p.js(`document.querySelector('[data-guess]').closest('.card').querySelector('[data-i="${i}"][data-n="${i + 1}"]').click()`); if (name) await p.shot(name); await p.tap('Надіслати 1') }
      if (k > 1) { const foe = []; for (const p of ps) if (await p.js('st.turn!==st.me.team')) foe.push(p); await foe[0].sees('Перехопіть'); await answer(foe[0], k === 2 && '12-phone-hit') }
      for (const p of ps) if (p !== g && await p.js('st.turn===st.me.team')) { await p.sees('Відгадай код'); await answer(p) }
      for (const p of ps) await p.until("st.phase==='result'"); if (k === 2) await ps[0].shot('13-phone-result', true)
      await ps[3].js("document.querySelector('[data-a=next]').click()"); await sleep(300)
    }
    for (let k = 0; k < 3; k++) { await turn(k); if (await ps[0].js("st.phase==='over'")) break }
    const n = await phone(x.url); await n.sees('Ще не в грі?'); await n.shot('14-late', true); await n.type('#nm', 'Зоя'); await n.tap('Попроситися'); await n.sees('Чекаємо на дозвіл')
    const num = await n.js("document.querySelector('.num').textContent"); let host
    for (let i = 0; i < 20 && !host; i++) { for (const p of ps) if ((await p.text()).includes('Зоя хоче до вашої')) host = p; await sleep(150) }
    assert.equal(await host.js("document.querySelector('.ask .num').textContent"), num); await host.shot('15-request'); await host.tap('Пустити'); await n.until('!!st.me')
    const s = await phone(x.url); await s.tap('Оленка'); await s.sees('Чекаємо'); await s.tap('Скасувати'); await s.sees('Хто ти?')
  },
  async 'survives an outage, one 500, old replies and a restart'(x) {
    const p = x.ps[1]; await p.js('window.alive=1')
    await p.js("(()=>{const f=window.fetch;let n=0;window.fetch=(u,o)=>u==='/api/state'&&!n++?Promise.resolve(new Response('{\"error\":\"x\"}',{status:500})):f(u,o)})()"); await sleep(3000); assert.equal(await p.js('window.alive'), 1)
    const before = await p.js('st.key'); await new Promise(r => { srv.once('exit', r); srv.kill() }); await p.sees('Немає зв'); await up()
    await p.until("document.querySelector('#err').style.display==='none'"); assert.equal(await p.js('st.key+window.alive'), before + 1)
    await p.js("(()=>{const f=window.fetch;let n=0;window.fetch=async(u,o)=>{const r=await f(u,o);if(u==='/api/state'&&!n++){const t=(await r.json());t.round=99;await new Promise(q=>setTimeout(q,2500));return new Response(JSON.stringify(t))}return r}})()")
    for (let i = 0; i < 30; i++) { assert.notEqual(await p.js('st.round'), 99); await sleep(100) }
  },
  async 'blocked storage and an unknown room'() {
    const p = await phone('about:blank'); await p.cdp('Page.addScriptToEvaluateOnNewDocument', { source: "Object.defineProperty(window,'localStorage',{get(){throw new DOMException('no','SecurityError')}})" })
    await p.go(U); await p.sees('Створити гру'); await p.tap('Створити гру'); await enter(p, 'Приват'); await p.sees('Треба ще 3')
    const q = await phone(U + '/999999'); await q.sees('вже немає'); await q.shot('16-gone')
  },
}
let failed = 0; const x = {}
for (const [name, run] of Object.entries(steps)) { try { await run(x); console.log('ok   ' + name) } catch (e) { failed++; console.log('FAIL ' + name + '\n' + e.stack) ; break } }
if (errors.length) { failed++; console.log('page errors:\n' + [...new Set(errors)].join('\n')) }
srv.kill(); const closed = new Promise(r => chrome.once('exit', r)); chrome.kill(); await closed
fs.rmSync(DIR, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
console.log(failed ? 'failed' : 'browser checks passed'); process.exit(failed ? 1 : 0)
