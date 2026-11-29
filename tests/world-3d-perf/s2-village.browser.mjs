import {chromium, expect} from '@playwright/test'
import {execSync, spawn} from 'node:child_process'
import {mkdirSync, writeFileSync} from 'node:fs'
import path from 'node:path'

const out = path.resolve(process.argv[2] || 'docs/s2-village-2026-11-28')
let origin = process.argv[3] || ''
const worldOnly = process.argv.includes('--world-only')
mkdirSync(out, {recursive: true})
process.env.PW_TEST_SCREENSHOT_NO_FONTS_READY = '1'

let viteProc = null
if (!origin) {
 const port = 5189
 origin = `http://127.0.0.1:${port}`
 viteProc = spawn(
  process.execPath,
  ['node_modules/vite/bin/vite.js', '--host', '127.0.0.1', '--port', String(port), '--strictPort'],
  {stdio: 'ignore', windowsHide: true},
 )
 for (let i = 0; i < 45; i++) {
  await new Promise(r => setTimeout(r, 400))
  try {
   const res = await fetch(`${origin}/`)
   if (res.ok) break
  } catch {}
 }
}

let browser, page
const result = {mode: worldOnly ? 'world-only' : 'studio-and-world', errors: [], ikMetrics: null, studioShots: [], worldShots: []}

try {
 try {
  browser = await chromium.launch({channel: 'chrome', headless: true, args: ['--ignore-gpu-blocklist']})
  result.browser = 'chrome'
 } catch {
  browser = await chromium.launch({headless: true, args: ['--ignore-gpu-blocklist']})
  result.browser = 'chromium'
 }

 if (!worldOnly) {
 // Part 1: village close-ups + mathematical pestle-grip and forge reach assertions.
 const studioCtx = await browser.newContext({viewport: {width: 1440, height: 900}, serviceWorkers: 'block'})
 page = await studioCtx.newPage()
 page.setDefaultTimeout(120000)
 page.on('pageerror', e => result.errors.push(`studio: ${e.message}`))

 await page.goto(`${origin}/tests/world-3d-perf/s2-studio.html`, {waitUntil: 'domcontentloaded'})
 const studioOut = await page.evaluate(async () => {
  const {renderS2AndS4Closeups} = await import('/tests/world-3d-perf/s2-village-studio-helper.ts')
  return renderS2AndS4Closeups()
 })

 result.ikMetrics = studioOut.ikMetrics
 result.gpu = studioOut.gpu
 result.forgeFrame = studioOut.forgeFrame
 result.forgeContacts = studioOut.forgeContacts
 result.forgeReach = studioOut.forgeReach
 for (const [name, dataUrl] of Object.entries(studioOut.shots)) {
  const base64 = dataUrl.replace(/^data:image\/png;base64,/, '')
  writeFileSync(path.join(out, `${name}.png`), Buffer.from(base64, 'base64'))
  result.studioShots.push(`${name}.png`)
 }

 // Verify both hands of partner, helper, and player physically grip the pestle within reachable arm length!
 for (const [label, hands] of [
  ['partner', studioOut.ikMetrics.partnerHands],
  ['helper', studioOut.ikMetrics.helperHands],
  ['player', studioOut.ikMetrics.playerHeldHands],
 ]) {
  expect(Array.isArray(hands), `${label} should have active 2-hand pestle IK contactFrame`).toBe(true)
  expect(hands.length).toBe(2)
  for (const h of hands) {
   expect(h.unreachable, `${label} hand should reach pestle without clamping`).toBe(false)
   expect(h.error, `${label} palm error (${h.error}) should be tight on pestle shaft`).toBeLessThan(0.055)
  }
 }
 expect(studioOut.ikMetrics.crafterWorkbench?.phase).toBe('WORK')
 expect(studioOut.forgeContacts.length, 'both forge operators have active grip contacts').toBe(2)
 for (const actor of studioOut.forgeContacts) {
  expect(actor.hands.length).toBe(2)
  for (const hand of actor.hands) {
   expect(hand.unreachable, 'forge hand should reach its tool').toBe(false)
   expect(hand.error, 'forge palm should stay on the handle').toBeLessThan(0.055)
  }
 }
 for (const [mode, stats] of Object.entries(studioOut.forgeReach)) {
  expect(stats.samples, `${mode} forge grip samples`).toBeGreaterThan(90)
  expect(stats.unreachable, `${mode} forge tools stay within reach through the cycle`).toBe(0)
  expect(stats.maxError, `${mode} forge palms stay on handles`).toBeLessThan(0.055)
 }
 result.studioResult = 'PASS'
 writeFileSync(path.join(out, 'studio-result.json'), JSON.stringify(result, null, 2))
 console.log('Studio captures and grip cycles verified')
 await studioCtx.close()
 }

 // Part 2: Live /living-world gameplay verification in S2 (A04 player + partner pounding & S2_RICE_DRYING_RACKS exhibit)
 const worldCtx = await browser.newContext({viewport: {width: 1440, height: 900}, serviceWorkers: 'block'})
 page = await worldCtx.newPage()
 page.setDefaultTimeout(120000)
 page.on('pageerror', e => result.errors.push(`world: ${e.message}`))

 await page.addInitScript(() => {
  sessionStorage.setItem(
   'timelens-proof-nav:guest',
   JSON.stringify({
    version: 1,
    zone: 'S2',
    position: [0, 0],
    heading: Math.PI,
    rice: 2,
    last: 'LEFT',
    facts: ['WATER_STORAGE_INSPECTED'],
    mode: 'FREE',
    activities: ['A03_BATTER', 'A03_SPREAD'],
    modelCompared: false,
    callbackSeen: true,
   }),
  )
 })

 await page.goto(`${origin}/living-world`, {waitUntil: 'domcontentloaded'})
 const decline = page.getByTestId('consent-decline')
 if (await decline.isVisible({timeout: 4000}).catch(() => false)) await decline.click()

 await page.waitForFunction(
  () => {
   const c = document.querySelector('.lw-canvas canvas')
   return c && c.dataset.readiness === 'ready'
  },
  undefined,
  {timeout: 180000},
 )
 await page.waitForTimeout(800)

 // Trigger A04 -> Thử phối hợp -> Sẵn sàng -> Nắm chày -> Nâng chày to verify live player + partner pestle grip!
 const assistBtn = page.getByRole('button', {name: 'Điều khiển bàn phím / 2D', exact: true})
 await assistBtn.click()
 await page.locator('.lw-alternatives [data-target="A04"]').click()
 await expect(page.locator('.lw-dialog[data-target="A04"]')).toBeVisible({timeout: 15000})
 await page.getByRole('button', {name: 'Thử phối hợp', exact: true}).click()
 await page.getByRole('button', {name: 'Sẵn sàng · đến lượt tôi', exact: true}).click()
 await page.getByRole('button', {name: 'Nắm chày', exact: true}).click()
 await page.getByRole('button', {name: 'Nâng chày', exact: true}).click()
 await assistBtn.click()
 await page.waitForTimeout(500)
 await page.screenshot({path: path.join(out, '09-world-s2-player-pounding.png'), animations: 'allow'})
 result.worldShots.push('09-world-s2-player-pounding.png')
 await page.locator('.lw-dialog .lw-close').click()

 // Walk to S2_FORGE_AND_MILL and verify the new Bamboo Bellows Forge & Rice Milling Shed exhibit panel
 await assistBtn.click()
 await page.locator('.lw-alternatives [data-target="S2_FORGE_AND_MILL"]').click()
 await expect(page.locator('.lw-dialog[data-target="S2_FORGE_AND_MILL"]')).toBeVisible({timeout: 20000})
 await expect(page.locator('[data-s1-exhibit="S2_FORGE_AND_MILL"]')).toContainText('ống tre')
 await page.getByRole('button', {name: /2\. Cối xay tre, quạt hòm/i}).click()
 await assistBtn.click()
 await page.locator('.lw-compass').evaluate(el => { el.scrollTop = 0 })
 await page.waitForTimeout(500)
 await page.screenshot({path: path.join(out, '13-world-s2-forge-and-mill-exhibit.png'), animations: 'allow'})
 result.worldShots.push('13-world-s2-forge-and-mill-exhibit.png')

 await worldCtx.close()
 expect(result.errors).toEqual([])
 result.result = 'PASS'
} catch (e) {
 result.result = 'FAIL'
 result.error = String(e)
 process.exitCode = 1
 await page?.screenshot({path: path.join(out, 'failure.png'), animations: 'allow'}).catch(() => {})
} finally {
 writeFileSync(path.join(out, 'result.json'), JSON.stringify(result, null, 2))
 console.log(JSON.stringify(result))
 await browser?.close()
 if (viteProc) {
  viteProc.kill()
  if (viteProc.pid) {
   try {
    execSync(`taskkill /PID ${viteProc.pid} /T /F`, {stdio: 'ignore'})
   } catch {}
  }
 }
 process.exit(process.exitCode || 0)
}
