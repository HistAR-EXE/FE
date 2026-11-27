import {spawnQaPreview} from '../../scripts/qa-preview.mjs'
import {chromium,expect} from '@playwright/test'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import path from 'node:path'
import {initialShell,enterZone} from '../../src/features/living-world/worldModel.ts'

// Scene-navigation fixtures isolate GPU/camera QA; they do not accept the account quest flow.
const [output,build]=process.argv.slice(2),out=path.resolve(output),candidate=path.resolve(build),base='http://127.0.0.1:5469'
mkdirSync(out,{recursive:true})
const result={scope:'PC/laptop 1440x900 real GPU scene/cache visual inspection; synthetic guest navigation, no historical approval',buildIndexSha256:createHash('sha256').update(readFileSync(path.join(candidate,'index.html'))).digest('hex'),errors:[],zones:{},transitions:[]}
result.navigation='Production enterZone default spawn and heading';result.viewsOnly=process.env.LW_TOUR_VIEWS_ONLY==='true'
result.cacheOnly=process.env.LW_TOUR_CACHE_ONLY==='true'
const save=()=>writeFileSync(path.join(out,'results.json'),JSON.stringify(result,null,2))
const server=spawnQaPreview(5469,candidate)
let browser,page
async function ready(zone){
 await page.waitForFunction(z=>{const c=document.querySelector('.lw-canvas canvas');return c?.dataset.readiness==='ready'&&JSON.parse(c.dataset.r2Zone||'{}').zone===z},zone,{timeout:180000})
 return page.locator('.lw-canvas canvas').evaluate((c,z)=>({cache:JSON.parse(c.dataset.environmentCache||'null'),zone:JSON.parse(c.dataset.r2Zone),render:JSON.parse(c.dataset[z==='S2'?'s2Render':'zoneRender']||'null'),pixelRatio:c.dataset.pixelRatio,warmup:c.dataset.shaderWarmup}),zone)
}
async function open(zone){
 const spawn=enterZone(initialShell(),zone)
 const context=await browser.newContext({viewport:{width:1440,height:900},serviceWorkers:'block'})
 page=await context.newPage();page.setDefaultTimeout(60000)
 page.on('pageerror',e=>result.errors.push(zone+': '+e.message))
 await page.addInitScript(({zone,position,heading})=>{
  const tasks=[];new PerformanceObserver(list=>tasks.push(...list.getEntries().map(e=>({start:e.startTime,duration:e.duration})))).observe({type:'longtask',buffered:true});window.__worldTasks=tasks
  sessionStorage.setItem('timelens-proof-nav:guest',JSON.stringify({version:1,zone,position,heading,rice:0,last:null,facts:['MS_SYNTHESIS_COMPLETE'],mode:'STORY',activities:[],modelCompared:true,callbackSeen:true}))
 },spawn)
 await page.goto(base+'/living-world')
 const decline=page.getByTestId('consent-decline');if(await decline.isVisible({timeout:5000}).catch(()=>false))await decline.click()
 return {context,state:await ready(zone)}
}
async function frames(){
 return page.evaluate(()=>new Promise(resolve=>{const intervals=[];let last=performance.now();const started=last;function tick(now){intervals.push(now-last);last=now;if(now-started<3000)requestAnimationFrame(tick);else{const sorted=[...intervals].sort((a,b)=>a-b);resolve({sampleMs:now-started,count:intervals.length,fps:intervals.length*1000/(now-started),p95Ms:sorted[Math.floor(sorted.length*.95)],maxMs:sorted.at(-1)})}}requestAnimationFrame(tick)}))
}
try{
 let served=false;for(let i=0;i<300;i++){try{const r=await fetch(base);if(r.ok&&createHash('sha256').update(Buffer.from(await r.arrayBuffer())).digest('hex')===result.buildIndexSha256){served=true;break}}catch{}await new Promise(r=>setTimeout(r,200))}if(!served)throw new Error('Pinned candidate not served')
 browser=await chromium.launch({channel:'chrome',headless:true,args:['--ignore-gpu-blocklist']})
 const {context,state}=await open('S2')
 result.gpu=await page.locator('.lw-canvas canvas').evaluate(c=>{const g=c.getContext('webgl2'),e=g.getExtension('WEBGL_debug_renderer_info');return e?g.getParameter(e.UNMASKED_RENDERER_WEBGL):g.getParameter(g.RENDERER)})
 expect(result.gpu).not.toMatch(/swiftshader|llvmpipe/i)
 const initialFrames=await frames();result.zones.S2={...await ready('S2'),frames:initialFrames};save()
 await page.screenshot({path:path.join(out,'S2.png')})
 for(const [route,zone] of (result.viewsOnly?[]:[['ROUTE_LABOR_AIR','L1-B'],['ROUTE_AIR_LABOR','S2'],['ROUTE_LABOR_AIR','L1-B'],['ROUTE_AIR_LABOR','S2']])){
  const before=await page.evaluate(()=>performance.now()),d=page.locator('.lw-world-exits')
  if(!await d.evaluate(e=>e.open))await d.locator('summary').click()
  await d.locator(`[data-target="${route}"]`).click()
  await page.getByRole('button',{name:'Tiếp tục qua điểm chuyển',exact:true}).click()
  const next=await ready(zone),elapsedMs=await page.evaluate(start=>performance.now()-start,before)
  expect(next.cache.generations).toBe(1);expect(next.cache.reuses).toBeGreaterThan(result.transitions.at(-1)?.cache.reuses??state.cache.reuses)
  const sample=await frames(),settled=await ready(zone);expect(settled.render.calls).toBeGreaterThan(0)
  result.transitions.push({...settled,elapsedMs,frames:sample});save();console.log('CACHE',zone,JSON.stringify(settled.cache),'calls='+settled.render.calls,Math.round(elapsedMs)+'ms')
 }
 await context.close()
 for(const zone of (result.cacheOnly?[]:['S3','S5','L1-A','L1-B','L1-C','L1-D','L2-A','L2-C','L2-D','L3-A','L3-C','L3-D'])){
  const {context}=await open(zone)
  const sample=await frames();result.zones[zone]={...await ready(zone),frames:sample,longTasks:await page.evaluate(()=>window.__worldTasks)};save()
  await page.screenshot({path:path.join(out,zone+'.png')});console.log('VIEW',zone)
  await context.close()
 }
 expect(result.errors).toEqual([]);result.result='PASS'
}catch(error){result.result='FAIL';result.error=String(error);if(page)await page.screenshot({path:path.join(out,'failure.png')}).catch(()=>{});throw error}
finally{save();await browser?.close();server.kill()}
