import type {RaidPhase} from './forestRaid'
export type RaidMix={phase:RaidPhase;progress:number;enabled:boolean;volume:number;paused:boolean}
/** Layered user-supplied effects plus a synthesized aircraft approach. Never a historical recording claim. */
export function createForestRaidAudio(urls:{epic:string;war:string;cannon:string;impact:string},onBlocked:()=>void,make=(url:string)=>new Audio(url)){
 const tracks={epic:make(urls.epic),war:make(urls.war),cannon:make(urls.cannon),impact:make(urls.impact)}
 for(const [key,track] of Object.entries(tracks)){track.preload='none';track.loop=key==='epic'||key==='war';track.volume=0}
 let closed=false,hit=false,bucket=-1,ctx:AudioContext|undefined,plane:GainNode|undefined,osc:OscillatorNode|undefined,noise:AudioBufferSourceNode|undefined
 const play=(track:HTMLAudioElement)=>{if(track.paused)void track.play().catch(()=>{if(!closed)onBlocked()})}
 const aircraft=()=>{
  if(ctx||typeof AudioContext==='undefined')return
  try{
   ctx=new AudioContext();plane=ctx.createGain();plane.gain.value=0;plane.connect(ctx.destination)
   const filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=220;filter.connect(plane)
   const buffer=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),data=buffer.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
   noise=ctx.createBufferSource();noise.buffer=buffer;noise.loop=true;noise.connect(filter);noise.start()
   osc=ctx.createOscillator();osc.type='sawtooth';osc.frequency.value=67;const gain=ctx.createGain();gain.gain.value=.07;osc.connect(gain);gain.connect(filter);osc.start()
  }catch{/* Recorded effects and captions still work without Web Audio. */}
 }
 const update=(mix:RaidMix)=>{
  if(closed)return
  const volume=Math.max(0,Math.min(1,Number.isFinite(mix.volume)?mix.volume:0)),progress=Math.max(0,Math.min(1,mix.progress))
  if(!mix.enabled||mix.paused||!['SEARCH','IMPACT'].includes(mix.phase)){
   Object.values(tracks).forEach(t=>t.pause());if(ctx&&plane)plane.gain.setTargetAtTime(0,ctx.currentTime,.1);return
  }
  if(mix.phase==='IMPACT'){
   tracks.epic.pause();tracks.war.pause();tracks.cannon.pause();if(ctx&&plane)plane.gain.setTargetAtTime(0,ctx.currentTime,.1)
   if(!hit){hit=true;tracks.impact.volume=volume*.65;play(tracks.impact)}return
  }
  aircraft();if(ctx&&plane){void ctx.resume().catch(onBlocked);plane.gain.setTargetAtTime(volume*(.025+progress*.19),ctx.currentTime,.35);if(osc)osc.frequency.setTargetAtTime(67+progress*18,ctx.currentTime,.4)}
  tracks.epic.volume=volume*.34;tracks.war.volume=volume*(.07+progress*.57);play(tracks.epic);play(tracks.war)
  const current=Math.floor(progress*60/8)
  if(current!==bucket){bucket=current;tracks.cannon.currentTime=0;tracks.cannon.volume=volume*(.12+progress*.5);play(tracks.cannon)}
 }
 return {update,close(){closed=true;for(const track of Object.values(tracks)){track.pause();track.removeAttribute('src');track.load()}noise?.stop();osc?.stop();if(ctx)void ctx.close()}}
}
