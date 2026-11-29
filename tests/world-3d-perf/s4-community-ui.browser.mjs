import {chromium, expect} from '@playwright/test'
import {mkdirSync,writeFileSync} from 'node:fs'
import path from 'node:path'
const out=path.resolve(process.argv[2]||'../docs/s4-community-2026-11-29/live-ui')
const origin=process.argv[3]||'http://127.0.0.1:5173'
mkdirSync(out,{recursive:true})
process.env.PW_TEST_SCREENSHOT_NO_FONTS_READY='1'
const result={result:'PENDING',errors:[],panels:[],characterRequests:[]}
let server,page
try{
 server=await chromium.launchServer({channel:'chrome',headless:true,args:['--ignore-gpu-blocklist']})
 result.ownedBrowserPid=server.process().pid
 const browser=await chromium.connect(server.wsEndpoint())
 const context=await browser.newContext({viewport:{width:1440,height:900},serviceWorkers:'block'})
 page=await context.newPage();page.setDefaultTimeout(120000)
 await page.routeWebSocket(/.*/,socket=>socket.close())
 page.on('pageerror',e=>result.errors.push(e.message))
 page.on('request',r=>{if(r.resourceType()!=='script'&&/\/chars\/[^/]+\.glb/.test(r.url()))result.characterRequests.push(r.url())})
 await page.addInitScript(()=>{sessionStorage.setItem('timelens-proof-nav:guest',JSON.stringify({version:1,zone:'S4',position:[0,2],heading:Math.PI,rice:2,last:'LEFT',facts:['WATER_STORAGE_INSPECTED'],mode:'FREE',activities:[],modelCompared:false,callbackSeen:true}))})
 await page.addLocatorHandler(page.locator('.lw-player-picker'),async()=>{await page.getByRole('button',{name:/Bắt đầu với nhân vật này/}).click()})
 const started=Date.now()
 await page.goto(origin+'/living-world',{waitUntil:'domcontentloaded'})
 const decline=page.getByTestId('consent-decline')
 if(await decline.isVisible({timeout:4000}).catch(()=>false))await decline.click()
 console.log('[s4-ui] page loaded; waiting for 3D readiness')
 await page.waitForFunction(()=>document.querySelector('.lw-canvas canvas')?.dataset.readiness==='ready'||Boolean(document.querySelector('.lw-map')),undefined,{timeout:300000})
 await expect(page.locator('.lw-canvas canvas')).toHaveAttribute('data-readiness','ready')
 if(await page.locator('.lw-player-picker').isVisible())await page.getByRole('button',{name:/Bắt đầu với nhân vật này/}).click()
 result.readyMs=Date.now()-started
 result.canvas=await page.locator('.lw-canvas canvas').evaluate(c=>({width:c.width,height:c.height,cssWidth:c.clientWidth,cssHeight:c.clientHeight,data:{...c.dataset}}))
 console.log('[s4-ui] ready '+JSON.stringify(result.canvas))
 await page.screenshot({path:path.join(out,'01-s4-live.png'),animations:'allow'})
 const skip=page.getByRole('button',{name:'Bỏ qua nhịp cảnh',exact:true})
 if(await skip.isVisible().catch(()=>false))await skip.click()
 // The laptop HUD opens accessibility controls from Menu.
 await page.getByRole('button',{name:'Menu',exact:true}).click()
 await page.getByRole('button',{name:'Trợ năng',exact:true}).click()
 const assist=page.getByRole('button',{name:'Điều khiển bàn phím / 2D',exact:true})
 await assist.click()
 for(const id of ['A07_WATCH','A07_CHORUS','A09_LISTEN','A09_FAREWELL','A11_BROWSE','A11_CONNECT','A23_CAMPAIGN','NPC_TROUPE','NPC_YOUTH']){
  await page.locator('.lw-alternatives [data-target="'+id+'"]').click()
  const dialog=page.locator('.lw-dialog[data-target="'+id+'"]')
  await expect(dialog).toBeVisible({timeout:45000})
  result.panels.push(id)
  console.log('[s4-ui] opened '+id)
  if(id==='A23_CAMPAIGN')await page.screenshot({path:path.join(out,'02-s4-map-panel.png'),animations:'allow'})
  await dialog.locator('.lw-close').click()
 }
 await assist.click()
 const canvas=await page.locator('.lw-canvas canvas').evaluate(c=>({width:c.width,cssWidth:c.clientWidth,ratio:Number(c.dataset.pixelRatio||c.width/c.clientWidth)}))
 result.finalCanvas=canvas
 expect(canvas.ratio).toBeGreaterThanOrEqual(.84)
 expect(result.characterRequests.some(url=>/UAL1_Runtime/.test(url))).toBe(true)
 expect(result.characterRequests.filter(url=>/Superhero_|Hair_|Eyebrows_/.test(url))).toEqual([])
 expect(result.errors).toEqual([])
 result.result='PASS'
 await context.close()
}catch(error){result.result='FAIL';result.error=String(error);process.exitCode=1;await page?.screenshot({path:path.join(out,'failure.png'),animations:'allow'}).catch(()=>{})}
finally{
 writeFileSync(path.join(out,'result.json'),JSON.stringify(result,null,2))
 console.log(JSON.stringify(result))
 if(server){try{await Promise.race([server.close(),new Promise((_,reject)=>setTimeout(()=>reject(Error('close timeout')),3000))])}catch{if(server.process().exitCode===null)server.process().kill()}}
 process.exit(process.exitCode||0)
}
