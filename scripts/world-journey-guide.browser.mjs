import { chromium, expect } from '@playwright/test'
import { mkdir } from 'node:fs/promises'
import path from 'node:path'

const [origin, output] = process.argv.slice(2)
const { TIMELENS_QA_EMAIL: email, TIMELENS_QA_PASSWORD: password } = process.env
if (!origin || !output || !email || !password) throw new Error('Provide a local FE URL, output directory and verified QA credentials.')
await mkdir(output, { recursive: true })

const browser = await chromium.launch({ channel: 'chrome' })
let page
try {
  page = await browser.newPage({ viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce', serviceWorkers: 'block' })
  await page.goto(new URL('/quests', origin).href, { waitUntil: 'domcontentloaded' })
  const decline = page.getByTestId('consent-decline')
  await decline.click({ timeout: 4000 }).catch(() => {})
  await page.locator('input[name=email]').fill(email)
  await page.locator('input[name=password]').fill(password)
  await page.locator('button[type=submit]').click()
  const world = page.locator('.lw-game')
  const marker = id => page.locator('.lw-canvas button[data-scene-target="' + id + '"]')
  const guide = id => marker(id).and(page.locator('.lw-scene-guide'))
  const click = async id => { await guide(id).click({ timeout: 60000 }); console.log('Clicked ' + id) }
  const fact = async id => {
    await expect.poll(async () => page.evaluate(async factId => {
      const token = localStorage.getItem('timelens_token')
      const response = await fetch('/api/v2/worlds/cuchi-mach-song/state', { headers: { Authorization: 'Bearer ' + token } })
      return (await response.json()).data?.facts?.includes(factId)
    }, id), { timeout: 45000 }).toBe(true)
  }

  await world.getByRole('button', { name: /Gặp người giữ trạm/ }).click({ timeout: 60000 })
  await world.getByRole('button', { name: 'Tới cỗ máy', exact: true }).click()
  await world.getByRole('button', { name: /01\/1967 · Củ Chi/ }).click()
  await world.getByRole('button', { name: /Bến Dược · site tham chiếu tái dựng/ }).click()
  await world.getByRole('button', { name: 'Bước vào bối cảnh tái dựng', exact: true }).click()
  await expect(guide('Q1_TRAIL')).toBeVisible({ timeout: 60000 })
  await page.screenshot({ path: path.join(output, 'q1-1280.png') })
  await click('Q1_TRAIL')
  await fact('Q1_TRAIL_OBSERVED')
  await click('Q1_HATCH')
  await fact('ENTRANCE_CONFIRMED')
  await click('ROUTE_ENTRANCE_AIR')
  for (const id of ['AIR_SURFACE_OPENING', 'AIR_PASSAGE', 'AIR_INTERIOR']) await click(id)
  await expect(guide('AIR_INTERIOR')).toHaveCount(0)
  await world.getByRole('button', { name: 'Nối đường khí trong mô hình', exact: true }).click()
  for (const id of ['AIR_SURFACE_OPENING', 'AIR_PASSAGE', 'AIR_INTERIOR']) await marker(id).click({ timeout: 60000 })
  await world.getByRole('button', { name: 'Kết nối với sinh hoạt' }).click({ timeout: 45000 })
  await fact('AIR_MEANING_CONFIRMED')
  await click('ROUTE_AIR_STRUCTURE')
  await click('STRUCT_LAYER_1')
  await click('STRUCT_LINK_12')
  await page.setViewportSize({ width: 1440, height: 900 })
  await expect(guide('ROUTE_CALLBACK_L1-D')).toBeVisible({ timeout: 45000 })
  await page.screenshot({ path: path.join(output, 'q3-route-1440.png') })
  for (const id of ['ROUTE_CALLBACK_L1-D', 'ROUTE_AIR_KITCHEN', 'ROUTE_KITCHEN_MIDDLE', 'STRUCT_LAYER_2', 'STRUCT_LINK_23', 'ROUTE_LAYER_DEEP', 'STRUCT_LAYER_3']) await click(id)
  await fact('STRUCT_LAYER_3')
  await expect(guide('STRUCT_LAYER_3')).toHaveText(/Nối ba tầng/, { timeout: 15000 })
  await click('STRUCT_LAYER_3')
  for (const id of ['STRUCT_LAYER_1', 'STRUCT_LAYER_2', 'STRUCT_LAYER_2', 'STRUCT_LAYER_3']) await marker(id).click({ timeout: 60000 })
  await fact('STRUCT_MEANING_CONFIRMED')
  console.log('PASS Q1–Q3 via scene markers and server-confirmed facts')
} catch (error) {
  await page?.screenshot({ path: path.join(output, 'failure.png') }).catch(() => {})
  throw error
} finally {
  await browser.close()
}
