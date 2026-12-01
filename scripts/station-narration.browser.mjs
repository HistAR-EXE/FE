import {chromium,expect as baseExpect} from '@playwright/test'
import {mkdirSync,writeFileSync} from 'node:fs'
import path from 'node:path'
const expect=baseExpect.configure({timeout:60000}),base=process.env.STATION_BASE_URL||'http://127.0.0.1:5184',out=path.resolve('../docs/station-narration-2026-12-01')
mkdirSync(out,{recursive:true})
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--autoplay-policy=no-user-gesture-required']}),result={errors:[]}
let page
try{
 page=await browser.newPage({viewport:{width:1440,height:900},serviceWorkers:'block'})
 page.on('pageerror',e=>result.errors.push(e.message))
 await page.addInitScript(()=>{
  localStorage.setItem('timelens-player-character:v1:guest','male')
  if(!sessionStorage.getItem('timelens-proof-nav:guest'))sessionStorage.setItem('timelens-proof-nav:guest',JSON.stringify({version:1,zone:'S0',position:[0,3],heading:Math.PI,rice:0,last:null,facts:[],mode:'FREE'}))
  const relocate=sessionStorage.getItem('station-test-position');if(relocate){const n=JSON.parse(sessionStorage.getItem('timelens-proof-nav:guest'));n.position=JSON.parse(relocate);sessionStorage.setItem('timelens-proof-nav:guest',JSON.stringify(n));sessionStorage.removeItem('station-test-position')}
  window.__stationTracks=[];window.__stationPlaying=[];window.__stationOverlap=0
  const Original=window.Audio
  window.Audio=class extends Original{constructor(...args){super(...args);window.__stationTracks.push(this);this.addEventListener('playing',()=>{if(!this.src.includes('tram_'))return;window.__stationPlaying.push(this.src);window.__stationOverlap=Math.max(window.__stationOverlap,window.__stationTracks.filter(a=>!a.paused&&a.src.includes('tram_')).length)})}}
 })
 const ready=()=>page.waitForFunction(()=>document.querySelector('canvas')?.dataset.readiness==='ready',null,{timeout:120000})
 const played=async id=>{await expect.poll(()=>page.evaluate(id=>window.__stationPlaying?.some(s=>s.includes(`tram_0${id}_`)),id).catch(()=>false)).toBe(true);console.log('Playing station recording',id)}
 const endVoices=()=>page.evaluate(()=>{for(const a of window.__stationTracks)if(!a.paused&&a.src.includes('tram_'))a.dispatchEvent(new Event('ended'))})
 const relocate=async position=>{await page.evaluate(position=>sessionStorage.setItem('station-test-position',JSON.stringify(position)),position);await page.reload({waitUntil:'domcontentloaded'});await ready()}
 await page.goto(base+'/living-world',{waitUntil:'domcontentloaded'})
 const consent=page.getByTestId('consent-decline');if(await consent.isVisible())await consent.click()
 await ready();await played(1)
 result.recordings=await page.evaluate(async()=>{
  const {stationVoiceUrls}=await import('/src/features/living-world/stationNarrationData.ts'),ctx=new AudioContext(),rows=[]
  try{for(const [id,url] of Object.entries(stationVoiceUrls)){const r=await fetch(url);if(!r.ok)throw Error(`MP3 ${id}: HTTP ${r.status}`);const buffer=await ctx.decodeAudioData(await r.arrayBuffer());rows.push({id:Number(id),duration:buffer.duration,channels:buffer.numberOfChannels})}}finally{await ctx.close()}
  return rows
 })
 expect(result.recordings).toHaveLength(8);for(const recording of result.recordings)expect(recording.duration).toBeGreaterThan(5)
 await expect.poll(()=>page.evaluate(()=>window.__stationTracks.find(a=>a.src.includes('valiant'))?.volume??1)).toBeLessThan(.1)
 await page.getByRole('button',{name:'Menu',exact:true}).click()
 await expect.poll(()=>page.evaluate(()=>window.__stationTracks.filter(a=>!a.paused&&a.src.includes('tram_')).length)).toBe(0)
 await page.getByRole('button',{name:'Đóng menu',exact:true}).click();await played(1)
 await endVoices();await page.locator('canvas').focus();await page.keyboard.down('s');await page.waitForTimeout(1800);await page.keyboard.up('s');await played(3)
 await endVoices();await relocate([-2,0]);await played(2)
 await endVoices();await relocate([0,0]);await played(4)
 await page.locator('canvas').focus();await page.keyboard.press('e')
 await page.getByRole('group',{name:'Chọn địa điểm'}).waitFor();await page.evaluate(()=>{for(const a of window.__stationTracks)if(!a.paused&&a.src.includes('tram_04_'))a.dispatchEvent(new Event('ended'))});await played(5)
 await page.getByRole('button',{name:/^Bìa rừng · dấu cửa giữa rừng/}).click();await played(6)
 await expect(page.getByRole('heading',{name:'Trạm thời gian',exact:true})).toBeVisible()
 await page.getByRole('button',{name:'Ở lại trạm',exact:true}).click();await endVoices()
 await expect(page.getByRole('heading',{name:'Trạm thời gian',exact:true})).toBeVisible()
 await page.getByRole('button',{name:/^Đền tưởng niệm Bến Dược · hiện tại/}).click();await played(7)
 await page.getByRole('button',{name:'Khởi hành ngay',exact:true}).click()
 await expect(page.getByRole('heading',{name:'Đền tưởng niệm liệt sĩ Bến Dược',exact:true})).toBeVisible();await ready()
 await page.getByRole('button',{name:'Hành trình',exact:true}).click()
 await page.getByRole('button',{name:'Đến Trạm thời gian · An Miên',exact:true}).click()
 await expect(page.getByRole('heading',{name:'Trạm thời gian',exact:true})).toBeVisible();await ready();await played(8)
 result.maxConcurrentStationVoices=await page.evaluate(()=>window.__stationOverlap)
 expect(result.maxConcurrentStationVoices).toBe(1);expect(result.errors).toEqual([])
 await page.screenshot({path:path.join(out,'station-voice-desktop.png')})
 result.status='PASS';console.log(JSON.stringify(result))
}catch(error){result.status='FAIL';result.failure=String(error);if(page){result.text=await page.locator('body').innerText().catch(()=>null);await page.screenshot({path:path.join(out,'failure.png')}).catch(()=>{})}throw error}
finally{writeFileSync(path.join(out,'results.json'),JSON.stringify(result,null,2));await browser.close()}

