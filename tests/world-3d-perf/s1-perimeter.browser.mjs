import {chromium, expect} from '@playwright/test'
import {execSync, spawn} from 'node:child_process'
import {mkdirSync, writeFileSync} from 'node:fs'
import path from 'node:path'

const out = path.resolve(process.argv[2] || 'docs/s1-forest-2026-11-28')
let origin = process.argv[3] || ''
mkdirSync(out, {recursive: true})
process.env.PW_TEST_SCREENSHOT_NO_FONTS_READY = '1'

let viteProc = null
if (!origin) {
 const port = 5188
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
const result = {errors: [], studioStats: null, studioShots: [], worldChecks: []}

try {
 try {
  browser = await chromium.launch({channel: 'chrome', headless: true, args: ['--ignore-gpu-blocklist']})
 } catch {
  browser = await chromium.launch({headless: true, args: ['--ignore-gpu-blocklist']})
 }

 // Part 1: 5 close-up 3D architectural & character salute shots matching the 7 real-world Cu Chi reference photos
 const studioCtx = await browser.newContext({viewport: {width: 1440, height: 900}, serviceWorkers: 'block'})
 page = await studioCtx.newPage()
 page.setDefaultTimeout(90000)
 page.on('pageerror', e => result.errors.push(`studio: ${e.message}`))

 await page.goto(`${origin}/`, {waitUntil: 'domcontentloaded'})
 const studioOut = await page.evaluate(async () => {
  const {renderS1Closeups} = await import('/tests/world-3d-perf/s1-studio-helper.ts')
  return renderS1Closeups()
 })
 result.studioStats = studioOut.stats
 for (const [name, dataUrl] of Object.entries(studioOut.shots)) {
  const base64 = dataUrl.replace(/^data:image\/png;base64,/, '')
  writeFileSync(path.join(out, `${name}.png`), Buffer.from(base64, 'base64'))
  result.studioShots.push(`${name}.png`)
 }
 await studioCtx.close()

 // Part 2: Live /living-world E2E verification of S1 arrival, non-spoiler Q1 rules, Sentry NPC conversation, and Field Exhibits
 const worldCtx = await browser.newContext({viewport: {width: 1440, height: 900}, serviceWorkers: 'block'})
 page = await worldCtx.newPage()
 page.setDefaultTimeout(90000)
 page.on('pageerror', e => result.errors.push(`world: ${e.message}`))

 await page.addInitScript(() => {
  sessionStorage.setItem(
   'timelens-proof-nav:guest',
   JSON.stringify({
    version: 1,
    zone: 'S1',
    position: [0, 2],
    heading: Math.PI,
    rice: 0,
    last: null,
    facts: ['AIR_MEANING_CONFIRMED', 'STRUCT_MEANING_CONFIRMED'],
    mode: 'STORY',
    activities: [],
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
 await page.waitForTimeout(900)

 // Verify non-spoiler Q1 rule & HUD cleanliness
 const assistToggle = page.getByRole('button', {name: 'Điều khiển bàn phím / 2D', exact: true})
 await assistToggle.click()
 await expect(page.locator('.lw-alternatives [data-target="Q1_HATCH"]')).toHaveText(/^Điểm quan sát mặt đất \d$/)
 const hudText = await page.locator('.lw-game').innerText()
 expect(hudText).not.toMatch(/PARTIAL|Q1_|S1_DECOY|ENTRANCE_CONFIRMED|foundation/i)
 await assistToggle.click()

 await page.screenshot({path: path.join(out, '06-world-s1-arrival.png'), animations: 'allow'})
 result.worldChecks.push('06-world-s1-arrival.png')

 // Walk to NPC_SENTRY and verify dialogue + topics
 await assistToggle.click()
 await page.locator('.lw-alternatives [data-target="NPC_SENTRY"]').click()
 await expect(page.locator('.lw-dialog[data-target="NPC_SENTRY"]')).toBeVisible({timeout: 20000})
 await expect(page.locator('.lw-dialog[data-target="NPC_SENTRY"]')).toContainText('CHIẾN SĨ DU KÍCH TRỰC GÁC')
 await page.getByRole('button', {name: /giao thông hào bên đông/i}).click()
 await expect(page.locator('.lw-dialog[data-target="NPC_SENTRY"]')).toContainText('chữ Z')
 await assistToggle.click()
 await page.waitForTimeout(500)
 await page.screenshot({path: path.join(out, '07-world-s1-sentry-dialog.png'), animations: 'allow'})
 result.worldChecks.push('07-world-s1-sentry-dialog.png')
 await page.locator('.lw-dialog .lw-close').click()

 // Walk to S1_TERMITE_VENT and verify 2-facet historical exhibit + Q2 cross-quest connection
 await assistToggle.click()
 await page.locator('.lw-alternatives [data-target="S1_TERMITE_VENT"]').click()
 await expect(page.locator('.lw-dialog[data-target="S1_TERMITE_VENT"]')).toBeVisible({timeout: 20000})
 await expect(page.locator('[data-s1-exhibit="S1_TERMITE_VENT"]')).toContainText('L1-B')
 await page.getByRole('button', {name: /2\. Nhịp nối mặt đất/i}).click()
 await assistToggle.click()
 await page.waitForTimeout(500)
 await page.screenshot({path: path.join(out, '08-world-s1-termite-exhibit.png'), animations: 'allow'})
 result.worldChecks.push('08-world-s1-termite-exhibit.png')
 await page.locator('.lw-dialog .lw-close').click()

 // Walk to S1_TRENCH_BUNKER and verify zigzag trench + A-frame bunker exhibit
 await assistToggle.click()
 await page.locator('.lw-alternatives [data-target="S1_TRENCH_BUNKER"]').click()
 await expect(page.locator('.lw-dialog[data-target="S1_TRENCH_BUNKER"]')).toBeVisible({timeout: 20000})
 await expect(page.locator('[data-s1-exhibit="S1_TRENCH_BUNKER"]')).toContainText('Hầm chữ A')
 await assistToggle.click()
 await page.waitForTimeout(500)
 await page.screenshot({path: path.join(out, '09-world-s1-trench-exhibit.png'), animations: 'allow'})
 result.worldChecks.push('09-world-s1-trench-exhibit.png')

 // Re-verify HUD never leaks internal tokens after interacting with all new S1 features
 const finalHudText = await page.locator('.lw-game').innerText()
 expect(finalHudText).not.toMatch(/PARTIAL|Q1_|S1_DECOY|ENTRANCE_CONFIRMED|foundation/i)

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
