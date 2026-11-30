import * as T from 'three'
import type {Kit} from '../../time-portal/tunnel3d/kit'
import {createMemorialPortrait} from './benDuocPortrait'

/** Interior arrangement interpreted from the supplied Bến Dược photographs. No invented martyr names. */
export function buildBenDuocSanctuary(parent:T.Object3D,kit:Kit){
 const root=new T.Group();root.name='BEN_DUOC_SANCTUARY';parent.add(root)
 const material=(color:string)=>kit.memo('bd-hall-'+color,()=>new T.MeshLambertMaterial({color}))
 const gold=material('#99752e'),dark=material('#262b2a'),wood=material('#663d28'),stone=material('#45534f'),pink=material('#ca7396'),cream=material('#f1e2b3'),green=material('#36583b')
 const cube=kit.geo('bd-hall-box',()=>new T.BoxGeometry(1,1,1)),ball=kit.geo('bd-hall-orb',()=>new T.SphereGeometry(1,12,8)),cylinder=kit.geo('bd-hall-cylinder',()=>new T.CylinderGeometry(1,1,1,20))
 const mesh=(g:T.BufferGeometry,m:T.Material,x:number,y:number,z:number,sx=1,sy=1,sz=1)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=o.receiveShadow=true;root.add(o);return o}
 const box=(x:number,y:number,z:number,w:number,h:number,d:number,m:T.Material)=>mesh(cube,m,x,y,z,w,h,d)
 const orb=(x:number,y:number,z:number,sx:number,sy:number,sz:number,m:T.Material)=>mesh(ball,m,x,y,z,sx,sy,sz)
 const cyl=(x:number,y:number,z:number,r:number,h:number,m:T.Material)=>mesh(cylinder,m,x,y,z,r,h,r)
 const curve=(points:number[][],r:number,m:T.Material)=>{const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p as [number,number,number])));return mesh(kit.track(new T.TubeGeometry(path,28,r,7,false)),m,0,0,0)}
 const texture=(w:number,h:number,draw:(c:CanvasRenderingContext2D)=>void)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d')!);const t=kit.track(new T.CanvasTexture(c));t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
 const plaque=(text:string,x:number,y:number,w:number,h:number)=>{
  const map=texture(1536,256,c=>{c.fillStyle='#182424';c.fillRect(0,0,1536,256);c.strokeStyle='#bd9b56';c.lineWidth=9;c.strokeRect(10,10,1516,236);c.fillStyle='#efd394';c.font='600 83px serif';c.textAlign='center';c.textBaseline='middle';c.fillText(text,768,136,1430)})
  return mesh(kit.track(new T.PlaneGeometry(w,h)),kit.track(new T.MeshBasicMaterial({map,toneMapped:false})),x,y,-13.99)
 }
 const marble=texture(512,1024,c=>{c.fillStyle='#5e302b';c.fillRect(0,0,512,1024);for(let i=0;i<65;i++){c.strokeStyle=i%2?'#df9a6830':'#221a142d';c.lineWidth=1+i%3;c.beginPath();c.moveTo(0,i*19);c.bezierCurveTo(170,i*18+30,280,i*17-20,512,i*20);c.stroke()}})
 const marbleMat=kit.track(new T.MeshStandardMaterial({map:marble,color:'#a65d4e',roughness:.48,metalness:.03}))
 // Tall red stone surround, dark inset, national flag, bronze relief disc.
 box(0,2.94,-14.02,3.4,4.82,.28,marbleMat);box(0,3.10,-13.83,2.66,3.5,.12,dark)
 for(const x of [-1.5,1.5])box(x,2.95,-13.80,.07,4.5,.06,gold)
 const dedication=plaque('TỔ QUỐC GHI CÔNG',0,5.08,3.32,.42);dedication.position.z=-13.76
 plaque('VÌ NƯỚC QUÊN MÌNH',-4.72,4.18,4.35,.58);plaque('ĐỜI ĐỜI GHI NHỚ',4.72,4.18,4.35,.58)
 const red=material('#b82424');box(0,4.47,-13.69,1.48,.9,.06,red)
 const star=new T.Shape();for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,r=i%2?.12:.3;const x=Math.cos(a)*r,y=Math.sin(a)*r;if(i)star.lineTo(x,y);else star.moveTo(x,y)}star.closePath()
 mesh(kit.track(new T.ShapeGeometry(star)),gold,0,4.47,-13.65)
 const disc=mesh(kit.geo('bd-hall-disc',()=>new T.CircleGeometry(1,64)),gold,0,3.35,-13.57,.79,.79,1)
 disc.name='BEN_DUOC_BRONZE_RELIEF'
 for(let ring=0;ring<3;ring++){
  const torus=kit.geo('bd-hall-ring-'+ring,()=>new T.TorusGeometry(.56+ring*.1,.013,5,64));mesh(torus,gold,0,3.35,-13.55)
 }
 for(let i=0;i<32;i++){const a=i/32*Math.PI*2,petal=orb(Math.cos(a)*.68,3.35+Math.sin(a)*.68,-13.53,.027,.09,.018,cream);petal.rotation.z=a-Math.PI/2}
 createMemorialPortrait(root,kit)
 // Stepped stone dais and carved dark-grey altar with geometric floral relief.
 for(let i=0;i<3;i++)box(0,.62+i*.12,-12.65,5.1-i*.25,.12,2.2-i*.18,stone)
 box(0,1.30,-12.65,3.65,.76,1.35,stone);box(0,1.72,-12.65,3.9,.13,1.52,dark);box(0,1.94,-13.12,1.6,.3,.65,dark)
 const carving=texture(1536,384,c=>{c.fillStyle='#354441';c.fillRect(0,0,1536,384);c.strokeStyle='#afc2b5';c.lineWidth=3;c.strokeRect(8,8,1520,368);for(let panel=0;panel<5;panel++){const cx=154+panel*307;c.save();c.translate(cx,192);c.strokeStyle='#829c91';c.lineWidth=3;for(let i=0;i<16;i++){c.save();c.rotate(i*Math.PI/8);c.beginPath();c.moveTo(0,-18);c.bezierCurveTo(-22,-35,-34,-100,0,-119);c.bezierCurveTo(34,-100,22,-35,0,-18);c.stroke();c.restore()}c.strokeStyle='#c1c9b6';c.lineWidth=2;for(const s of [-1,1])for(const y of [-1,1]){c.beginPath();c.moveTo(s*28,y*132);c.bezierCurveTo(s*135,y*155,s*146,y*16,s*76,y*48);c.bezierCurveTo(s*35,y*68,s*78,y*111,s*108,y*75);c.stroke()}c.beginPath();c.arc(0,0,26,0,Math.PI*2);c.stroke();c.restore();c.strokeStyle='#789185';c.strokeRect(panel*307+12,16,283,352)}})
 mesh(kit.track(new T.PlaneGeometry(3.54,.66)),kit.track(new T.MeshStandardMaterial({map:carving,roughness:.66})),0,1.30,-11.957)
 for(const y of [1.0,1.6])box(0,y,-11.94,3.5,.035,.02,cream)
 // Floral tiers frame the chest without hiding the face.
 for(let tier=0;tier<2;tier++)for(let i=0;i<31-tier*8;i++){
  const a=i/(31-tier*8)*Math.PI*2,x=Math.cos(a)*(1.65-tier*.36),z=-12.6+Math.sin(a)*(.46-tier*.13),y=1.84+tier*.2
  orb(x,y-.04,z,.12,.05,.12,green)
  for(let petal=0;petal<5;petal++){const q=petal/5*Math.PI*2;orb(x+Math.cos(q)*.045,y,z+Math.sin(q)*.045,.048,.035,.048,tier?pink:cream)}
 }
 // Pair of cranes standing on turtle-shaped bases, curved necks and long tapered bills.
 for(const s of [-1,1]){
  const x=s*2.8,z=-12.2;cyl(x,.61,z,.46,.11,gold);orb(x,.75,z,.42,.16,.31,gold);orb(x-s*.38,.72,z+.12,.12,.08,.09,gold)
  for(const dx of [-.12,.12])cyl(x+dx,1.13,z,.025,.75,gold)
  orb(x,1.61,z,.23,.28,.44,gold)
  for(let i=0;i<5;i++){const wing=orb(x+s*.05,1.65+i*.016,z+.02+i*.035,.20-i*.012,.21,.31-i*.025,gold);wing.rotation.x=-.4}
  curve([[x,1.66,z-.28],[x-s*.04,2.15,z-.38],[x-s*.13,2.7,z-.30],[x-s*.34,3.02,z-.05]],.052,gold)
  orb(x-s*.35,3.02,z-.04,.11,.10,.13,gold)
  const beak=mesh(kit.geo('bd-crane-beak',()=>new T.ConeGeometry(.045,.46,8)),gold,x-s*.53,2.98,z+.12);beak.rotation.z=s*Math.PI/2.6;beak.rotation.x=.5
 }
 // Candles, small offering vessels and bronze censer on the lower altar.
 for(let i=0;i<11;i++){const x=(i-5)*.26;cyl(x,.98,-11.7,.055,.17,gold);cyl(x,1.13,-11.7,.024,.23,cream)}
 for(const s of [-1,1])for(let i=0;i<3;i++){const x=s*(1.7+i*.24);cyl(x,1.2,-12,.06,.5,gold);orb(x,1.48,-12,.025,.06,.025,cream)}
 cyl(0,1.13,-11.6,.16,.25,gold);cyl(0,1.28,-11.6,.19,.035,gold)
 // Illuminated memorial-panel grid. Decorative lights do not fabricate readable names.
 const panelMap=texture(512,1024,c=>{c.fillStyle='#584537';c.fillRect(0,0,512,1024);for(let y=0;y<12;y++){c.fillStyle=y%2?'#8d775a':'#746047';c.fillRect(8,y*85+4,496,80);c.strokeStyle='#c8af76';c.lineWidth=2;c.strokeRect(10,y*85+5,492,78);for(let x=0;x<5;x++){c.strokeStyle='#a38b66';c.beginPath();c.moveTo(22+x*95,y*85+17);c.lineTo(22+x*95,y*85+68);c.stroke()}}})
 const panels=kit.track(new T.MeshStandardMaterial({map:panelMap,roughness:.7}))
 for(const x of [-6.8,-4.6,4.6,6.8])box(x,2.25,-14.10,2.08,3.08,.08,panels)
 const lampGeometry=kit.geo('bd-hall-light',()=>new T.SphereGeometry(1,6,4)),lampMaterial=kit.track(new T.MeshBasicMaterial({color:'#ffe7ac',toneMapped:false})),lamps=new T.InstancedMesh(lampGeometry,lampMaterial,320),m=new T.Matrix4();let n=0
 for(const side of [-1,1])for(let row=0;row<10;row++)for(let col=0;col<16;col++){m.makeScale(.018,.039,.014);m.setPosition(side*(3.6+col*.27),.88+row*.29,-13.99);lamps.setMatrixAt(n++,m)}lamps.instanceMatrix.needsUpdate=true;root.add(lamps)
 // Timber lattice panels and ceiling coffer joints.
 for(const z of [-13.3,-11,-8.5])for(let x=-7.4;x<7.5;x+=.44){if(z===-13.3&&Math.abs(x)<2)continue;const b=box(x,4.96,z,.045,.55,.045,gold);b.rotation.z=(Math.round(x*10)%2?1:-1)*.65}
 for(const z of [-13.35,-11.05,-8.55])for(const y of [4.7,5.24]){if(z===-13.35){box(-4.75,y,z,5.5,.055,.06,wood);box(4.75,y,z,5.5,.055,.06,wood)}else box(0,y,z,15,.055,.06,wood)}
 for(let x=-7;x<=7;x+=1.15)for(const z of [-12.3,-10,-7.8]){box(x,5.2,z,.24,.1,.24,gold);box(x,5.28,z,.1,.09,.1,dark)}
 // Symmetrical wreaths with a red field and gold star, no invented dedication ribbons.
 for(const s of [-1,1])for(let i=0;i<2;i++){
  const x=s*(4.6+i*1.4),z=-12.2
  for(let j=0;j<16;j++){const a=j/16*Math.PI*2;orb(x+Math.cos(a)*.37,1.15+Math.sin(a)*.55,z,.16,.17,.10,green)}
  const centre=mesh(kit.geo('bd-wreath-disc',()=>new T.CircleGeometry(.31,32)),red,x,1.15,z+.14,1,1.35,1)
  centre.name='MEMORIAL_WREATH';mesh(kit.geo('bd-wreath-star',()=>new T.ShapeGeometry(star)),gold,x,1.15,z+.16,.65,.65,1)
  for(const dx of [-.23,.23]){const leg=box(x+dx,.72,z-.12,.035,1.2,.035,wood);leg.rotation.z=dx*.7}
 }
 // Inlaid floor border and a quiet central floral medallion.
 const inlay=material('#663f28')
 for(const x of [-5.9,5.9])box(x,.536,-10.35,.055,.008,7.3,inlay)
 for(const z of [-7.0,-13.7])box(0,.536,z,11.8,.008,.055,inlay)
 for(let i=0;i<32;i++){const a=i/32*Math.PI*2;const p=box(Math.cos(a)*1.2,.537,-10+Math.sin(a)*1.2,.08,.008,.18,gold);p.rotation.y=-a}
 return root
}
