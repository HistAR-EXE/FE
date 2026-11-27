import {chromium} from '@playwright/test'
import {mkdirSync,writeFileSync} from 'node:fs'
import path from 'node:path'
const out=path.resolve(process.argv[2]);mkdirSync(out,{recursive:true})
const result={scope:'Live local guest inspection only, not pinned build or signed-in quest acceptance',errors:[]}
const zone=process.argv[3]
process.env.PW_TEST_SCREENSHOT_NO_FONTS_READY='1'
let browser,page
try{
 browser=await chromium.launch({channel:'chrome',headless:true,args:['--ignore-gpu-blocklist']})
 const context=await browser.newContext({viewport:{width:1440,height:900},serviceWorkers:'block'})
 page=await context.newPage();page.on('pageerror',e=>result.errors.push(e.message))
 if(zone){
  result.scope+='; synthetic navigation fixture for '+zone
  await page.addInitScript(zone=>sessionStorage.setItem('timelens-proof-nav:guest',JSON.stringify({version:1,zone,position:zone.startsWith('L')?[0,0]:[0,2],heading:Math.PI,rice:0,last:null,facts:['MS_SYNTHESIS_COMPLETE'],mode:'STORY',activities:[],modelCompared:true,callbackSeen:true})),zone)
 }
 await page.goto('http://127.0.0.1:5173/living-world',{timeout:90000,waitUntil:'domcontentloaded'})
 const decline=page.getByTestId('consent-decline');await decline.click({timeout:60000})
 await page.waitForFunction(()=>document.querySelector('.lw-canvas canvas')?.dataset.readiness==='ready',null,{timeout:180000})
 result.url=page.url();result.canvas=await page.locator('.lw-canvas canvas').evaluate(c=>({cache:c.dataset.environmentCache,zone:c.dataset.r2Zone,readiness:c.dataset.readiness}))
 if(zone&&JSON.parse(result.canvas.zone).zone!==zone)throw new Error('Requested scene did not open')
 result.gpu=await page.locator('.lw-canvas canvas').evaluate(c=>{const g=c.getContext('webgl2'),e=g.getExtension('WEBGL_debug_renderer_info');return e?g.getParameter(e.UNMASKED_RENDERER_WEBGL):g.getParameter(g.RENDERER)})
 if(/swiftshader|llvmpipe/i.test(result.gpu))throw new Error('Hardware GPU required for this inspection')
 await page.screenshot({path:path.join(out,'local-world.png')});result.result='PASS'
}catch(error){result.result='FAIL';result.error=String(error);await page?.screenshot({path:path.join(out,'failure.png'),timeout:10000}).catch(()=>{})}
finally{writeFileSync(path.join(out,'result.json'),JSON.stringify(result,null,2));console.log(JSON.stringify(result));await browser?.close()}
