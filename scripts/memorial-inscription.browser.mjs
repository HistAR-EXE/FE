import {chromium,expect} from '@playwright/test'
import {mkdirSync,writeFileSync} from 'node:fs'
import path from 'node:path'
const out=path.resolve(process.argv[2]??'../docs/memorial-inscription-2026-11-30'),base=process.env.INSCRIPTION_URL??'http://127.0.0.1:5173'
mkdirSync(out,{recursive:true})
const browser=await chromium.launch({channel:'chrome',headless:true}),results={runs:[],errors:[]}
let activePage
try{
 for(const width of [1440,390]){
  const context=await browser.newContext({viewport:{width,height:900},serviceWorkers:'block'}),page=await context.newPage();activePage=page
  await page.addInitScript(()=>{localStorage.setItem('timelens-player-character:v1:guest','female');sessionStorage.setItem('timelens-proof-nav:guest',JSON.stringify({version:1,zone:'S5',position:[0,2.5],heading:Math.PI,rice:0,last:null,facts:[],mode:'FREE'}))})
  page.on('pageerror',e=>results.errors.push(e.message))
  await page.goto(base+'/living-world')
  const consent=page.getByTestId('consent-decline');if(await consent.isVisible())await consent.click()
  await page.waitForFunction(()=>document.querySelector('canvas')?.dataset.readiness==='ready',null,{timeout:90000})
  await page.getByRole('navigation',{name:'Tham quan Bến Dược'}).getByRole('button',{name:'Nhà văn bia',exact:true}).click()
  const panel=page.getByRole('dialog',{name:'Nhà văn bia · thơ về Củ Chi',exact:true})
  await expect(panel).toBeVisible({timeout:30000});await page.waitForTimeout(1500)
  await page.screenshot({path:path.join(out,`${width}-stone.png`)})
  const opener=panel.getByRole('button',{name:'Đọc chữ trên bia · phóng lớn',exact:true});await opener.click()
  const reader=page.getByRole('dialog',{name:'VỀ THĂM “ĐẤT THÉP”',exact:true})
  await expect(reader).toBeVisible();expect(await reader.evaluate(el=>el.open)).toBe(true)
  await expect(reader).toContainText('Đỗ Xuân Thu');await expect(reader).toContainText('Đoạn thơ do người dùng cung cấp')
  expect(await reader.locator('blockquote').innerText()).toBe(await panel.locator('blockquote').innerText())
  expect(await reader.getByRole('link',{name:/Tìm hiểu văn bia gốc/}).getAttribute('href')).toContain('vietnamtourism.vn')
  expect(await reader.evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true)
  await page.screenshot({path:path.join(out,`${width}-reader.png`)})
  await reader.evaluate(el=>{el.scrollTop=el.scrollHeight})
  const closeBounds=await reader.getByRole('button',{name:'Đóng bản đọc văn bia'}).boundingBox(),readerBounds=await reader.boundingBox()
  expect(closeBounds.y).toBeGreaterThanOrEqual(readerBounds.y)
  await page.keyboard.press('Escape');await expect(reader).toHaveCount(0);await expect(opener).toBeFocused()
  results.runs.push({width,status:'PASS'});await context.close()
 }
 expect(results.errors).toEqual([]);results.status='PASS'
}catch(e){results.status='FAIL';results.failure=String(e);await activePage?.screenshot({path:path.join(out,'failure.png')}).catch(()=>{});throw e}
finally{writeFileSync(path.join(out,'results.json'),JSON.stringify(results,null,2));await browser.close()}
