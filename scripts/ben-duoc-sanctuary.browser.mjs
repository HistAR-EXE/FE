import {chromium,expect} from '@playwright/test'
import {mkdirSync,writeFileSync} from 'node:fs'
import path from 'node:path'
const out=path.resolve(process.argv[2]??'../docs/ben-duoc-sanctuary-2026-11-30');mkdirSync(out,{recursive:true})
const browser=await chromium.launch({channel:'chrome',headless:true}),result={errors:[]}
try{
 const page=await browser.newPage({viewport:{width:1440,height:1000}});page.on('pageerror',e=>result.errors.push(e.message))
 await page.goto('http://127.0.0.1:5173/living-world')
 const data=await page.evaluate(async()=>{
  const T=await import('/node_modules/three/build/three.module.js'),{Kit}=await import('/src/features/time-portal/tunnel3d/kit.ts'),{createBenDuocArchitecture}=await import('/src/features/living-world/r2/benDuocArchitecture.ts')
  const portraitModule=await import('/src/features/living-world/r2/benDuocPortrait.ts');await portraitModule.prepareMemorialPortrait()
  const {roomEnvironment}=await import('/src/features/living-world/r2/r2Assets.ts')
  const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.setSize(1440,1000);renderer.setPixelRatio(1);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1
  const scene=new T.Scene(),kit=new Kit();scene.background=new T.Color('#4a3020');scene.environment=roomEnvironment(renderer).texture
  scene.add(new T.HemisphereLight('#fff2d7','#635345',1.3));const sun=new T.DirectionalLight('#ffe1b5',2);sun.position.set(0,6,-6);scene.add(sun)
  createBenDuocArchitecture(scene,kit)
  const portrait=scene.getObjectByName('BEN_DUOC_PORTRAIT')
  if(!portrait)throw new Error('Missing detailed reference portrait')
  const camera=new T.PerspectiveCamera(59,1440/1000,.05,100),shots={}
  for(const [name,at,look] of [['hall',[0,3.1,-7.3],[0,2.7,-13]],['portrait',[0,3.3,-10.4],[0,3.15,-13.1]],['oblique',[3.2,2.9,-8.5],[0,2.7,-13.1]]]){camera.position.set(...at);camera.lookAt(...look);renderer.render(scene,camera);shots[name]=renderer.domElement.toDataURL('image/png')}
  const material=portrait.material,metrics={calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,width:material.map.image.width,height:material.map.image.height}
  renderer.dispose();kit.dispose();return {shots,metrics}
 })
 expect(data.metrics.width).toBeGreaterThanOrEqual(1024);expect(data.metrics.calls).toBeLessThan(250)
 for(const [name,url] of Object.entries(data.shots))writeFileSync(path.join(out,name+'.png'),Buffer.from(url.split(',')[1],'base64'))
 result.metrics=data.metrics;expect(result.errors).toEqual([]);result.status='PASS'
}catch(e){result.status='FAIL';result.failure=String(e);throw e}finally{writeFileSync(path.join(out,'results.json'),JSON.stringify(result,null,2));await browser.close()}
