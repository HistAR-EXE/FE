export type MemorialEntry={id:string;message:string;savedAt:string}
type ReadStorage=Pick<Storage,'getItem'>
type WriteStorage=Pick<Storage,'setItem'>
const key=(owner:string)=>'timelens-memorial-book:v1:'+encodeURIComponent(owner)
export function makeMemorialEntry(message:string,savedAt=new Date().toISOString(),id=crypto.randomUUID()):MemorialEntry|null{
 const text=message.trim()
 return text.length>0&&text.length<=1500&&Number.isFinite(Date.parse(savedAt))?{id,message:text,savedAt}:null
}
function valid(value:unknown):value is MemorialEntry{
 if(!value||typeof value!=='object')return false
 const v=value as Record<string,unknown>
 return typeof v.id==='string'&&v.id.length>0&&v.id.length<=100&&typeof v.message==='string'&&v.message.trim().length>0&&v.message.length<=1500&&typeof v.savedAt==='string'&&Number.isFinite(Date.parse(v.savedAt))
}
export function readMemorialEntries(owner:string,storage?:ReadStorage):MemorialEntry[]{
 try{const entries:unknown=JSON.parse((storage??localStorage).getItem(key(owner))??'[]');return Array.isArray(entries)?entries.filter(valid).slice(0,30):[]}catch{return []}
}
export function saveMemorialEntries(owner:string,entries:MemorialEntry[],storage?:WriteStorage):boolean{
 if(entries.length>30||!entries.every(valid))return false
 try{(storage??localStorage).setItem(key(owner),JSON.stringify(entries));return true}catch{return false}
}
