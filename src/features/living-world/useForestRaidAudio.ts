import {useEffect,useRef,useState} from 'react'
import {createForestRaidAudio,type RaidMix} from './forestRaidAudio'
import plane from './assets/forest-plane.mp3?url'
import epic from './assets/forest-epic.mp3?url'
import war from './assets/forest-war.mp3?url'
import cannon from './assets/forest-cannon.mp3?url'
import impact from './assets/forest-impact.mp3?url'
export function useForestRaidAudio(active:boolean,mix:RaidMix){
 const [blocked,setBlocked]=useState(false),manager=useRef<ReturnType<typeof createForestRaidAudio>|null>(null),latest=useRef(mix)
 useEffect(()=>{latest.current=mix;manager.current?.update(mix)},[mix.phase,mix.progress,mix.enabled,mix.volume,mix.paused])
 useEffect(()=>{
  if(!active)return
  const audio=createForestRaidAudio({epic,war,cannon,impact,plane},()=>setBlocked(true));manager.current=audio
  const update=()=>audio.update({...latest.current,paused:latest.current.paused||document.hidden})
  document.addEventListener('pointerdown',update);document.addEventListener('keydown',update);document.addEventListener('visibilitychange',update);update()
  return()=>{manager.current=null;document.removeEventListener('pointerdown',update);document.removeEventListener('keydown',update);document.removeEventListener('visibilitychange',update);audio.close()}
 },[active])
 return blocked
}
