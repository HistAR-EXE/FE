import type {RaidPhase} from './forestRaid'
export type RaidMix={phase:RaidPhase;progress:number;enabled:boolean;volume:number;paused:boolean}
/** Layered user-supplied war and recorded aircraft approach. Never a historical recording claim. */
export function createForestRaidAudio(urls:{epic:string;war:string;cannon:string;impact:string;plane:string},onBlocked:()=>void,make=(url:string)=>new Audio(url)){
 const tracks={epic:make(urls.epic),war:make(urls.war),cannon:make(urls.cannon),impact:make(urls.impact),plane:make(urls.plane)}
 for(const [key,track] of Object.entries(tracks)){track.preload='none';track.loop=key==='epic'||key==='war'||key==='plane';track.volume=0}
 let closed=false,hit=false,bucket=-1
 const play=(track:HTMLAudioElement)=>{if(track.paused)void track.play().catch(()=>{if(!closed)onBlocked()})}
 const update=(mix:RaidMix)=>{
  if(closed)return
  const volume=Math.max(0,Math.min(1,Number.isFinite(mix.volume)?mix.volume:0)),progress=Math.max(0,Math.min(1,mix.progress))
  if(!mix.enabled||mix.paused||!['SEARCH','IMPACT'].includes(mix.phase)){
   Object.values(tracks).forEach(t=>t.pause());return
  }
  if(mix.phase==='IMPACT'){
   tracks.epic.pause();tracks.war.pause();tracks.cannon.pause();tracks.plane.pause()
   if(!hit){hit=true;tracks.impact.volume=volume*.65;play(tracks.impact)}return
  }
  tracks.plane.volume=volume*(.04+progress*.6);play(tracks.plane)
  tracks.epic.volume=volume*.34;tracks.war.volume=volume*(.07+progress*.57);play(tracks.epic);play(tracks.war)
  const current=Math.floor(progress*60/8)
  if(current!==bucket){bucket=current;tracks.cannon.currentTime=0;tracks.cannon.volume=volume*(.12+progress*.5);play(tracks.cannon)}
 }
 return {update,close(){closed=true;for(const track of Object.values(tracks)){track.pause();track.removeAttribute('src');track.load()}}}
}
