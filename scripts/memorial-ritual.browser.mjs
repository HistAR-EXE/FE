import {chromium,expect as baseExpect} from '@playwright/test'
import {mkdirSync,writeFileSync} from 'node:fs'
import path from 'node:path'
const expect=baseExpect.configure({timeout:60000}),base=process.env.BEN_DUOC_URL||'http://127.0.0.1:5177',out=path.resolve('../docs/memorial-ritual-2026-12-01')
mkdirSync(out,{recursive:true})
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--ignore-gpu-blocklist']}),result={runs:[],errors:[]}
let page
try{
 for(const [width,body,reduced] of [[1440,'male',false],[390,'female',true]]){
  const context=await browser.newContext({viewport:{width,height:900},serviceWorkers:'block',reducedMotion:reduced?'reduce':'no-preference'})
  page=await context.newPage();page.on('pageerror',e=>result.errors.push(e.message))
  await page.addInitScript(body=>{localStorage.setItem('timelens-player-character:v1:guest',body);localStorage.setItem('timelens:product-tour-complete','true')},body)
  await page.goto(base+'/living-world',{waitUntil:'domcontentloaded'})
  const consent=page.getByTestId('consent-decline');if(await consent.isVisible())await consent.click()
  await page.waitForFunction(()=>document.querySelector('canvas')?.dataset.readiness==='ready',null,{timeout:120000})
  const offerings=()=>page.locator('canvas').getAttribute('data-memorial-offerings').then(v=>JSON.parse(v||'[]'))
  const pose=()=>page.locator('canvas').getAttribute('data-memorial-ritual').then(v=>JSON.parse(v||'null'))
  const memo=()=>page.evaluate(()=>JSON.parse(sessionStorage.getItem('timelens-proof-nav:guest')||'{}').memorial)
  const offered=[]
  for(const [choice,label,select,offer] of [['INCENSE','Thắp hương','Chọn hương','Châm hương, cúi lạy và cắm hương'],['FLOWERS','Dâng hoa','Chọn hoa sen','Cắm sen và dâng bình hoa'],['FRUIT','Dâng quả','Chọn quả','Đặt quả tại bàn tưởng niệm']]){
   await page.getByRole('navigation',{name:'Tham quan Bến Dược'}).getByRole('button',{name:label,exact:true}).click()
   await expect(page.getByRole('dialog',{name:'Khoảng lặng tưởng niệm'})).toBeVisible()
   await page.getByRole('button',{name:select,exact:true}).click()
   await page.getByRole('button',{name:offer,exact:true}).click()
   await expect(page.getByRole('button',{name:'Dừng nghi thức',exact:true})).toBeVisible()
   if(choice==='INCENSE'&&!reduced){
    await expect.poll(async()=>{const p=await pose();return p?.stage==='LIGHT'&&p.lit},{intervals:[100]}).toBe(true)
    await page.screenshot({path:path.join(out,`${width}-lighting.png`)})
    await expect.poll(async()=>(await pose())?.bow??0,{intervals:[100]}).toBeGreaterThan(.5)
    await page.screenshot({path:path.join(out,`${width}-bow.png`)})
    expect((await memo()).phase).toBe('SELECTED')
   }
   await expect(page.getByRole('button',{name:'Ở lại yên lặng',exact:true})).toBeVisible()
   offered.push(choice)
   await expect.poll(offerings).toEqual(['FLOWERS','FRUIT','INCENSE'].filter(c=>offered.includes(c)))
   await page.screenshot({path:path.join(out,`${width}-${choice}-offered.png`)})
   await page.getByRole('button',{name:'Ở lại yên lặng',exact:true}).click()
   await page.getByRole('button',{name:'Rời ngay',exact:true}).click()
   await expect.poll(offerings).toHaveLength(offered.length)
  }
  await page.getByRole('navigation',{name:'Tham quan Bến Dược'}).getByRole('button',{name:'Thắp hương',exact:true}).click()
  await page.getByRole('button',{name:'Chọn hương',exact:true}).click()
  await page.getByRole('button',{name:'Châm hương, cúi lạy và cắm hương',exact:true}).click()
  await page.getByRole('button',{name:'Dừng nghi thức',exact:true}).click()
  await expect.poll(async()=>(await memo()).phase).toBe('SELECTED')
  await expect.poll(offerings).toEqual(['FLOWERS','FRUIT','INCENSE'])
  await page.reload({waitUntil:'domcontentloaded'});await page.waitForFunction(()=>document.querySelector('canvas')?.dataset.readiness==='ready',null,{timeout:120000})
  await expect.poll(offerings).toEqual(['FLOWERS','FRUIT','INCENSE'])
  expect((await memo()).offerings).toEqual(['FLOWERS','FRUIT','INCENSE'])
  result.runs.push({width,body,reduced,offerings:await offerings()})
  await context.close()
 }
 expect(result.errors).toEqual([]);result.status='PASS';console.log(JSON.stringify(result))
}catch(e){result.status='FAIL';result.error=String(e);if(page&&!page.isClosed()){result.text=await page.locator('body').innerText().catch(()=>null);await page.screenshot({path:path.join(out,'failure.png')}).catch(()=>{})}throw e}
finally{writeFileSync(path.join(out,'results.json'),JSON.stringify(result,null,2));await browser.close()}
