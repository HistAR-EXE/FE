import {chromium,expect} from '@playwright/test'
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--autoplay-policy=no-user-gesture-required']})
try{
 const page=await browser.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message))
 await page.addInitScript(()=>{localStorage.setItem('timelens-player-character:v1:guest','female');sessionStorage.setItem('timelens-proof-nav:guest',JSON.stringify({version:1,zone:'S1',position:[0,2],heading:Math.PI,rice:0,last:null,q1:[],facts:[],mode:'STORY'}));const Native=window.Audio;window.planeTracks=[];window.Audio=class extends Native{constructor(...args){super(...args);window.planeTracks.push(this)}}})
 await page.goto('http://127.0.0.1:5173/living-world')
 const consent=page.getByTestId('consent-decline');if(await consent.isVisible())await consent.click()
 await page.waitForFunction(()=>document.querySelector('canvas')?.dataset.readiness==='ready',null,{timeout:90000})
 await expect(page.getByRole('region',{name:'Tìm nơi trú ẩn'})).toHaveAttribute('data-phase','SEARCH',{timeout:15000})
 await page.waitForFunction(()=>['forest-plane','forest-war'].every(name=>window.planeTracks.some(a=>a.src.includes(name)&&a.currentTime>0&&!a.paused)),null,{timeout:15000})
 await page.getByRole('button',{name:'Tắt âm thanh biến cố',exact:true}).click()
 expect(await page.evaluate(()=>window.planeTracks.filter(a=>/forest-(plane|war)/.test(a.src)).every(a=>a.paused))).toBe(true)
 expect(errors).toEqual([]);console.log('PASS: recorded flyover and modern-war both play after calm, respect mute, no JS errors')
}finally{await browser.close()}
