import {chromium,expect} from '@playwright/test'
import {mkdirSync,writeFileSync} from 'node:fs'
import path from 'node:path'

const output=path.resolve(process.argv[2]??'../docs/ben-duoc-2026-11-29'),base=process.env.BEN_DUOC_URL??'http://127.0.0.1:5173'
mkdirSync(output,{recursive:true})
const results={runs:[],errors:[]},browser=await chromium.launch({channel:'chrome',headless:true,args:['--ignore-gpu-blocklist']})
let activePage
try{
 for(const width of [1440,390]){
  const context=await browser.newContext({viewport:{width,height:900},serviceWorkers:'block'})
  const page=await context.newPage();page.setDefaultTimeout(30000)
  activePage=page
  page.on('pageerror',e=>results.errors.push(e.message))
  await page.addInitScript(()=>{
   localStorage.setItem('timelens-player-character:v1:guest','female')
  })
  await page.goto(base+'/living-world')
  const consent=page.getByTestId('consent-decline');if(await consent.isVisible())await consent.click()
  await page.waitForFunction(()=>document.querySelector('canvas')?.dataset.readiness==='ready',null,{timeout:90000})
  await expect(page.getByRole('heading',{name:'Đền tưởng niệm liệt sĩ Bến Dược',exact:true})).toBeVisible()
  await page.waitForTimeout(1800)
  await page.screenshot({path:path.join(output,`${width}-entry.png`)})
  const metrics=await page.locator('canvas').getAttribute('data-zone-render')
  await page.getByRole('navigation',{name:'Tham quan Bến Dược'}).getByRole('button',{name:'Chính điện',exact:true}).click()
  await expect(page.locator('main')).toHaveAttribute('data-arrived','MEMORIAL_HALL',{timeout:60000})
  const hall=page.getByRole('dialog',{name:'Chính điện · Tổ quốc ghi công',exact:true})
  await expect(hall).toBeVisible()
  await expect.poll(async()=>{const frame=JSON.parse(await page.locator('canvas').getAttribute('data-memorial-inspection')??'null');return frame?.target==='MEMORIAL_HALL'?frame.eye[2]:0},{timeout:30000}).toBeLessThan(-6.6)
  await page.waitForTimeout(1500)
  expect(Number(await page.locator('canvas').getAttribute('data-pixel-ratio')??1)).toBeGreaterThanOrEqual(1)
  await page.screenshot({path:path.join(output,`${width}-hall.png`)})
  await hall.getByRole('button',{name:'Đóng',exact:true}).click()
  for(const [choice,label,offer] of [['FLOWERS','Dâng hoa','Đặt hoa tại bàn tưởng niệm'],['FRUIT','Dâng quả','Đặt quả tại bàn tưởng niệm'],['INCENSE','Thắp hương','Thắp hương tại lư hương']]){
   await page.getByRole('navigation',{name:'Tham quan Bến Dược'}).getByRole('button',{name:label,exact:true}).click()
   await expect(page.getByRole('dialog',{name:'Khoảng lặng tưởng niệm'})).toBeVisible({timeout:60000})
   await page.getByRole('button',{name:choice==='FLOWERS'?'Chọn hoa':choice==='FRUIT'?'Chọn quả':'Chọn hương',exact:true}).click()
   await page.getByRole('button',{name:offer,exact:true}).click()
   await expect.poll(()=>page.evaluate(()=>JSON.parse(sessionStorage.getItem('timelens-proof-nav:guest')).memorial)).toEqual({choice,phase:'OFFERED'})
   await page.waitForTimeout(1800)
   await page.screenshot({path:path.join(output,`${width}-${choice}.png`)})
   await page.getByRole('button',{name:'Rời ngay',exact:true}).click()
  }
  await page.getByRole('navigation',{name:'Tham quan Bến Dược'}).getByRole('button',{name:'Sổ tưởng niệm',exact:true}).click()
  const book=page.getByRole('dialog',{name:'Sổ tưởng niệm Bến Dược'})
  await book.getByLabel('Cảm nghĩ của bạn').fill('Tôi biết ơn những hy sinh cho hòa bình. Tôi sẽ học tập và giúp đỡ cộng đồng.')
  await book.getByRole('button',{name:'Lưu vào sổ tưởng niệm',exact:true}).click()
  await expect(book.getByRole('status')).toContainText('Đã lưu')
  await book.getByRole('button',{name:'Sửa cảm nghĩ'}).click()
  await book.getByLabel('Cảm nghĩ của bạn').fill('Gìn giữ ký ức, sống có trách nhiệm với cộng đồng.')
  await book.getByRole('button',{name:'Cập nhật cảm nghĩ'}).click()
  await page.screenshot({path:path.join(output,`${width}-book.png`)})
  await page.reload();await page.waitForFunction(()=>document.querySelector('canvas')?.dataset.readiness==='ready',null,{timeout:90000})
  await page.getByRole('navigation',{name:'Tham quan Bến Dược'}).getByRole('button',{name:'Sổ tưởng niệm',exact:true}).click()
  await expect(book).toContainText('Gìn giữ ký ức, sống có trách nhiệm với cộng đồng.')
  await book.getByRole('button',{name:'Xóa trang sổ'}).click();await expect(book).toContainText('Trang sổ đang chờ')
  await book.getByRole('button',{name:'Đóng sổ'}).click()
  await page.getByRole('navigation',{name:'Tham quan Bến Dược'}).getByRole('button',{name:'Về trạm',exact:true}).click()
  await page.getByRole('button',{name:'Tiếp tục qua điểm chuyển',exact:true}).click({timeout:60000,noWaitAfter:true})
  await expect(page.getByRole('heading',{name:'Trạm thời gian',exact:true})).toBeVisible({timeout:60000})
  await page.getByRole('button',{name:'Menu',exact:true}).click()
  await page.getByRole('button',{name:'Tham quan Đền Bến Dược · hiện tại',exact:true}).click()
  await expect(page.getByRole('heading',{name:'Đền tưởng niệm liệt sĩ Bến Dược',exact:true})).toBeVisible({timeout:60000})
  results.runs.push({width,metrics,status:'PASS'})
  await context.close()
 }
 expect(results.errors).toEqual([])
 results.status='PASS'
}catch(e){results.status='FAIL';results.failure=String(e);if(activePage&&!activePage.isClosed()){await activePage.screenshot({path:path.join(output,'failure.png')}).catch(()=>{});results.visibleState=await activePage.locator('body').innerText().catch(()=>'unavailable')}throw e}
finally{writeFileSync(path.join(output,'results.json'),JSON.stringify(results,null,2));await browser.close()}
