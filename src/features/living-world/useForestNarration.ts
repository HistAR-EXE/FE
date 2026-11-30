import {useEffect,useRef} from 'react'
import {createForestNarrator,type ForestVoice} from './forestNarrator'
import v1 from './assets/forest-voice/1.mp3?url'
import v2 from './assets/forest-voice/2.mp3?url'
import v3 from './assets/forest-voice/3.mp3?url'
import v4 from './assets/forest-voice/4.mp3?url'
import v5 from './assets/forest-voice/5.mp3?url'
import v6 from './assets/forest-voice/6.mp3?url'
import v7 from './assets/forest-voice/7.mp3?url'
import v8 from './assets/forest-voice/8.mp3?url'
const urls={1:v1,2:v2,3:v3,4:v4,5:v5,6:v6,7:v7,8:v8}
export function useForestNarration({owner,zone,cue,ready,paused,enabled,volume,onActive}:{owner:string;zone:string;cue:string;ready:boolean;paused:boolean;enabled:boolean;volume:number;onActive:(active:boolean)=>void}){
 const controller=useRef<ReturnType<typeof createForestNarrator>|null>(null),seen=useRef(new Set<string>()),previousZone=useRef(zone),held=useRef(paused)
 useEffect(()=>{
  const voice=createForestNarrator(urls,onActive);controller.current=voice;seen.current.clear()
  const visibility=()=>voice.pause(document.hidden||held.current)
  const unlock=()=>{if(!document.hidden)voice.resume()}
  document.addEventListener('visibilitychange',visibility);document.addEventListener('pointerdown',unlock);document.addEventListener('keydown',unlock)
  return()=>{controller.current=null;voice.close();document.removeEventListener('visibilitychange',visibility);document.removeEventListener('pointerdown',unlock);document.removeEventListener('keydown',unlock)}
 },[owner,onActive])
 useEffect(()=>{held.current=paused;controller.current?.enable(enabled);controller.current?.volume(volume);controller.current?.pause(paused||document.hidden)},[enabled,volume,paused,owner])
 useEffect(()=>{if(previousZone.current===zone)return;previousZone.current=zone;if(zone==='S1'){seen.current.clear();controller.current?.clear()}else controller.current?.leave(zone)},[zone])
 useEffect(()=>{
  if(zone!=='S1'||!ready||paused||seen.current.has(cue))return
  const id=({calm:1,warning:2,thirty:3,ten:4,impact:7} as Record<string,ForestVoice>)[cue]
  if(cue==='sheltered'){controller.current?.clear();return}
  if(id){seen.current.add(cue);controller.current?.say(id)}
 },[zone,cue,ready,paused,owner])
 return {say:(id:ForestVoice)=>controller.current?.say(id)}
}
