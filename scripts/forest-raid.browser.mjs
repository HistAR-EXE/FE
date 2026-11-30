import {chromium,expect as baseExpect} from '@playwright/test'
import {mkdirSync,writeFileSync} from 'node:fs'
import path from 'node:path'
const expect=baseExpect.configure({timeout:45000}),out=path.resolve(process.argv[2]??'../docs/forest-raid-qa'),base=process.env.RAID_URL??'http://127.0.0.1:5173'
mkdirSync(out,{recursive:true});const result={checks:[],errors:[],audio:[]}
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--autoplay-policy=no-user-gesture-required']})
let page
try{
 page=await browser.newPage({viewport:{width:1440,height:900},serviceWorkers:'block'})
 page.on('pageerror',e=>result.errors.push(e.message));page.on('request',r=>{if(r.url().includes('forest-')&&r.url().includes('.mp3'))result.audio.push(r.url())})
 await page.addInitScript(()=>{
  localStorage.setItem('timelens-player-character:v1:guest','female')
  sessionStorage.setItem('timelens-proof-nav:guest',JSON.stringify({version:1,zone:'S0',position:[0,0],heading:Math.PI,rice:0,last:null,q1:[],facts:[],mode:'STORY'}))
  const Native=window.Audio;window.testTracks=[];window.testPlayed=[];window.Audio=class extends Native{constructor(...args){super(...args);window.testTracks.push(this);this.addEventListener('playing',()=>window.testPlayed.push(this.src))}}
 })
 await page.goto(base+'/living-world');const consent=page.getByTestId('consent-decline');if(await consent.isVisible())await consent.click()
 const ready=async z=>{await page.waitForFunction(z=>{const c=document.querySelector('canvas');return c?.dataset.readiness==='ready'&&JSON.parse(c.dataset.r2Zone??'{}').zone===z&&document.querySelector('main')?.dataset.transfer==='off'},z,{timeout:90000})}
 const menu=()=>page.getByRole('button',{name:'Menu',exact:true})
 const approach=async id=>{
  if(!await page.getByRole('button',{name:'Đóng trợ năng',exact:true}).isVisible()){await menu().click();await page.getByRole('button',{name:'Trợ năng',exact:true}).click()}
  const toggle=page.getByRole('button',{name:'Điều khiển bàn phím / 2D',exact:true});if(await toggle.getAttribute('aria-expanded')==='false')await toggle.click()
  await page.locator(`.lw-alternatives [data-target="${id}"]`).click()
  await page.waitForFunction(id=>document.querySelector('main')?.dataset.arrived===id,id)
  if(id==='MACHINE'&&await page.getByRole('group',{name:'Chọn địa điểm',exact:true}).isVisible())return
  if(await toggle.getAttribute('aria-expanded')==='true')await toggle.click()
  await page.getByRole('button',{name:'Đóng trợ năng',exact:true}).click()
  await page.locator('canvas').focus()
 }
 const machine=async first=>{if(!first)await approach('MACHINE');else await page.locator('canvas').focus();if(!await page.getByRole('group',{name:'Chọn địa điểm',exact:true}).isVisible())await page.keyboard.press('e');await expect(page.getByRole('group',{name:'Chọn địa điểm',exact:true})).toBeVisible()}
 await ready('S0');await machine(true)
 const choices=page.getByRole('group',{name:'Chọn địa điểm',exact:true});await expect(choices.getByRole('button')).toHaveCount(5)
 await expect(choices).not.toContainText('Mốc thời gian');await expect(choices).not.toContainText('Xác nhận')
 await page.screenshot({path:path.join(out,'machine.png')});await page.setViewportSize({width:390,height:844});await page.screenshot({path:path.join(out,'machine-mobile.png')});await page.setViewportSize({width:1440,height:900})
 await choices.getByRole('button',{name:/^Bìa rừng/}).click();await ready('S1')
 const raid=page.getByRole('region',{name:'Tìm nơi trú ẩn',exact:true});await expect(raid).toHaveAttribute('data-phase','CALM')
 await page.screenshot({path:path.join(out,'calm.png')})
 await expect(raid).toHaveAttribute('data-phase','SEARCH',{timeout:14000})
 await expect(page.getByRole('timer')).toBeVisible()
 const before=await page.getByRole('timer').innerText();await menu().click();await page.waitForTimeout(2200);await page.getByRole('button',{name:'Đóng menu',exact:true}).click()
 const after=await page.getByRole('timer').innerText();const seconds=t=>t.split(':').reduce((sum,value)=>sum*60+Number(value),0);expect(Math.abs(seconds(before)-seconds(after))).toBeLessThanOrEqual(1)
 await page.waitForFunction(()=>window.testTracks.some(a=>a.src.includes('forest-war')&&a.currentTime>0),null,{timeout:15000})
 await page.screenshot({path:path.join(out,'search.png')});await page.setViewportSize({width:390,height:844});await page.screenshot({path:path.join(out,'search-mobile.png')});expect(await raid.evaluate(e=>e.scrollWidth<=e.clientWidth)).toBe(true);await page.setViewportSize({width:1440,height:900})
 result.checks.push('surface selector, calm/search timing, menu pause, real recorded audio, mobile overflow');console.log('PASS selector, timer start, pause, recorded audio and responsive layout')
 await expect(raid).toHaveAttribute('data-phase','IMPACT',{timeout:70000});await page.screenshot({path:path.join(out,'impact.png')})
 await ready('S0');await expect(raid).toHaveCount(0);if(process.env.RAID_VOICE_QA==='true')await page.waitForFunction(()=>window.testPlayed.some(url=>/^8(?:-|\.mp3)/.test(new URL(url).pathname.split('/').at(-1))),null,{timeout:45000});result.checks.push('deadline impact and return to station');console.log('PASS deadline and station return')
 await machine(false);console.log('PASS machine reopened after return');await choices.getByRole('button',{name:/^Bìa rừng/}).click();await ready('S1');await expect(raid).toHaveAttribute('data-phase','CALM');console.log('PASS fresh retry at forest')
 await approach('Q1_LEAVES');await page.keyboard.press('e');await expect(page.locator('.lw-dialog[data-target="Q1_LEAVES"]')).toBeVisible();await page.keyboard.press('e')
 await approach('Q1_HATCH');await page.keyboard.press('e');await ready('L1-A');await expect(raid).toHaveCount(0)
 await page.screenshot({path:path.join(out,'sheltered.png')});result.checks.push('fresh retry and physical hatch discovery/descent')
 if(process.env.RAID_VOICE_QA==='true')await page.waitForFunction(()=>window.testPlayed.some(url=>/^6(?:-|\.mp3)/.test(new URL(url).pathname.split('/').at(-1))),null,{timeout:15000});const played=await page.evaluate(()=>window.testPlayed);if(process.env.RAID_VOICE_QA==='true'){const ids=played.map(url=>new URL(url).pathname.split('/').at(-1).match(/^([1-8])(?:-|\.mp3)/)?.[1]).filter(Boolean);for(let n=1;n<=8;n++)expect(ids).toContain(String(n));result.voiceIds=ids;}for(const clip of ['forest-epic','forest-war','forest-cannon','forest-impact'])expect(played.some(url=>url.includes(clip))).toBe(true);result.played=played;expect(result.errors).toEqual([]);result.status='PASS'
 console.log(JSON.stringify(result))
}catch(error){result.status='FAIL';result.failure=String(error);result.canvas=await page?.locator('canvas').evaluate(c=>({...c.dataset})).catch(()=>null);await page?.screenshot({path:path.join(out,'failure.png')}).catch(()=>{});throw error}
finally{writeFileSync(path.join(out,'results.json'),JSON.stringify(result,null,2));await browser.close()}
