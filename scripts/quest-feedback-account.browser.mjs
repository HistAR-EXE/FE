import { chromium, expect } from '@playwright/test'

const baseUrl = process.argv[2]
const {
  TIMELENS_QA_EMAIL: email,
  TIMELENS_QA_PASSWORD: password,
  TIMELENS_QA_ADMIN_EMAIL: adminEmail,
  TIMELENS_QA_ADMIN_PASSWORD: adminPassword,
} = process.env
if (!baseUrl || !email || !password) throw new Error('Provide base URL and a verified local QA account')
const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
const url = route => new URL(route, baseUrl).href
const api = '/api/v2/worlds/cuchi-mach-song'
const hud = page.locator('.lw-hud')

async function openWorld() {
  const response = page.waitForResponse(r => r.url() === url(api + '/state') && r.request().method() === 'GET')
  await page.goto(url('/quests'))
  const state = await response
  expect(state.status(), 'World state must be available on the local BE').toBe(200)
  await expect(hud).toBeVisible({ timeout: 60000 })
  return (await state.json()).data
}

async function login(target, username, secret) {
  await target.goto(url('/login'))
  const consent = target.getByTestId('consent-decline')
  if (await consent.isVisible()) await consent.click()
  await target.locator('input[name="email"]').fill(username)
  await target.locator('input[name="password"]').fill(secret)
  await target.locator('button[type="submit"]').click()
  await expect.poll(() => new URL(target.url()).pathname, { timeout: 30000 }).not.toMatch(/^\/(login|verify-email)/)
}

try {
  await login(page, email, password)
  const initial = await openWorld()

  await page.goto(url('/feedback'))
  await page.locator('.fb-stars label').last().click()
  const comment = 'Local TimeLens QA - ' + Date.now()
  await page.locator('.fb-note textarea').fill(comment)
  const submitted = page.waitForResponse(r => r.url() === url('/api/me/feedback') && r.request().method() === 'POST')
  await page.locator('.fb-send').click()
  expect((await submitted).ok()).toBe(true)
  await expect(page.locator('.fb-form')).toHaveCount(0)
  console.log('PASS private feedback submitted through UI')

  await page.goto(url('/admin/feedback'))
  await expect(page).not.toHaveURL(/\/admin\/feedback(?:\?|$)/)
  console.log('PASS standard account redirected away from admin feedback')

  const returned = await openWorld()
  expect(returned.checkpoint).toEqual(initial.checkpoint)
  expect(returned.facts).toEqual(initial.facts)
  expect(returned.activities).toEqual(initial.activities)
  const reloadState = page.waitForResponse(r => r.url() === url(api + '/state') && r.request().method() === 'GET')
  await page.reload()
  expect((await reloadState).ok()).toBe(true)
  await expect(hud).toBeVisible()
  expect((await (await reloadState).json()).data.checkpoint).toEqual(returned.checkpoint)
  console.log('PASS quest retains checkpoint and progress after feedback and reload')

  if (adminEmail && adminPassword) {
    const admin = await browser.newPage()
    await login(admin, adminEmail, adminPassword)
    await admin.goto(url('/admin/feedback'))
    await expect(admin.getByText(comment, { exact: true })).toBeVisible({ timeout: 30000 })
    console.log('PASS admin sees the submitted feedback')
  } else {
    console.log('SKIP admin readback: no local admin credentials supplied')
  }
} finally {
  await browser.close()
}
