import {chromium, expect} from '@playwright/test'
import {execSync, spawn} from 'node:child_process'
import {mkdirSync, writeFileSync} from 'node:fs'
import path from 'node:path'

const out = path.resolve(process.argv[2] || 'docs/chrono-3d-2026-11-27')
let origin = process.argv[3] || ''
mkdirSync(out, {recursive: true})
process.env.PW_TEST_SCREENSHOT_NO_FONTS_READY = '1'

let viteProc = null
if (!origin) {
 const port = 5186
 origin = `http://127.0.0.1:${port}`
 viteProc = spawn(process.execPath, ['node_modules/vite/bin/vite.js', '--host', '127.0.0.1', '--port', String(port), '--strictPort'], {
  stdio: 'ignore',
  windowsHide: true,
 })
 for (let i = 0; i < 40; i++) {
  await new Promise(r => setTimeout(r, 400))
  try {
   const res = await fetch(`${origin}/`)
   if (res.ok) break
  } catch {}
 }
}

let browser, page
const result = {errors: [], zonesChecked: [], turnaroundShots: []}

try {
 try {
  browser = await chromium.launch({channel: 'chrome', headless: true, args: ['--ignore-gpu-blocklist']})
 } catch {
  browser = await chromium.launch({headless: true, args: ['--ignore-gpu-blocklist']})
 }

 // Part 1: 5-angle 3D Studio Turnaround & Expression inspection against the 5 reference sheets
 const studioCtx = await browser.newContext({viewport: {width: 1440, height: 900}, serviceWorkers: 'block'})
 page = await studioCtx.newPage()
 page.setDefaultTimeout(60000)
 page.on('pageerror', e => result.errors.push(e.message))

 await page.goto(`${origin}/`, {waitUntil: 'domcontentloaded'})
 const studioShots = await page.evaluate(async () => {
  const {renderChronoTurnaround} = await import('/tests/world-3d-perf/chrono-studio-helper.ts')
  return renderChronoTurnaround()
 })
 for (const [name, dataUrl] of Object.entries(studioShots)) {
  const base64 = dataUrl.replace(/^data:image\/png;base64,/, '')
  writeFileSync(path.join(out, `${name}.png`), Buffer.from(base64, 'base64'))
  result.turnaroundShots.push(`${name}.png`)
 }
 await studioCtx.close()

 // Part 2: Production UI in-world companion verification across S0, S1, S2, L1-C and S5
 const worldTargets = [
  {zone: 'S0', position: [0, 2], heading: Math.PI, facts: [], shot: 'world-s0-station.png'},
  {zone: 'S1', position: [0, 2], heading: Math.PI, facts: [], shot: 'world-s1-forest.png'},
  {zone: 'S2', position: [0, 2], heading: Math.PI, facts: [], shot: 'world-s2-village.png'},
  {zone: 'L1-C', position: [0, 1.8], heading: Math.PI, facts: ['MS_SYNTHESIS_COMPLETE'], shot: 'world-l1c-kitchen.png'},
  {zone: 'S5', position: [0, 2], heading: Math.PI, facts: ['MS_SYNTHESIS_COMPLETE'], shot: 'world-s5-memorial.png'},
 ]

 for (const target of worldTargets) {
  const ctx = await browser.newContext({viewport: {width: 1440, height: 900}, serviceWorkers: 'block'})
  page = await ctx.newPage()
  page.setDefaultTimeout(90000)
  page.on('pageerror', e => result.errors.push(`${target.zone}: ${e.message}`))
  await page.addInitScript(({zone, position, heading, facts}) => {
   sessionStorage.setItem(
    'timelens-proof-nav:guest',
    JSON.stringify({
     version: 1,
     zone,
     position,
     heading,
     rice: 0,
     last: null,
     facts,
     mode: 'STORY',
     activities: [],
     modelCompared: true,
     callbackSeen: true,
    }),
   )
  }, target)

  await page.goto(`${origin}/living-world`, {waitUntil: 'domcontentloaded'})
  const decline = page.getByTestId('consent-decline')
  if (await decline.isVisible({timeout: 4000}).catch(() => false)) await decline.click()

  const metaHandle = await page.waitForFunction(
   expectedZone => {
    const c = document.querySelector('.lw-canvas canvas')
    if (!c || c.dataset.readiness !== 'ready') return null
    try {
     const pose = JSON.parse(c.dataset.avatarPose || '{}')
     const ch = JSON.parse(c.dataset.chrono || '{}')
     return pose.zone === expectedZone && ch.identity === 'CHRONO_REFERENCE_BLUE_WHITE_GOLD' && ch.visible === true ? ch : null
    } catch {
     return null
    }
   },
   target.zone,
   {timeout: 180000},
  )
  await page.evaluate(() => {
   for (const btn of document.querySelectorAll('button')) {
    if (/Bỏ qua nhịp cảnh/.test(btn.textContent || '')) btn.click()
   }
  })
  await page.waitForTimeout(900)
  const meta = await metaHandle.jsonValue()
  expect(meta.visible).toBe(true)
  result.zonesChecked.push({zone: target.zone, chrono: meta})
  await page.screenshot({path: path.join(out, target.shot), animations: 'allow'})
  await ctx.close()
 }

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
