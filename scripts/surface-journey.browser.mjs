import {chromium,expect as baseExpect} from '@playwright/test'
import {mkdirSync,writeFileSync} from 'node:fs'
import path from 'node:path'
const expect=baseExpect.configure({timeout:45000}),base=process.env.JOURNEY_URL??'http://127.0.0.1:5173',out=path.resolve(process.argv[2]??'../docs/surface-journey-qa');mkdirSync(out,{recursive:true})
const b=await chromium.launch({channel:'chrome',headless:true}),result={checks:[],errors:[]};let page
try{
 page=await b.newPage({viewport:{width:1440,height:900},serviceWorkers:'block'});page.on('pageerror',e=>result.errors.push(e.message))
 await page.addInitScript(()=>{localStorage.setItem('timelens-player-character:v1:guest','female');if(!sessionStorage.getItem('surface-qa-init')){sessionStorage.setItem('surface-qa-init','1');sessionStorage.setItem('timelens-proof-nav:guest',JSON.stringify({version:1,zone:'S2',position:[0,2],heading:Math.PI,rice:0,last:null,mode:'FREE',q1:[],facts:[]}))}})
 await page.goto(base+'/living-world');const consent=page.getByTestId('consent-decline');if(await consent.isVisible())await consent.click()
 const ready=async zone=>page.waitForFunction(zone=>{const c=document.querySelector('canvas');return c?.dataset.readiness==='ready'&&JSON.parse(c.dataset.r2Zone??'{}').zone===zone&&document.querySelector('main')?.dataset.transfer==='off'},zone,{timeout:90000})
 const open=async()=>{await page.getByRole('button',{name:'Hành trình',exact:true}).click();await expect(page.getByRole('dialog',{name:'Hành trình TimeLens'})).toBeVisible()}
 const cards=page.locator('[data-surface-zone]')
 await ready('S2');await open();await expect(cards).toHaveCount(6);await expect(page.locator('[data-surface-zone="S2"]')).toHaveAttribute('aria-current','location')
 await page.screenshot({path:path.join(out,'desktop.png')});await page.setViewportSize({width:390,height:844});expect(await page.locator('.lw-story-journal').evaluate(e=>e.scrollWidth<=e.clientWidth)).toBe(true);await page.screenshot({path:path.join(out,'mobile.png')});await page.setViewportSize({width:1440,height:900})
 for(const zone of ['S3','S4','S5','S0','S1']){
  await page.locator(`[data-surface-zone="${zone}"] button`).click();await ready(zone);await open();await expect(page.locator(`[data-surface-zone="${zone}"]`)).toHaveAttribute('aria-current','location');console.log('PASS surface travel to '+zone)
 }
 await expect(page.getByLabel('Số địa điểm đã ghé')).toHaveAttribute('value','6');result.checks.push('visited all six scenes by direct surface navigation; desktop/mobile layout')
 await page.getByRole('button',{name:'Đóng nhật ký',exact:true}).click();await expect(page.locator('.lw-forest-raid')).toHaveAttribute('data-phase','SEARCH',{timeout:15000});await open()
 await expect(page.locator('[data-surface-zone="S3"] button')).toBeDisabled();await expect(page.locator('[data-surface-zone="S0"] button')).toBeEnabled();await expect(page.getByRole('dialog',{name:'Hành trình TimeLens'})).toContainText('Đồng hồ đang tạm dừng');result.checks.push('raid restrictions and clear explanation')
 await page.reload();await ready('S1');await open();await expect(page.getByLabel('Số địa điểm đã ghé')).toHaveAttribute('value','6');result.checks.push('visit history persists across reload')
 expect(result.errors).toEqual([]);result.status='PASS';console.log(JSON.stringify(result))
}catch(e){result.status='FAIL';result.failure=String(e);result.canvas=await page?.locator('canvas').evaluate(c=>({...c.dataset})).catch(()=>null);await page?.screenshot({path:path.join(out,'failure.png')}).catch(()=>{});throw e}
finally{writeFileSync(path.join(out,'results.json'),JSON.stringify(result,null,2));await b.close()}
