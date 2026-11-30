import * as T from 'three'
import type {Kit} from '../../time-portal/tunnel3d/kit'
import {memorialInscription,wrapInscriptionLines} from '../memorialInscription'
import fontUrl from '../assets/Lora-Regular.ttf?url'

let fontPending:Promise<FontFace>|undefined
export function prepareMemorialStoneText(){
 if(!fontPending)fontPending=new FontFace('MemorialText',`url("${fontUrl}")`).load().then(font=>{document.fonts.add(font);return font}).catch(error=>{fontPending=undefined;throw error})
 return fontPending
}

/** Both sides stay readable; all glyphs are real text, shared with the enlarged reader. */
export function addMemorialStoneText(stele:T.Mesh,kit:Kit){
 const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=1536
 const c=canvas.getContext('2d')!
 c.fillStyle='#e4dfd0';c.fillRect(0,0,1024,1536)
 c.strokeStyle='#a08d62';c.lineWidth=3;c.strokeRect(42,42,940,1452)
 c.lineWidth=1;c.strokeRect(54,54,916,1428)
 c.fillStyle='#34382d';c.textAlign='center';c.textBaseline='middle'
 c.font='64px MemorialText, serif';c.fillText(memorialInscription.title,512,160,880)
 c.font='38px MemorialText, serif';c.fillText(memorialInscription.subtitle,512,238)
 c.font='32px MemorialText, serif';c.fillText(memorialInscription.workTitle+' · '+memorialInscription.author,512,318)
 c.strokeStyle='#a08d62';c.beginPath();c.moveTo(300,380);c.lineTo(724,380);c.stroke()
 c.fillStyle='#292f27';c.font='38px MemorialText, serif'
 const lines=wrapInscriptionLines(memorialInscription.excerpt,880,s=>c.measureText(s).width)
 lines.forEach((line,i)=>c.fillText(line,512,490+i*78))
 c.strokeStyle='#a08d62';c.beginPath();c.moveTo(300,1160);c.lineTo(724,1160);c.stroke()
 c.fillStyle='#5a5340';c.font='25px sans-serif'
 c.fillText('Đoạn thơ do người dùng cung cấp',512,1230)
 c.fillText('Nội dung bổ sung trong bản dựng',512,1290)
 c.fillText('Chọn bia để đọc phóng lớn',512,1350)
 c.font='27px MemorialText, serif';c.fillText('BẾN DƯỢC · CỦ CHI',512,1420)
 const map=kit.track(new T.CanvasTexture(canvas));map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 const material=kit.track(new T.MeshBasicMaterial({map,toneMapped:false}))
 // The existing stone is a scaled unit box. Use inverse dimensions for local child planes.
 for(const side of [-1,1]){
  const face=new T.Mesh(kit.track(new T.PlaneGeometry(1.36/1.5,2.08/2.2)),material)
  face.name='MEMORIAL_INSCRIPTION';face.position.z=side*.53;face.rotation.y=side===1?0:Math.PI;stele.add(face)
 }
}
