import { defineConfig } from '@playwright/test'

const PORT = 4170

export default defineConfig({
  testDir: 'tests',
  timeout: 180_000,
  expect: { timeout: 8_000 },
  fullyParallel: true,
  workers: 3,
  reporter: [['list']],
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    channel: process.env.PW_CHANNEL ?? 'chrome',
    viewport: { width: 375, height: 667 },
    isMobile: true,
    hasTouch: true,
    locale: 'uk-UA',
    trace: 'retain-on-failure',
  },
  webServer: {
    command: `node_modules/.bin/wrangler dev --port ${PORT} --ip 127.0.0.1 --persist-to .wrangler/pw --var ONLINE_MS:15000 --var ADMIN_GONE_MS:20000 --var IP_HEADER:x-test-ip --show-interactive-dev-session=false`,
    url: `http://127.0.0.1:${PORT}/healthz`,
    reuseExistingServer: false,
    timeout: 60_000,
  },
})
