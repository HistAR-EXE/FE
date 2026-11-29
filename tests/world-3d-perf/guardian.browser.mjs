import {chromium,expect} from '@playwright/test'
import {mkdirSync,writeFileSync} from 'node:fs'
import path from 'node:path'
const out=path.resolve(process.argv[2]);mkdirSync(out,{recursive:true});process.env.PW_TEST_SCREENSHOT_NO_FONTS_READY='1'
const result={checks:[],errors:[]};let browser,page
try{
 browser=await chromium.launch({channel:'chrome',headless:true,args:['--ignore-gpu-blocklist']})
 const context=await browser.newContext({viewport:{width:1440,height:900},serviceWorkers:'block'})
 page=await context.newPage();page.setDefaultTimeout(60000);page.on('pageerror',e=>result.errors.push(e.message))
 await page.addLocatorHandler(page.locator('.lw-player-picker'),async()=>{await page.getByRole('button',{name:/Bắt đầu với nhân vật này/}).click()})
 await page.goto((process.argv[3]||'http://127.0.0.1:5173')+'/living-world');await page.getByTestId('consent-decline').click()
 await page.waitForFunction(()=>document.querySelector('.lw-canvas canvas')?.dataset.readiness==='ready',null,{timeout:120000})
 await page.getByRole('button',{name:/Gặp người giữ trạm/}).click()
 await expect(page.locator('main')).toHaveAttribute('data-arrived','KHA')
 await expect.poll(()=>page.locator('.lw-canvas canvas').evaluate(c=>JSON.parse(c.dataset.guardian||'{}'))).toMatchObject({identity:'KHA_CHRONO_GUARDIAN',activeContact:false,y:0})
 await expect(page.locator('.lw-dialog > .lw-eyebrow')).toHaveText('AN MIÊN')
 await expect(page.locator('.lw-kha-intro')).toContainText('AN MIÊN')
 await expect.poll(()=>page.locator('.lw-kha-intro image').evaluate(el=>fetch(el.getAttribute('href')).then(r=>r.ok))).toBe(true)
 await page.waitForTimeout(1800);await page.screenshot({path:path.join(out,'guardian-talking.png')});result.checks.push('distinct-guardian-talking-without-shared-hand-IK')
 await page.mouse.move(1100,500);await page.mouse.down();await page.mouse.move(1350,500,{steps:20});await page.mouse.up();await page.waitForTimeout(700)
 await page.screenshot({path:path.join(out,'guardian-angle.png')})
 await page.emulateMedia({reducedMotion:'reduce'});await page.waitForTimeout(900)
 await page.screenshot({path:path.join(out,'guardian-reduced.png')});result.checks.push('reduced-motion')
 await page.locator('.lw-dialog .lw-close').click()
 await page.getByRole('button',{name:'Menu',exact:true}).click()
 await page.getByRole('button',{name:'Trợ năng',exact:true}).click()
 await page.getByRole('button',{name:'Điều khiển bàn phím / 2D',exact:true}).click()
 await page.locator('.lw-alternatives [data-target="MACHINE"]').click();await expect(page.locator('main')).toHaveAttribute('data-arrived','MACHINE')
 await page.waitForTimeout(1200)
 await expect.poll(()=>page.locator('.lw-canvas canvas').evaluate(c=>JSON.parse(c.dataset.guardian||'{}').activeContact)).toBe(false)
 result.checks.push('machine-conversation-without-remote-hand-IK')
 expect(result.errors).toEqual([]);result.result='PASS'
}catch(error){result.result='FAIL';result.error=String(error);process.exitCode=1;await page?.screenshot({path:path.join(out,'failure.png')}).catch(()=>{})}
finally{writeFileSync(path.join(out,'result.json'),JSON.stringify(result,null,2));console.log(JSON.stringify(result));await Promise.race([browser?.close(),new Promise(resolve=>setTimeout(resolve,3000))]);process.exit(process.exitCode||0)}
