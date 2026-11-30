import * as T from 'three'
import type {Kit} from '../../time-portal/tunnel3d/kit'
import {mergeStaticDescendants} from '../worldBatching'

type At=[number,number,number]
/** Photo-informed architecture; dimensions compressed for play, not survey data. */
export function createBenDuocArchitecture(scene:T.Scene,kit:Kit){
 const root=new T.Group();root.name='BEN_DUOC_ARCHITECTURE';scene.add(root)
 const mat=(color:string)=>kit.memo('bd-'+color,()=>new T.MeshLambertMaterial({color}))
 const stone=mat('#bdb9a8'),light=mat('#e3d9bd'),red=mat('#763128'),dark=mat('#34382e'),gold=mat('#be9246'),leaf=mat('#3e643c'),leaf2=mat('#62834a')
 const boxGeo=kit.geo('bd-box',()=>new T.BoxGeometry(1,1,1)),sphere=kit.geo('bd-sphere',()=>new T.SphereGeometry(1,12,8)),cylinder=kit.geo('bd-cylinder',()=>new T.CylinderGeometry(1,1,1,16))
 const mesh=(geometry:T.BufferGeometry,material:T.Material,at:At,scale:At,parent:T.Object3D=root)=>{const m=new T.Mesh(geometry,material);m.position.set(...at);m.scale.set(...scale);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
 const box=(size:At,at:At,material:T.Material,parent:T.Object3D=root)=>mesh(boxGeo,material,at,size,parent)
 const cyl=(r:number,h:number,at:At,material:T.Material,parent:T.Object3D=root)=>mesh(cylinder,material,at,[r,h,r],parent)
 const orb=(scale:At,at:At,material:T.Material,parent:T.Object3D=root)=>mesh(sphere,material,at,scale,parent)
 const texture=(w:number,h:number,paint:(c:CanvasRenderingContext2D)=>void)=>{const c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d')!);const t=kit.track(new T.CanvasTexture(c));t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
 const sign=(text:string,w:number,h:number,at:At,bg='#302c23',ink='#efd196',font=58)=>{
  const map=texture(1024,256,c=>{c.fillStyle=bg;c.fillRect(0,0,1024,256);c.strokeStyle=ink;c.lineWidth=4;c.strokeRect(12,12,1000,232);c.fillStyle=ink;c.font=`600 ${font}px serif`;c.textAlign='center';c.textBaseline='middle';c.fillText(text,512,132,950)})
  return mesh(kit.track(new T.PlaneGeometry(w,h)),kit.track(new T.MeshLambertMaterial({map,side:T.DoubleSide})),at,[1,1,1])
 }
 const tiles=texture(512,512,c=>{c.fillStyle='#9f4930';c.fillRect(0,0,512,512);for(let r=0;r<16;r++)for(let n=0;n<12;n++){const x=n*44+r%2*22,y=r*32;c.fillStyle=['#b75737','#ac4b30','#bb6040','#98412b'][(r*7+n*3)%4];c.fillRect(x,y,42,30);c.fillStyle='#d17c51';c.fillRect(x+2,y+2,3,26);c.fillStyle='#783b29';c.fillRect(x,y+29,44,3)}})
 tiles.wrapS=tiles.wrapT=T.RepeatWrapping;tiles.repeat.set(3,2)
 const roofMaterial=kit.track(new T.MeshLambertMaterial({map:tiles,side:T.DoubleSide}))
 function roof(w:number,d:number,rise:number,at:At){
  const nx=32,nz=24,positions:number[]=[],uvs:number[]=[],indices:number[]=[]
  const height=(x:number,z:number)=>{const a=Math.abs(x),b=Math.abs(z);return rise*(1-Math.max(b,Math.max(0,(a-.5)*2)))+.28*(a**8+b**8)+.2*(a*b)**5}
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const x=i/nx*2-1,z=j/nz*2-1;positions.push(x*w/2,height(x,z),z*d/2);uvs.push(i/nx,j/nz)}
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+nx+1;indices.push(a,b,a+1,a+1,b,b+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));g.setIndex(indices);g.computeVertexNormals();mesh(kit.track(g),roofMaterial,at,[1,1,1])
  const edge=(points:T.Vector3[])=>mesh(kit.track(new T.TubeGeometry(new T.CatmullRomCurve3(points),28,.045,5,false)),light,at,[1,1,1])
  for(const z of [-1,1])edge(Array.from({length:17},(_,i)=>{const x=i/8-1;return new T.Vector3(x*w/2,height(x,z)+.025,z*d/2)}))
  for(const x of [-1,1])edge(Array.from({length:17},(_,i)=>{const z=i/8-1;return new T.Vector3(x*w/2,height(x,z)+.025,z*d/2)}))
  edge([new T.Vector3(-w*.25,rise+.02,0),new T.Vector3(0,rise+.05,0),new T.Vector3(w*.25,rise+.02,0)])
  for(const x of [-1,1])for(const z of [-1,1])edge([new T.Vector3(x*w*.43,.26,z*d*.43),new T.Vector3(x*w*.5,.45,z*d*.5),new T.Vector3(x*(w*.5+.12),.55+Math.min(.3,rise*.25),z*(d*.5+.12))])
 }
 function column(x:number,z:number,h:number,y=0){box([.66,.2,.66],[x,y+.1,z],stone);box([.52,.16,.52],[x,y+.27,z],light);cyl(.22,h,[x,y+h/2+.28,z],red);cyl(.29,.12,[x,y+h+.22,z],gold);cyl(.27,.12,[x,y+.37,z],gold)}
 function pavilion(w:number,d:number,h:number,x:number,z:number){for(const px of [-w/2,w/2])for(const pz of [-d/2,d/2])column(x+px,z+pz,h);box([w+.4,.25,.32],[x,h+.3,z+d/2],red);roof(w+2,d+1.7,1.25,[x,h+.35,z]);roof(w*.65,d*.62,1,[x,h+1.65,z])}
 const paving=texture(1024,1024,c=>{c.fillStyle='#b3b2a5';c.fillRect(0,0,1024,1024);for(let y=0;y<8;y++)for(let x=0;x<8;x++){const n=(x*37+y*19)%13;c.fillStyle=`rgb(${179+n},${177+n},${162+n})`;c.fillRect(x*128+2,y*128+2,124,124);c.fillStyle='#d3cbb8';c.fillRect(x*128+3,y*128+3,123,2)}for(let i=0;i<6000;i++){c.fillStyle=i%2?'#ffffff0b':'#0000000b';c.fillRect((i*139)%1024,(i*317)%1024,2,2)}})
 paving.wrapS=paving.wrapT=T.RepeatWrapping;paving.repeat.set(8,8)
 const floor=box([42,.12,44],[0,-.06,-2],kit.track(new T.MeshLambertMaterial({map:paving})),scene)
 box([90,.12,90],[0,-.2,0],mat('#73815a'))
 // Seven-bay main hall and three entrance steps.
 box([17.4,.45,8.4],[0,.225,-10.7],stone)
 for(let i=0;i<3;i++)box([17.2,.1767,.7],[0,.08835+i*.1767,-5.35-i*.55],light)
 box([16,.08,7.8],[0,.49,-10.4],kit.std('#a99574',{roughness:.32,metalness:.05}))
 for(const x of [-7,-4.7,-2.35,0,2.35,4.7,7])column(x,-6.6,3.8,.45)
 for(const x of [-7,7])for(const z of [-9.5,-12.5])column(x,z,3.8,.45)
 box([16,.35,.35],[0,4.4,-6.6],red);box([16,.3,.35],[0,4.4,-13.5],red)
 for(let x=-7;x<=7;x+=1.16){box([.12,.18,8.7],[x,4.55,-10],gold);box([.08,.22,8.7],[x+.4,4.6,-10],red)}
 box([16,4,.25],[0,2.45,-14.3],mat('#5a3525'))
 for(const x of [-8,8])box([.18,2.2,7.2],[x,1.55,-10.7],mat('#714333'))
 roof(19,11.5,2.2,[0,4.65,-10]);box([8,1.35,4.6],[0,6.6,-10],red);roof(10,6.2,1.6,[0,7.1,-10])
 sign('ĐỀN TƯỞNG NIỆM BẾN DƯỢC',7.8,.65,[0,4.48,-6.37]);sign('TỔ QUỐC GHI CÔNG',3.8,.55,[0,4.05,-13.98])
 sign('VÌ NƯỚC QUÊN MÌNH',3,.5,[-5,3.8,-14.06]);sign('ĐỜI ĐỜI GHI NHỚ',3,.5,[5,3.8,-14.06])
 // Decorative dots rather than invented names on the memorial walls.
 for(const x of [-5,5])for(let r=0;r<7;r++)for(let c=0;c<11;c++)orb([.027,.055,.015],[x+(c-5)*.26,.95+r*.32,-14.12],gold)
 box([5,.3,2],[0,.66,-12.5],dark);box([4.3,.65,1.3],[0,1.05,-12.7],red);box([4.6,.15,1.65],[0,1.45,-12.7],gold);box([1.8,.65,1.05],[0,1.84,-13.1],dark)
 // Stylized bronze bust, not an artefact scan.
 orb([.66,.66,.28],[0,2.45,-13.1],gold);cyl(.18,.28,[0,3,-13.1],gold);orb([.29,.39,.24],[0,3.35,-13.08],gold);orb([.075,.1,.1],[0,3.33,-12.84],gold)
 for(const x of [-.12,.12])orb([.07,.02,.02],[x,3.43,-12.845],dark)
 orb([.15,.035,.02],[0,3.2,-12.85],dark);orb([.10,.14,.025],[0,3.05,-12.87],light)
 sign('★',1.4,.9,[0,4.9,-14.1],'#a72a22','#ffda62',170)
 for(const x of [-2.7,2.7]){cyl(.28,.12,[x,.6,-12],gold);cyl(.07,1.3,[x,1.3,-12],gold);cyl(.18,.08,[x,1.98,-12],gold);orb([.05,.1,.05],[x,2.11,-12],light);orb([.22,.15,.34],[x,1.1,-13],gold);cyl(.035,.85,[x,1.65,-13.1],gold);orb([.12,.1,.15],[x,2.12,-13.1],gold)}
 // Tam quan, three portals and nested roofs.
 for(const x of [-5,-2,2,5])for(const z of [8.6,9.6])column(x,z,x===-2||x===2?3.8:2.8)
 roof(5.3,3.2,1.2,[0,4.1,9.1]);roof(2.6,2.2,.9,[0,5.4,9.1])
 for(const x of [-3.65,3.65]){box([3,.25,.4],[x,3,9.1],red);roof(3.8,2.8,1,[x,3.1,9.1])}
 box([4.5,.7,.3],[0,3.75,9],red);sign('ĐỀN BẾN DƯỢC',3.6,.6,[0,3.75,9.18])
 pavilion(3.4,2.5,2.7,0,4.3)
 const stele=box([1.5,2.2,.28],[0,1.4,4],light);box([2,.3,.8],[0,.15,4],stone)
 sign('ĐỜI ĐỜI GHI NHỚ',1.32,.38,[0,2.15,4.16],'#cec8b5','#584d39',64);sign('Văn bia · Viễn Phương',1.25,.24,[0,1.65,4.16],'#cec8b5','#584d39',48)
 for(let r=0;r<9;r++)box([.95-r%3*.06,.012,.01],[0,.55+r*.1,4.15],stone)
 // Nine explicit floors and balconies on the left of the main axis.
 box([4.7,.4,4.7],[-10,.2,-3],stone)
 for(let i=0;i<9;i++){const y=.4+i*1.27,w=3.6-i*.13;box([w,.92,w],[-10,y+.5,-3],light);for(const x of [-1,1])box([.38,.65,.04],[-10+x*w*.26,y+.5,-3+w/2+.03],dark);box([w+.4,.16,w+.4],[-10,y+.12,-3],stone);roof(w+.8,w+.8,.45,[-10,y+.9,-3]);for(const x of [-1,1])for(const z of [-1,1])cyl(.12,1.27,[-10+x*w*.39,y+.6,-3+z*w*.39],red)}
 roof(3.5,3.5,.95,[-10,12.2,-3]);cyl(.055,1,[-10,13.5,-3],gold)
 for(const x of [-14.8,14.8]){box([.22,.7,30],[x,.35,-1],stone);for(let z=-14;z<13;z+=3)box([.45,1,.45],[x,.5,z],light)}
 const pot=(x:number,z:number)=>{cyl(.55,.58,[x,.29,z],mat('#984c33'));cyl(.64,.13,[x,.6,z],mat('#ad6546'));cyl(.09,1,[x,1.05,z],red);orb([.85,.38,.7],[x,1.45,z],leaf);orb([.65,.3,.54],[x+.06,1.8,z],leaf2)}
 for(const x of [-5.9,5.9])for(const z of [-4,4,10])pot(x,z)
 for(const x of [-11.8,11.8])for(const z of [2,7]){cyl(.065,2.4,[x,1.2,z],dark);for(const off of [-.38,0,.38])orb([.18,.18,.18],[x+off,2.5+(off===0?.3:0),z],light)}
 for(let i=0;i<26;i++){const a=i/26*Math.PI*2,x=Math.cos(a)*31,z=Math.sin(a)*33-3,h=5+i%4*.6;cyl(.22,h,[x,h/2,z],mat('#64543c'));orb([2.6,2.8,2.4],[x,h+1,z],i%2?leaf:leaf2)}
 for(const x of [-11.5,11.5])for(const z of [-11,-7,0,5,10])box([2,.55,1.2],[x,.28,z],leaf)
 const bench=box([2,.14,.6],[5,.48,1],mat('#806248'));for(const x of [4.3,5.7])box([.18,.42,.5],[x,.21,1],stone)
 mergeStaticDescendants(root,kit,m=>m!==stele&&m!==bench)
 return {floor,stele,bench,root,box,cyl,orb,mat,sign}
}
