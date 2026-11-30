export type ForestVoice=1|2|3|4|5|6|7|8
/** A single voice channel. Only the station retry may queue behind the timeout announcement. */
export function createForestNarrator(urls:Record<ForestVoice,string>,onActive:(active:boolean)=>void,make=(url:string)=>new Audio(url)){
 let current:{id:ForestVoice;audio:HTMLAudioElement;end:()=>void}|null=null,queued:ForestVoice|null=null,paused=false,enabled=true,closed=false,volume=.6
 const release=()=>{if(!current)return;const {audio,end}=current;current=null;audio.removeEventListener('ended',end);audio.removeEventListener('error',end);audio.pause();audio.removeAttribute('src');audio.load();onActive(false)}
 const resume=()=>{const item=current;if(!item||closed||paused||!enabled)return;void item.audio.play().then(()=>{if(current!==item||closed||paused||!enabled)item.audio.pause();else onActive(true)}).catch(()=>{if(current===item)onActive(false)})}
 const say=(id:ForestVoice)=>{
  if(closed)return
  if(id===8&&current?.id===7){queued=8;return}
  if(current&&(id===current.id||(id!==8&&current.id>id)))return
  queued=null;release()
  const audio=make(urls[id]);audio.preload='none';audio.volume=volume
  const end=()=>{if(current?.audio!==audio)return;release();const next=queued;queued=null;if(next)say(next)}
  current={id,audio,end};audio.addEventListener('ended',end);audio.addEventListener('error',end);resume()
 }
 return {say,resume,clear(){queued=null;release()},leave(zone:string){if(zone==='S0'&&(current?.id===7||current?.id===8||queued===8))return;queued=null;release()},pause(value:boolean){paused=value;if(value){current?.audio.pause();onActive(false)}else resume()},enable(value:boolean){enabled=value;if(!value){current?.audio.pause();onActive(false)}else resume()},volume(value:number){if(Number.isFinite(value)){volume=Math.max(0,Math.min(1,value*2));if(current)current.audio.volume=volume}},close(){closed=true;queued=null;release()}}
}
