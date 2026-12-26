import { test, expect } from '@playwright/test'
import { phone, create, join, btn, app, fits, st } from './kit.mjs'

test('landing explains the game and checks the code', async ({ browser }) => {
  const p = await phone(browser)
  await p.goto('/')
  await expect(p.locator('h1')).toHaveText('Радіотиша')
  await expect(app(p)).toContainText('від 4 людей')
  await fits(p, 'P01-home')
  await p.locator('#rc').fill('12')
  await btn(p, 'Зайти').click()
  await expect(p.locator('#toast')).toContainText('Код гри — це 6 цифр')
})

test('unknown room shows the gone screen and offers a new game', async ({ browser }) => {
  const p = await phone(browser)
  await p.goto('/')
  await p.locator('#rc').fill('999999')
  await btn(p, 'Зайти').click()
  await expect(p.locator('h1')).toHaveText('Гри 999999 вже немає')
  await fits(p, 'P16-gone')
  await btn(p, 'Створити гру').click()
  await expect(p.locator('#nm')).toBeVisible()
})

test('first player becomes admin, home offers the way back', async ({ browser }) => {
  const p = await phone(browser)
  const room = await create(p)
  await expect(app(p)).toContainText('Хто заходить першим, той адмін')
  await fits(p, 'P02-join')
  await join(p, 'Оленка')
  expect((await st(p)).me.admin).toBe(true)
  await expect(p.locator('.brand + span')).toHaveText('Ти адмін')
  await p.goto('/')
  await btn(p, `Повернутися до гри ${room}`).click()
  await expect(p).toHaveURL(new RegExp(room))
  await expect(p.locator('h1')).toHaveText('Збираємо команди')
})

test('works with storage blocked', async ({ browser }) => {
  const p = await phone(browser, { seen: false, init: () => Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('no', 'SecurityError') } }) })
  await create(p)
  await join(p, 'Приват')
  await p.locator('#tut').getByRole('button', { name: 'Закрити' }).click()
  await expect(app(p)).toContainText('Треба ще 3')
})
