import {chromium,expect as baseExpect} from '@playwright/test'
const expect=baseExpect.configure({timeout:30000}),b=await chromium.launch({channel:'chrome',headless:true}),location='11111111-1111-1111-1111-111111111111'
let avatar='/avatar-qa/old.svg'
try{
 const p=await b.newPage({viewport:{width:1440,height:950}}),errors=[];p.on('pageerror',e=>errors.push(e.message))
 await p.addInitScript(()=>{localStorage.setItem('timelens:product-tour-complete','true');for(const[k,v]of Object.entries({timelens_token:'avatar-ui-test',timelens_user_id:'avatar-test',timelens_display_name:'Người Kiểm Thử',timelens_email_verified:'1',timelens_tier:'FREE',timelens_avatar_url:'/avatar-qa/old.svg'}))localStorage.setItem(k,v)})
 await p.route('**/avatar-qa/**',r=>r.request().url().includes('broken')?r.fulfill({status:404,body:''}):r.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="64" height="64" fill="#0275FB"/></svg>'}))
 await p.route('**://*/api/**',r=>{
  const path=new URL(r.request().url()).pathname;let data=[]
  if(path.endsWith('/profile/me'))data={id:'avatar-test',displayName:'Người Kiểm Thử',email:'avatar@example.test',avatarUrl:avatar,role:'USER',tier:'FREE',emailVerified:true,activeVisitSites:[],level:1,totalPoints:0,levelProgressPercent:0}
  else if(path.endsWith('/profile/overview'))return r.fulfill({status:503,contentType:'application/json',body:'{}'})
  else if(path.includes('/characters'))data=[{id:'avatar-chrono',locationId:location,name:'Chrono',era:'Hiện tại',portraitUrl:''}]
  else if(path.endsWith('/chat/context'))data={conversationId:'avatar-chat',history:[],personaKey:'chrono',knowledgeContext:'',sources:''}
  else if(path.includes('/conversations/avatar-chat/messages'))data=[{id:'user-1',role:'user',content:'Tôi muốn khám phá Củ Chi.',createdAt:'2026-12-01T00:00:00Z'}]
  else if(path.includes('/locations'))data=path.endsWith('/locations')?[{id:location,name:'Địa đạo Củ Chi'}]:{id:location,name:'Địa đạo Củ Chi'}
  return r.fulfill({contentType:'application/json',body:JSON.stringify({success:true,data})})
 })
 await p.goto(`${process.env.AVATAR_TEST_BASE_URL||'http://127.0.0.1:5173'}/explore`);const consent=p.getByTestId('consent-decline');if(await consent.isVisible())await consent.click()
 const skip=p.getByRole('button',{name:'Bỏ qua',exact:true});if(await skip.isVisible())await skip.click();const side=p.locator('aside[aria-label="Thanh điều hướng"] [data-user-avatar="avatar-test"]')
 await expect(side.locator('img')).toHaveAttribute('src','/avatar-qa/old.svg')
 avatar='/avatar-qa/fresh.svg';await p.getByRole('button',{name:'Mở tài khoản cá nhân',exact:true}).first().click();await p.locator('nav[aria-label="Liên kết tài khoản"] a[href="/profile"]').click()
 await expect(p.locator('.pf-avatar img')).toHaveAttribute('src',avatar);await expect(side.locator('img')).toHaveAttribute('src',avatar)
 expect(await p.evaluate(()=>localStorage.getItem('timelens_avatar_url'))).toBe(avatar)
 await p.locator('aside[aria-label="Thanh điều hướng"] a[href^="/chat"]').click()
 await expect(p.getByText('Tôi muốn khám phá Củ Chi.',{exact:true})).toBeVisible()
 const all=p.locator('[data-user-avatar="avatar-test"]')
 expect(await all.count()).toBeGreaterThanOrEqual(2);for(const el of await all.all())await expect(el.locator('img')).toHaveAttribute('src',avatar)
 const refresh=()=>p.evaluate(()=>window.dispatchEvent(new CustomEvent('histar:session-refreshed')))
 for(const value of ['/avatar-qa/changed.svg',null,'/avatar-qa/broken.svg','/avatar-qa/recovered.svg']){
  console.log('Checking avatar',value);avatar=value;await refresh();await expect.poll(()=>p.evaluate(()=>localStorage.getItem('timelens_avatar_url'))).toBe(value||null)
  if(!value||value.includes('broken')){await expect(all.locator('img')).toHaveCount(0);await expect(all.first()).toContainText('NT')}
  else{for(const el of await all.all()){await expect(el.locator('img')).toHaveAttribute('src',value);await expect.poll(()=>el.locator('img').evaluate(img=>img.naturalWidth)).toBeGreaterThan(0)}}
 }
 expect(errors).toEqual([]);console.log('PASS profile read synchronizes sidebar; chat shares avatar; live refresh, removal, broken image and recovery work')
}finally{await b.close()}
