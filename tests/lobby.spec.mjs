import { test, expect } from '@playwright/test'
import { phone, create, join, lobby, btn, app, confirm, fits, until, st, NAMES } from './kit.mjs'

test('join validates the name inline', async ({ browser }) => {
  const a = await phone(browser)
  const room = await create(a)
  await join(a, 'Оленка')
  const b = await phone(browser)
  await b.goto('/' + room)
  await btn(b, 'Приєднатися').click()
  await expect(b.locator('.ferr')).toHaveText("Напиши ім'я")
  await expect(b.locator('#nm')).toHaveClass(/err/)
  await b.locator('#nm').fill('оленка')
  await expect(b.locator('.ferr')).toHaveCount(0)
  await btn(b, 'Приєднатися').click()
  await expect(b.locator('.ferr')).toContainText("Таке ім'я вже є")
  await fits(b, 'P33-join-error')
  await expect(b.locator('#dback')).toBeVisible()
})

test('start needs two per team, with a reason', async ({ browser }) => {
  const { ps } = await lobby(browser, 3)
  const [a] = ps
  await expect(app(a)).toContainText('Треба ще 1: грають від 4 людей')
  await expect(btn(a, 'Почати гру')).toBeDisabled()
  await fits(a, 'P26-lobby-short')
  const d = await phone(browser)
  await d.goto('/' + (await st(a)).room)
  await join(d, NAMES[3])
  await expect(btn(a, 'Почати гру')).toBeEnabled()
  await btn(d, 'Перейти в Маяк').click()
  await expect(app(a)).toContainText('У команді Хвиля має бути щонайменше двоє')
  await expect(btn(a, 'Почати гру')).toBeDisabled()
  await btn(d, 'Перейти в Хвиля').click()
  await expect(btn(a, 'Почати гру')).toBeEnabled()
})

test('lobby: admin edits teams, kicks, shuffles, sets the mode; player sees it', async ({ browser }) => {
  const { ps } = await lobby(browser, 5)
  const [a, b] = ps
  await fits(a, 'P04-lobby-admin')
  await fits(b, 'P25-lobby-player')
  await expect(b.locator('.brand + span')).toHaveText(/Гра \d{6}/)

  await a.locator('[data-mode="phone"]').click()
  await expect(app(b)).toContainText('Можна грати й на відстані')
  await a.locator('[data-mode="live"]').click()
  await expect(app(b)).toContainText('суперники записують їх у телефон')

  await btn(a, 'Змінити склад').click()
  const yurko = (await st(a)).players.find(p => p.name === 'Юрко')
  await a.locator(`[data-move="${yurko.who}"]`).click()
  await until(b, w => window.st.players.find(p => p.who === w).team === 0, yurko.who)
  const ihor = (await st(a)).players.find(p => p.name === 'Ігор')
  await confirm(a.locator(`[data-kick="${ihor.who}"]`))
  await until(a, () => window.st.players.length === 4)
  await expect(ps[4].locator('#nm')).toBeVisible()
  await btn(a, 'Готово').click()

  await btn(a, 'Перемішати').click()
  await until(a, () => [0, 1].every(t => window.st.players.filter(p => p.team === t).length === 2))
})

test('invite shares the room link', async ({ browser }) => {
  const { ps, room } = await lobby(browser, 1)
  const a = ps[0]
  await a.evaluate(() => { navigator.share = o => { window.shared = o; return Promise.resolve() } })
  await btn(a, 'Надіслати запрошення').click()
  const shared = await a.evaluate(() => window.shared)
  expect(shared.text).toContain(room)
  expect(shared.url).toMatch(new RegExp(`/${room}$`))
  await expect(a.locator('.qr img')).toHaveAttribute('src', `/qr/${room}.svg`)
  expect((await a.request.get(`/qr/${room}.svg`)).ok()).toBe(true)
})

test('a confirm button resets after four seconds', async ({ browser }) => {
  const { ps } = await lobby(browser, 2)
  const leave = ps[1].locator('[data-a="leave"]')
  await leave.click()
  await expect(leave).toHaveText('Точно вийти? Натисни ще раз')
  await ps[1].waitForTimeout(4300)
  await expect(leave).toHaveText('Вийти з гри')
  await confirm(leave)
  await until(ps[0], () => window.st.players.length === 1)
  await expect(ps[1].locator('#nm')).toBeVisible()
})

test('reset sends everyone back to the join screen', async ({ browser }) => {
  const { ps } = await lobby(browser, 3)
  await confirm(ps[0].locator('#app [data-a="reset"]'))
  for (const p of ps) await expect(p.locator('#nm')).toBeVisible()
})
