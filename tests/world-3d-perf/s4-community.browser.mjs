import {chromium, expect} from '@playwright/test'
import {spawn, execFileSync} from 'node:child_process'
import {mkdirSync, writeFileSync, openSync, closeSync, readFileSync} from 'node:fs'
import path from 'node:path'

const out = path.resolve(process.argv[2] || '../docs/s4-community-2026-11-29/visuals')
let origin = process.argv[3] || ''
const baseline = process.argv.includes('--baseline')
mkdirSync(out, {recursive: true})
let vite, server, browser, page, deadline, viteLog
const result = {result: 'PENDING', errors: [], baseline}
try {
 if (!origin) {
  origin = 'http://127.0.0.1:5191'
  viteLog = openSync(path.join(out, 'vite.log'), 'w')
  vite = spawn(process.execPath, ['node_modules/vite/bin/vite.js', '--host', '127.0.0.1', '--port', '5191', '--strictPort'], {windowsHide: true, stdio: ['ignore', viteLog, viteLog]})
  let ready = false
  for (let i = 0; i < 180; i++) {
   if (vite.exitCode !== null) throw new Error('Vite exited: ' + readFileSync(path.join(out, 'vite.log'), 'utf8').slice(-2000))
   try {if ((await fetch(origin)).ok) {ready = true;break}} catch {}
   await new Promise(r => setTimeout(r, 500))
  }
  if (!ready) throw new Error('Local S4 test server did not start')
 }
 server = await chromium.launchServer({channel: 'chrome', headless: true, args: ['--ignore-gpu-blocklist']})
 result.ownedBrowserPid = server.process().pid
 browser = await chromium.connect(server.wsEndpoint())
 const context = await browser.newContext({viewport: {width: 1440, height: 900}, serviceWorkers: 'block'})
 page = await context.newPage()
 // Keep the studio snapshot stable while unrelated development files change.
 await page.routeWebSocket(/.*/, socket => socket.close())
 page.on('pageerror', e => result.errors.push(e.message))
 page.on('console', m => {if (m.text().startsWith('[s4-qa]')) console.log(m.text())})
 await page.exposeFunction('__saveS4Capture', (name, data) => {
  writeFileSync(path.join(out, name + '.png'), Buffer.from(data.split(',')[1], 'base64'))
 })
 await page.exposeFunction('__saveS4Metrics', data => writeFileSync(path.join(out, 'metrics.json'), JSON.stringify(data, null, 2)))
 await page.goto(origin + '/tests/world-3d-perf/s4-studio.html', {waitUntil: 'domcontentloaded'})
 result.studio = await Promise.race([
  page.evaluate(async ({baseline}) => {
   const {inspectS4Community} = await import('/tests/world-3d-perf/s4-community-studio-helper.ts')
   return inspectS4Community((name, png) => globalThis.__saveS4Capture(name, png), baseline, data => globalThis.__saveS4Metrics(data))
  }, {baseline}),
  new Promise((_, reject) => {deadline = setTimeout(() => reject(new Error('S4 render exceeded ten-minute verification budget')), 600000)}),
 ])
 writeFileSync(path.join(out, 'studio-result.json'), JSON.stringify(result.studio, null, 2))
 expect(Object.values(result.studio.groups).every(Boolean), 'the enriched community must actually be connected').toBe(true)
 expect(result.studio.actors, 'crowded community population').toBeGreaterThanOrEqual(40)
 expect(result.studio.pointLights.visible, 'bounded point-light shader work').toBeLessThanOrEqual(8)
 expect(result.studio.hands.filter(h => h.unreachable || h.error > 0.04), 'natural arm reach').toEqual([])
 expect(result.studio.motion.carriers).toBe(2)
 expect(result.studio.motion.checkedHandFrames).toBeGreaterThan(20000)
 expect(result.studio.motion.unreachableHandFrames).toBe(0)
 expect(result.studio.motion.maxCarrierFacingError).toBeLessThan(0.05)
 expect(result.studio.motion.maxCarrierPalmError).toBeLessThan(0.04)
 expect(result.studio.motion.maxCarrierYawStep).toBeLessThanOrEqual(Math.PI * 0.05 + 0.000001)
 expect(result.studio.motion.maxFootDrift).toBeLessThan(0.025)
 expect(result.studio.blockedApproaches, 'new scenic NPCs leave existing approach points clear').toEqual([])
 for (const id of ['A07_WATCH', 'A07_CHORUS', 'A09_LISTEN', 'A09_FAREWELL', 'A11_BROWSE', 'A11_CONNECT', 'A23_CAMPAIGN', 'NPC_TROUPE', 'NPC_YOUTH']) expect(result.studio.targets[id], id).toBeTruthy()
 for (const mode of ['reduced', 'alert', 'hidden']) {
  expect(result.studio.frozen[mode].samples).toBeGreaterThan(60)
  expect(result.studio.frozen[mode].maxDrift, mode + ' hand-goal motion').toBeLessThan(0.00001)
 }
 expect(result.errors).toEqual([])
 result.result = 'PASS'
} catch (e) {
 result.result = 'FAIL';result.error = String(e);process.exitCode = 1
} finally {
 clearTimeout(deadline)
 writeFileSync(path.join(out, 'result.json'), JSON.stringify(result, null, 2))
 if (browser) {
  try {await Promise.race([browser.close(), new Promise((_, reject) => setTimeout(() => reject(new Error('disconnect timeout')), 3000))])} catch {}
 }
 if (server) {
  try {await Promise.race([server.close(), new Promise((_, reject) => setTimeout(() => reject(new Error('close timeout')), 3000))])}
  catch {if (server.process().exitCode === null) server.process().kill()}
 }
 if (vite?.exitCode === null && vite.pid) {
  try {execFileSync('taskkill', ['/PID', String(vite.pid), '/T', '/F'], {stdio: 'ignore'})} catch {}
 }
 if (viteLog !== undefined) closeSync(viteLog)
 console.log(JSON.stringify({result: result.result, error: result.error, actors: result.studio?.actors, lights: result.studio?.pointLights, shots: result.studio?.shots?.length}))
 process.exit(process.exitCode || 0)
}
