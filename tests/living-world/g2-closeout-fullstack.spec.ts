import {test,expect,type Page} from './player.fixture'
import {createHmac,randomUUID} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {chooseEra} from './p2.helpers'
// G2 closeout WC-AT06: authenticated A→B account swap while a portal import is still loading.
// Synthetic accounts on the local QA PostgreSQL container only (never production); no facts seeded.
const container=process.env.LW_QA_CONTAINER??'timelens-g2-review-20261102',api=(process.env.LW_API_ORIGIN??'http://127.0.0.1:8089')+'/api/v2/worlds/cuchi-mach-song'
const psql=(sql:string)=>execFileSync('docker',['exec',container,'psql','-U',process.env.LW_QA_DB_USER??'g2audit','-d',process.env.LW_QA_DB??'g2_final','-v','ON_ERROR_STOP=1','-At','-c',sql],{encoding:'utf8'}).trim()
function account(tag:string){
 const fixturePath=process.env.LW_QA_SWAP_ACCOUNTS
 if(fixturePath){
  const fixtures=JSON.parse(readFileSync(fixturePath,'utf8').replace(/^\uFEFF/,'')) as Record<string,{id:string;email:string;accessToken:string}>
  const fixture=fixtures[tag]
  if(!fixture?.accessToken||!(/^[0-9a-f-]{36}$/i.test(fixture.id)))throw new Error('Invalid local account fixture: '+tag)
  return {id:fixture.id,email:fixture.email,tag,token:fixture.accessToken}
 }
 const id=randomUUID(),email=`${tag}-${id}@test.invalid`;psql(`insert into profiles(id,email,display_name,email_verified) values('${id}','${email}','Synthetic ${tag} QA',true)`)
 const h=Buffer.from(JSON.stringify({alg:'HS256',typ:'JWT'})).toString('base64url'),p=Buffer.from(JSON.stringify({sub:email,userId:id,role:'USER',exp:Math.floor(Date.now()/1000)+3600})).toString('base64url')
 return {id,email,tag,token:h+'.'+p+'.'+createHmac('sha256','local-g2-browser-test-key-not-production-20261101').update(h+'.'+p).digest('base64url')}
}
type Account=ReturnType<typeof account>
const store=(page:Page,a:Account,event:string|null)=>page.evaluate(({a,event})=>{for(const[k,v]of Object.entries({timelens_token:a.token,timelens_user_id:a.id,timelens_email:a.email,timelens_display_name:'Synthetic '+a.tag+' QA',timelens_role:'USER',timelens_tier:'FREE',timelens_email_verified:'1'}))localStorage.setItem(k,v);if(event)window.dispatchEvent(new CustomEvent(event))},{a,event})
async function state(request:import('@playwright/test').APIRequestContext,a:Account){const r=await request.get(api+'/state',{headers:{Authorization:'Bearer '+a.token}});expect(r.status()).toBe(200);return (await r.json()).data}

test('G2C-F01 / WC-AT06: account A→B swap during delayed portal import never commits A’s transfer into B',async({page,request})=>{
 const a=account('swap-a'),b=account('swap-b')
 await page.addInitScript(a=>{if(!sessionStorage.getItem('lw-swap-init')){sessionStorage.setItem('lw-swap-init','1');for(const[k,v]of Object.entries({timelens_token:a.token,timelens_user_id:a.id,timelens_email:a.email,timelens_display_name:'Synthetic swap-a QA',timelens_role:'USER',timelens_tier:'FREE',timelens_email_verified:'1'}))localStorage.setItem(k,v)}},a)
 await page.route('**/assets/{forestRuntime,s2Environment}*.js',async r=>{await new Promise(res=>setTimeout(res,4500));await r.continue()})
 await page.goto('/living-world?continuity=1');if(await page.getByTestId('consent-decline').isVisible())await page.getByTestId('consent-decline').click()
 await expect(page.getByRole('heading',{level:1})).toHaveText('Trạm thời gian')
 await page.getByRole('button',{name:'Gặp người giữ trạm',exact:true}).click();await page.getByRole('button',{name:'Tới cỗ máy',exact:true}).click()
 await chooseEra(page);await page.getByRole('button',{name:'Bước vào bối cảnh tái dựng',exact:true}).click();await expect(page.locator('.lw-transfer')).toBeVisible()
 await store(page,b,'histar:session-refreshed')
 await expect.poll(async()=>(await state(request,b)).revision,{timeout:20000}).toBeGreaterThan(0)
 await expect(page.getByRole('heading',{level:1})).toHaveText('Trạm thời gian');await expect(page.locator('.lw-transfer')).toHaveCount(0)
 const sa=await state(request,a),sb=await state(request,b)
 // The delayed portal's destination is S1 since the Prologue P5 correction (was S2).
 expect(sb.checkpoint?.zone??'S0').not.toBe('S1');expect(sa.checkpoint?.zone??'S0').not.toBe('S1')
 expect(sa.facts).toEqual([]);expect(sb.facts).toEqual([])
 const ledger=psql(`select (select count(*) from xp_ledger where user_id in ('${a.id}','${b.id}')),(select count(*) from quest_reward_ledger where user_id in ('${a.id}','${b.id}')),(select coalesce(sum(total_points),0) from profiles where id in ('${a.id}','${b.id}'))`);expect(ledger).toBe('0|0|0')
 await store(page,a,'histar:session-refreshed')
 await expect.poll(async()=>(await state(request,a)).revision,{timeout:20000}).toBeGreaterThan(sa.revision)
 await expect(page.getByRole('heading',{level:1})).toHaveText('Trạm thời gian')
 const aRestored=await state(request,a),bAfter=await state(request,b)
 expect(aRestored.checkpoint).toEqual(sa.checkpoint)
 expect(aRestored.facts).toEqual(sa.facts)
 expect(bAfter.checkpoint).toEqual(sb.checkpoint)
 expect(bAfter.facts).toEqual(sb.facts)
})
