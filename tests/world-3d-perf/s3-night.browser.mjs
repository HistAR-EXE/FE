import {chromium, expect} from '@playwright/test'
import {execSync, spawn} from 'node:child_process'
import {mkdirSync, writeFileSync} from 'node:fs'
import path from 'node:path'

const out = path.resolve(process.argv[2] || 'docs/s3-night-v2-2026-11-28')
let origin = process.argv[3] || ''
mkdirSync(out, {recursive: true})
process.env.PW_TEST_SCREENSHOT_NO_FONTS_READY = '1'

let viteProc = null
if (!origin) {
 const port = 5192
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
  } catch {
   // Wait for Vite dev server readiness
  }
 }
}

let browser, page
const result = {
 errors: [],
 studioShots: [],
 worldShots: [],
 s3Targets: [],
 s3ContactsCount: 0,
 s4ContactsCount: 0,
 s3Frame: null,
 s4Frame: null,
}

try {
 try {
  browser = await chromium.launch({channel: 'chrome', headless: true, args: ['--ignore-gpu-blocklist']})
  result.browser = 'chrome'
 } catch {
  browser = await chromium.launch({headless: true, args: ['--ignore-gpu-blocklist']})
  result.browser = 'chromium'
 }

 // Part 1: High-detail 3D Studio Close-Ups & Mathematical IK Grip Verification for S3 & S4
 const studioCtx = await browser.newContext({viewport: {width: 1440, height: 900}, serviceWorkers: 'block'})
 page = await studioCtx.newPage()
 page.setDefaultTimeout(120000)
 page.on('pageerror', e => result.errors.push(`studio: ${e.message}`))

 await page.goto(`${origin}/tests/world-3d-perf/s2-studio.html`, {waitUntil: 'domcontentloaded'})
 const studioOut = await page.evaluate(async () => {
  const {renderS3AndS4NightScenes} = await import('/tests/world-3d-perf/s3-night-studio-helper.ts')
  return renderS3AndS4NightScenes()
 })

 result.gpu = studioOut.gpu
 result.s3Frame = studioOut.s3Frame
 result.s4Frame = studioOut.s4Frame
 result.s3Targets = studioOut.s3Targets
 result.s3ContactsCount = studioOut.s3Contacts.length
 result.s4ContactsCount = studioOut.s4Contacts.length

 for (const [name, dataUrl] of Object.entries(studioOut.shots)) {
  const base64 = dataUrl.replace(/^data:image\/png;base64,/, '')
  writeFileSync(path.join(out, `${name}.png`), Buffer.from(base64, 'base64'))
  result.studioShots.push(`${name}.png`)
 }

 expect(studioOut.s3Targets).toContain('S3_MOONLIT_PADDY_TORCHES')
 expect(studioOut.s3Targets).toContain('S3_LIBERATION_INFO_PAVILION')
 expect(studioOut.s3Targets).toContain('S3_GUERRILLA_CAMPFIRE_SONG')
 // 5 paddy + 3 pavilion + 1 pit digger + 5 guerrilla music circle = 14 IK actors in S3!
 expect(studioOut.s3Contacts.length).toBe(14)
 for (const actor of studioOut.s3Contacts) {
  expect(actor.hands.length).toBe(2)
  for (const h of actor.hands) {
   expect(h.unreachable, `${actor.name} hand should stay within natural arm reach`).toBe(false)
   expect(h.error, `${actor.name} palm error (${h.error}) should stay tight`).toBeLessThan(0.065)
  }
 }
 expect(studioOut.s4Contacts.length).toBeGreaterThanOrEqual(2)
 for (const actor of studioOut.s4Contacts) {
  for (const h of actor.hands) {
   expect(h.unreachable, `${actor.name} hand should stay within natural arm reach`).toBe(false)
   expect(h.error).toBeLessThan(0.065)
  }
 }
 await studioCtx.close()

 // Part 2: Live /living-world Gameplay & Walkability Verification in S3 (A06 Tunnel Shaft + South Guerrilla Music Circle!)
 const worldCtx = await browser.newContext({viewport: {width: 1440, height: 900}, serviceWorkers: 'block'})
 page = await worldCtx.newPage()
 page.setDefaultTimeout(120000)
 page.on('pageerror', e => result.errors.push(`world: ${e.message}`))

 await page.addInitScript(() => {
  sessionStorage.setItem(
   'timelens-proof-nav:guest',
   JSON.stringify({
    version: 1,
    zone: 'S3',
    position: [0, 2],
    heading: Math.PI,
    rice: 2,
    last: 'LEFT',
    facts: ['WATER_STORAGE_INSPECTED'],
    mode: 'FREE',
    activities: ['A05_STRIPS', 'A06_DIG'],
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
 await page.waitForTimeout(1400)
 await page.screenshot({path: path.join(out, '08-world-s3-live-hud.png'), animations: 'allow'})
 result.worldShots.push('08-world-s3-live-hud.png')

 // Walk directly to the new foreground S3_GUERRILLA_CAMPFIRE_SONG target & open its exhibit panel!
 const assistBtn = page.getByRole('button', {name: 'Điều khiển bàn phím / 2D', exact: true})
 await assistBtn.click()
 await page.locator('.lw-alternatives [data-target="S3_GUERRILLA_CAMPFIRE_SONG"]').click()
 await expect(page.locator('.lw-dialog[data-target="S3_GUERRILLA_CAMPFIRE_SONG"]')).toBeVisible({timeout: 20000})
 await expect(page.locator('[data-s1-exhibit="S3_GUERRILLA_CAMPFIRE_SONG"]')).toContainText('guitar thùng')
 await page.getByRole('button', {name: /2\. Mẹt khoai mì/i}).click()
 await expect(page.locator('[data-s1-exhibit="S3_GUERRILLA_CAMPFIRE_SONG"]')).toContainText('võng dù')
 await assistBtn.click()
 await page.waitForTimeout(600)
 await page.screenshot({path: path.join(out, '09-world-s3-guerrilla-song-exhibit.png'), animations: 'allow'})
 result.worldShots.push('09-world-s3-guerrilla-song-exhibit.png')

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
   } catch {
    // Process already exited
   }
  }
 }
 process.exit(process.exitCode || 0)
}
