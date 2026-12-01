import {chromium,expect} from '@playwright/test'
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--autoplay-policy=no-user-gesture-required']})
try{
 const page=await browser.newPage({viewport:{width:1440,height:900},serviceWorkers:'block'})
 await page.addInitScript(()=>{
  localStorage.setItem('timelens-player-character:v1:guest','male')
  localStorage.setItem('histar_consent_v1',JSON.stringify({analytics:false,camera:false,gps:false}))
  sessionStorage.setItem('timelens-station-narration:v1:guest','[1,2,3,4,5]')
  sessionStorage.setItem('timelens-proof-nav:guest',JSON.stringify({version:1,zone:'S0',position:[0,0],heading:Math.PI,rice:0,last:null,facts:[],mode:'FREE'}))
  const Original=window.Audio;window.__stationAudio=[]
  window.Audio=class extends Original{constructor(...args){super(...args);window.__stationAudio.push(this)}}
 })
 await page.goto((process.env.STATION_BASE_URL||'http://127.0.0.1:5184')+'/living-world',{waitUntil:'domcontentloaded'})
 await page.waitForFunction(()=>document.querySelector('canvas')?.dataset.readiness==='ready',null,{timeout:120000})
 await page.locator('canvas').focus();await page.keyboard.press('e')
 await page.getByRole('button',{name:/^Bìa rừng · dấu cửa giữa rừng/}).click()
 await page.waitForFunction(()=>window.__stationAudio.some(a=>a.src.includes('tram_06_')&&!a.paused),null,{timeout:60000})
 await page.evaluate(()=>{window.__canceledBriefing=window.__stationAudio.find(a=>a.src.includes('tram_06_'))})
 await page.getByRole('button',{name:'Menu',exact:true}).click()
 await page.getByRole('button',{name:'Về vị trí an toàn',exact:true}).click()
 await page.getByRole('button',{name:'Đóng menu',exact:true}).click()
 await expect(page.getByRole('button',{name:'Khởi hành ngay',exact:true})).toHaveCount(0)
 await page.evaluate(()=>window.__canceledBriefing.dispatchEvent(new Event('ended')))
 await expect(page.getByRole('heading',{name:'Trạm thời gian',exact:true})).toBeVisible()
 await expect(page.locator('main')).toHaveAttribute('data-transfer','off')
 console.log('PASS: dismissing the machine cancels its pending briefing and ignores stale ended events')
}finally{await browser.close()}
