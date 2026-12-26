import { test, expect } from '@playwright/test'
import { game, until, btn, app, confirm, fits, turn, next, st } from './kit.mjs'

test('eight clean rounds end in a tie, then words are revealed', async ({ browser }) => {
  test.setTimeout(300_000)
  const { ps } = await game(browser, 'phone')
  for (let i = 0; i < 16; i++) {
    await turn(ps)
    if (i === 15) await expect(btn(ps[0], 'Хто переміг?')).toBeVisible()
    await next(ps)
  }
  for (const p of ps) await until(p, () => window.st.phase === 'over')
  const s = await st(ps[0])
  expect(s.winner).toBe('tie')
  await expect(ps[0].locator('.hud .rnd')).toHaveText('Раунд 8')
  await expect(ps[0].locator('h1')).toHaveText('Нічия')
  await expect(ps[0].locator('.stat')).toHaveCount(2)
  await expect(app(ps[0])).toContainText('0 очок')
  await expect(app(ps[0])).not.toContainText('Слова суперників')
  await fits(ps[0], 'P28-tie')
  await confirm(ps[1].locator('[data-a="reveal"]'))
  for (const p of ps) await expect(app(p)).toContainText('Слова суперників')
})

test('admin ends the game and opens the words', async ({ browser }) => {
  const { ps } = await game(browser, 'live')
  await btn(ps[0], 'Керування грою').click()
  const sheet = ps[0].locator('#sheet')
  await expect(sheet).toContainText('Керування грою')
  await fits(ps[0], 'P17-admin-sheet')
  await sheet.locator('[data-close]').click()
  await expect(sheet.locator('.sheet')).toHaveCount(0)
  await btn(ps[0], 'Керування грою').click()
  await confirm(sheet.locator('[data-a="finish"]'))
  for (const p of ps) await until(p, () => window.st.phase === 'over')
  await expect(ps[1].locator('h1')).toHaveText('Гру завершено')
  await expect(app(ps[1])).toContainText('Слова суперників')
  await fits(ps[1], 'P29-ended')
  await expect(btn(ps[1], 'Керування грою')).toHaveCount(0)
})

test('admin passes the turn and returns everyone to the lobby', async ({ browser }) => {
  const { ps } = await game(browser, 'live')
  const givers = async () => (await Promise.all(ps.map(st))).map(s => s.mine)
  const g0 = (await givers()).indexOf(true)
  await btn(ps[0], 'Керування грою').click()
  await confirm(ps[0].locator('#sheet [data-a="pass"]'))
  await expect.poll(async () => (await givers()).indexOf(true)).not.toBe(g0)
  await expect(ps[0].locator('#sheet .sheet')).toHaveCount(0)
  await btn(ps[0], 'Керування грою').click()
  await confirm(ps[0].locator('#sheet [data-a="lobby"]'))
  for (const p of ps) await until(p, () => window.st.phase === 'lobby')
  await expect(ps[0].locator('h1')).toHaveText('Збираємо команди')
})

test('a teammate passes the turn from the footer, the giver from the screen', async ({ browser }) => {
  const { ps } = await game(browser, 'live')
  const idx = async () => (await Promise.all(ps.map(st))).findIndex(s => s.mine)
  let g = await idx()
  const mate = ps[(g + 2) % 4]
  await confirm(mate.locator('.foot [data-a="pass"]'))
  await expect.poll(idx).toBe((g + 2) % 4)
  g = await idx()
  await confirm(ps[g].locator('#app .actions [data-a="pass"]'))
  await expect.poll(idx).not.toBe(g)
})
