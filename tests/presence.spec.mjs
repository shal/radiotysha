import { test, expect } from '@playwright/test'
import { game, lobby, phone, roles, st, until, btn, app, confirm, fits, join } from './kit.mjs'

test('late player asks in, the team checks the number and lets them in', async ({ browser }) => {
  const { ps, room } = await game(browser, 'phone')
  const z = await phone(browser)
  await z.goto('/' + room)
  await expect(z.locator('h1')).toHaveText('Гра вже йде. Хто ти?')
  await expect(z.locator('[data-claim] .av.c-t1')).toHaveCount(2)
  await fits(z, 'P14-late')
  await z.locator('#nm').fill('Зоя')
  await btn(z, 'Попроситися в гру').click()
  await expect(z.locator('h1')).toHaveText('Чекаємо на дозвіл')
  const num = await z.locator('.waitnum').innerText()
  await fits(z, 'P15-waiting')
  const host = ps[0]
  await expect(host.locator('#sheet')).toContainText('Зоя хоче до вашої команди')
  await expect(host.locator('#sheet .bignum')).toHaveText(num)
  await fits(host, 'P13-request')
  await expect(ps[1].locator('#sheet .sheet')).toHaveCount(0)
  await host.locator('#sheet').getByRole('button', { name: 'Відмовити' }).click()
  await expect(z.locator('h1')).toHaveText('Гра вже йде. Хто ти?')
  await z.locator('#nm').fill('Зоя')
  await btn(z, 'Попроситися в гру').click()
  await expect(ps[2].locator('#sheet')).toContainText('Зоя хоче')
  await ps[2].locator('#sheet').getByRole('button', { name: 'Пустити' }).click()
  await until(z, () => !!window.st.me && window.st.me.team === 0)
  expect((await st(z)).words).toEqual((await st(ps[0])).words)
})

test('a player who lost the page asks back in, can cancel', async ({ browser }) => {
  const { ps, room } = await game(browser, 'phone')
  const s = await phone(browser)
  await s.goto('/' + room)
  await s.locator('[data-claim]').filter({ hasText: 'Юрко' }).click()
  await expect(s.locator('h1')).toHaveText('Чекаємо на дозвіл')
  await expect(ps[1].locator('#sheet')).toContainText('Хтось хоче зайти під твоїм іменем')
  await expect(ps[3].locator('#sheet')).toContainText('Юрко просить пустити назад')
  await btn(s, 'Скасувати').click()
  await expect(s.locator('h1')).toHaveText('Гра вже йде. Хто ти?')
  await expect(ps[1].locator('#sheet .sheet')).toHaveCount(0)
  await s.locator('[data-claim]').filter({ hasText: 'Юрко' }).click()
  await ps[3].locator('#sheet').getByRole('button', { name: 'Пустити' }).click()
  await until(s, () => window.st.me?.name === 'Юрко')
})

test('in the lobby a dropped player picks themselves from the list', async ({ browser }) => {
  const { ps, room } = await lobby(browser, 2)
  const s = await phone(browser)
  await s.goto('/' + room)
  await s.locator('#dback summary').click()
  await s.locator('[data-claim]').filter({ hasText: 'Юрко' }).click()
  await ps[0].locator('#sheet').getByRole('button', { name: 'Пустити' }).click()
  await until(s, () => window.st.me?.name === 'Юрко')
})

test('a stuck turn: the giver drops, a teammate takes it', async ({ browser }) => {
  test.setTimeout(120_000)
  const { ps } = await game(browser, 'phone')
  const r = await roles(ps)
  const name = (await st(r.giver)).enc
  await r.giver.context().close()
  const m = r.mates[0]
  await expect(m.locator('h1')).toHaveText(`${name} не на зв'язку`, { timeout: 30_000 })
  await expect(app(m)).toContainText('Хід застряг')
  await fits(m, 'P19-offline-giver')
  await btn(m, 'Почекати ще').click()
  await expect(m.locator('h1')).toHaveText(`${name} пише підказки`)
  await m.reload()
  await btn(m, 'Загадаю цей хід я').click()
  await until(m, () => window.st.mine)
  await expect(app(m)).toContainText('Загадай код напарнику')
})

test('the admin drops: anyone can take over', async ({ browser }) => {
  test.setTimeout(120_000)
  const { ps } = await game(browser, 'live')
  await ps[0].context().close()
  const b = ps[1]
  await expect(b.locator('.banner')).toContainText("Адмін не на зв'язку", { timeout: 40_000 })
  await fits(b, 'P31-admin-gone')
  await confirm(b.locator('.banner [data-a="admin"]'))
  await until(b, () => window.st.me.admin)
  await expect(btn(b, 'Керування грою')).toBeVisible()
  await expect(ps[2].locator('.banner')).toHaveCount(0)
})

test('connection loss shows a toast and recovers; secrets blur and hide', async ({ browser }) => {
  const { ps } = await game(browser, 'phone')
  const r = await roles(ps)
  const p = r.mates[0]
  await p.context().setOffline(true)
  await p.evaluate(() => window.ws?.close())
  await expect(p.locator('#toast')).toContainText("Немає зв'язку", { timeout: 10_000 })
  await expect(p.locator('#app')).toHaveCSS('opacity', '0.4')
  await fits(p, 'P32-offline')
  await p.context().setOffline(false)
  await expect(p.locator('#toast')).not.toHaveClass(/on/, { timeout: 15_000 })

  await p.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')) })
  await expect(p.locator('#app')).toHaveCSS('filter', /blur/)
  await p.evaluate(() => { delete document.hidden; document.dispatchEvent(new Event('visibilitychange')) })
  await expect(p.locator('#app')).toHaveCSS('filter', 'none')

  await p.locator('[data-hide]').click()
  await expect(p.locator('.words.hide')).toBeVisible()
  await p.reload()
  await expect(p.locator('.words.hide')).toBeVisible()
  await p.locator('[data-hide]').click()
  await expect(p.locator('.words.hide')).toHaveCount(0)
})

test('every screen fits a 320px phone', async ({ browser }) => {
  const { ps } = await game(browser, 'live', 4, { width: 320, height: 568 })
  for (const p of ps) await fits(p, 'w320-clues-' + ps.indexOf(p))
  const tooWide = await ps[0].evaluate(() => [...document.querySelectorAll('.steps li')].filter(l => l.scrollWidth > l.clientWidth + 1).length)
  expect(tooWide).toBe(0)
})

test('one 500 and a late stale reply do not break the screen', async ({ browser }) => {
  const { ps } = await game(browser, 'phone')
  const p = ps[1]
  await p.evaluate(() => { window.alive = 1 })
  let failed = false
  await p.route('**/api/state', route => failed ? route.continue() : (failed = true, route.fulfill({ status: 500, body: '{"error":"x"}' })))
  await p.evaluate(() => window.ws?.close())
  await p.waitForTimeout(3000)
  expect(await p.evaluate(() => window.alive)).toBe(1)
  await p.unroute('**/api/state')

  let held = false
  await p.route('**/api/state', async route => {
    if (held) return route.continue()
    held = true
    const res = await route.fetch(), body = await res.json()
    body.round = 99
    await new Promise(r => setTimeout(r, 2500))
    await route.fulfill({ response: res, json: body })
  })
  await p.evaluate(() => window.ws?.close())
  for (let i = 0; i < 30; i++) {
    expect((await st(p)).round).not.toBe(99)
    await p.waitForTimeout(100)
  }
})
