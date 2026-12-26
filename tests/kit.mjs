import { expect } from '@playwright/test'

export const NAMES = ['Оленка', 'Юрко', 'Соломія', 'Максим', 'Ігор', 'Віра']
const SHOTS = process.env.SHOTS

export async function phone(browser, { width = 375, height = 667, seen = true, init } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height }, isMobile: true, hasTouch: true, locale: 'uk-UA', extraHTTPHeaders: { 'x-test-ip': `10.0.${Math.random() * 255 | 0}.${Math.random() * 255 | 0}` } })
  if (seen) await ctx.addInitScript(() => { try { localStorage.setItem('seen', '1') } catch {} })
  if (init) await ctx.addInitScript(init)
  const page = await ctx.newPage()
  page.errors = []
  page.on('pageerror', e => page.errors.push(e.message))
  return page
}

export const st = page => page.evaluate(() => window.st)
export const until = (page, fn, arg) => expect.poll(() => page.evaluate(fn, arg), { timeout: 15_000 }).toBeTruthy()
export const app = page => page.locator('#app')
export const btn = (page, name, scope = '#app') => page.locator(scope).getByRole('button', { name })

export async function confirm(loc) {
  await loc.click()
  await expect(loc).toHaveClass(/sure/)
  await loc.page().waitForTimeout(750)
  await loc.click()
}

export async function fits(page, name) {
  const over = await page.evaluate(() => Math.max(document.documentElement.scrollWidth, innerWidth)) - page.viewportSize().width
  expect(over, `${name} overflows by ${over}px`).toBeLessThanOrEqual(0)
  expect(page.errors, 'page errors').toEqual([])
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/${name}.png`, fullPage: true })
}

export async function create(page) {
  await page.goto('/')
  await btn(page, 'Створити гру').click()
  await expect(page.locator('#nm')).toBeVisible()
  return new URL(page.url()).pathname.slice(1)
}

export async function join(page, name) {
  await page.locator('#nm').fill(name)
  await btn(page, 'Приєднатися').click()
  await until(page, () => !!window.st?.me)
}

export async function lobby(browser, n = 4, opts = {}) {
  const ps = [await phone(browser, opts)]
  const room = await create(ps[0])
  await join(ps[0], NAMES[0])
  for (let i = 1; i < n; i++) {
    const p = await phone(browser, opts)
    await p.goto('/' + room)
    await join(p, NAMES[i])
    ps.push(p)
  }
  for (const p of ps) await until(p, n => window.st.players.length === n && window.st.players.every(x => x.ready) && window.ws?.readyState === 1, n)
  return { ps, room }
}

export async function start(ps, mode = 'live') {
  if ((await st(ps[0])).mode !== mode) {
    await ps[0].locator(`[data-mode="${mode}"]`).click()
    for (const p of ps) await until(p, m => window.st.mode === m, mode)
  }
  await btn(ps[0], 'Почати гру').click()
  for (const p of ps) await until(p, () => window.st.phase === 'clues')
}

export async function intro(ps) {
  for (const p of ps) {
    await expect(app(p)).toContainText('Ваші слова на всю гру')
    await btn(p, 'Зрозуміло, граємо').click()
  }
}

export async function game(browser, mode = 'live', n = 4, opts) {
  const g = await lobby(browser, n, opts)
  await start(g.ps, mode)
  await intro(g.ps)
  return g
}

export async function roles(ps) {
  const s = await Promise.all(ps.map(st))
  const t = s[0].turn
  const giver = ps[s.findIndex(x => x.mine)]
  return {
    t, giver,
    mates: ps.filter((p, i) => s[i].me.team === t && !s[i].mine),
    foes: ps.filter((p, i) => s[i].me.team !== t),
    team: k => ps.filter((p, i) => s[i].me.team === k),
  }
}

export const wrong = c => [c[1], c[2], c[0]]

export async function pick(page, code) {
  for (const i of [0, 1, 2]) await page.locator(`#app [data-pick][data-i="${i}"][data-n="${code[i]}"]`).click()
}

// The first answerer proposes; with a second one online the proposal needs agreement.
export async function answer(ps, team, code) {
  await expect.poll(async () => (await Promise.all(ps.map(p => p.evaluate(t => !!window.st.answering && window.st.me.team === t, team)))).filter(Boolean).length, { timeout: 15_000 }).toBeGreaterThan(0)
  const who = []
  for (const p of ps) if (await p.evaluate(t => !!window.st.answering && window.st.me.team === t, team)) who.push(p)
  const [first, second] = who
  await pick(first, code)
  if (second) {
    await btn(first, `Запропонувати команді ${code.join('‑')}`).click()
    await expect(app(first)).toContainText('Чекаємо згоди команди')
    await expect(app(second)).toContainText('пропонує')
    await btn(second, 'Погоджуюсь, надіслати').click()
  } else await btn(first, `Надіслати ${code.join('‑')}`).click()
}

export async function writeClues(ps, r, words) {
  const s = await st(r.giver)
  const clues = words ?? [0, 1, 2].map(i => `кл${s.round}${s.turn}${i}`)
  if (s.mode === 'live') {
    for (const i of [0, 1, 2]) await r.foes[i % r.foes.length].locator('#d' + i).fill(clues[i])
    await expect(r.giver.locator('#app')).toContainText(clues[2])
    await r.foes[0].locator('[data-send-draft]').click()
  } else {
    for (const i of [0, 1, 2]) await r.giver.locator('#c' + i).fill(clues[i])
    await btn(r.giver, 'Надіслати підказки').click()
  }
  return s.code
}

// One whole turn through the UI. hit/own: true = right code, false = wrong code.
export async function turn(ps, { hit = false, own = true } = {}) {
  for (const p of ps) await until(p, () => window.st.phase === 'clues')
  const r = await roles(ps)
  const code = await writeClues(ps, r)
  const s = await st(ps[0])
  if (s.round > 1) await answer(ps, 1 - r.t, hit ? code : wrong(code))
  await answer(ps, r.t, own ? code : wrong(code))
  for (const p of ps) await until(p, () => window.st.phase === 'result')
  return { ...r, code }
}

export async function next(ps) {
  await ps[0].locator('#app [data-a="next"]').click()
  for (const p of ps) await until(p, () => window.st.phase !== 'result')
}
