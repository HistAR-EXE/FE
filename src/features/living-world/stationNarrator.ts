export type StationVoice=1|2|3|4|5|6|7|8
export function stationCues(c:{seen:number[];arrival:boolean;raidReturn:boolean;nearGuardian:boolean;nearMachine:boolean;moved:boolean;machineOpen:boolean}):StationVoice[]{
 if(c.raidReturn)return []
 const cues:StationVoice[]=[]
 if(!c.seen.includes(1))cues.push(1)
 else if(c.arrival)cues.push(8)
 for(const [id,trigger] of [[2,c.nearGuardian],[3,c.moved],[4,c.nearMachine],[5,c.machineOpen]] as const)if(trigger&&!c.seen.includes(id))cues.push(id)
 return cues
}

/** One sequential station channel; destination briefings explicitly supersede generic onboarding. */
export function createStationNarrator(urls:Record<StationVoice,string>,events:{onActive:(v:boolean)=>void;onStarted?:(id:StationVoice)=>void;onCurrent?:(id:StationVoice|null)=>void},make=(url:string)=>new Audio(url)){
 type Item={id:StationVoice;done?:()=>void}
 let current:(Item&{audio:HTMLAudioElement;end:()=>void})|null=null,queue:Item[]=[],paused=false,enabled=true,closed=false,volume=.6
 const release=()=>{const item=current;if(!item)return;current=null;item.audio.removeEventListener('ended',item.end);item.audio.removeEventListener('error',item.end);item.audio.pause();item.audio.removeAttribute('src');item.audio.load();events.onActive(false);events.onCurrent?.(null)}
 const resume=()=>{const item=current;if(!item||paused||!enabled||closed)return;void item.audio.play().then(()=>{if(current!==item||paused||!enabled||closed){item.audio.pause();return}events.onActive(true);events.onStarted?.(item.id)}).catch((error:unknown)=>{if(current!==item)return;events.onActive(false);if(!(error instanceof DOMException&&['NotAllowedError','AbortError'].includes(error.name)))item.end()})}
 const pump=()=>{
  if(current||!queue.length||closed||paused||!enabled)return
  const item=queue.shift()!,audio=make(urls[item.id]);audio.preload='none';audio.volume=volume
  const end=()=>{if(current?.audio!==audio)return;release();item.done?.();pump()}
  current={...item,audio,end};audio.addEventListener('ended',end);audio.addEventListener('error',end);events.onCurrent?.(item.id);resume()
 }
 const clear=()=>{queue=[];release()}
 return {
  say(id:StationVoice){if(closed||!enabled||current?.id===id||queue.some(item=>item.id===id))return;queue.push({id});pump()},
  brief(id:6|7,done:()=>void){clear();if(closed)return;if(!enabled){done();return}queue=[{id,done}];pump()},
  skip(){const done=current?.done??queue.find(item=>item.done)?.done;release();queue=[];done?.()},
  clear,resume,
  pause(value:boolean){paused=value;if(value){current?.audio.pause();events.onActive(false)}else{resume();pump()}},
  enable(value:boolean){enabled=value;if(!value){const done=current?.done??queue.find(item=>item.done)?.done;clear();done?.()}else pump()},
  volume(value:number){if(Number.isFinite(value)){volume=Math.max(0,Math.min(1,value*2));if(current)current.audio.volume=volume}},
  close(){closed=true;clear()},
 }
}
