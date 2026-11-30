import {useEffect,useRef,useState} from 'react'
import {createJourneyMusic} from './journeyMusic'
import musicUrl from './assets/valiant-awakening.mp3?url'

export function useJourneyMusic(quiet:boolean,memorial:boolean,multiplier=1){
 const player=useRef<ReturnType<typeof createJourneyMusic>|null>(null),intent=useRef(true),start=useRef<(()=>void)|null>(null)
 const [enabled,setEnabled]=useState(true),[error,setError]=useState('')
 const [volume,setVolume]=useState(()=>{try{const raw=localStorage.getItem('timelens-music-volume');const v=raw===null ? .3 : Number(raw);return Number.isFinite(v)&&v>=0&&v<=1?v:.3}catch{return .3}})
 useEffect(()=>{
  const media=new Audio(),p=createJourneyMusic(media,musicUrl);player.current=p;intent.current=true
  // Set a safe level before the first play attempt; the volume effect applies device preferences below.
  p.volume(.3,false,false)
  let active=true
  const failed=()=>{if(!active)return;intent.current=false;setEnabled(false);setError('Chưa phát được nhạc. Bạn có thể thử bật lại.')}
  const play=()=>{
   if(!active||!intent.current||document.hidden||!media.paused)return
   void p.play().then(()=>{if(!active||!intent.current)p.pause();else{setEnabled(true);setError('')}}).catch((reason:unknown)=>{
    if(!active||!intent.current)return
    if(reason instanceof DOMException&&reason.name==='NotAllowedError'){setError('Nhạc sẽ phát khi bạn chạm hoặc nhấn phím.');return}
    if(reason instanceof DOMException&&reason.name==='AbortError')return
    failed()
   })
  }
  start.current=play
  media.addEventListener('error',failed)
  const visible=()=>{if(document.hidden)p.pause();else play()}
  document.addEventListener('visibilitychange',visible)
  document.addEventListener('pointerdown',play,true)
  document.addEventListener('keydown',play,true)
  play()
  return()=>{active=false;intent.current=false;player.current=null;start.current=null;document.removeEventListener('visibilitychange',visible);document.removeEventListener('pointerdown',play,true);document.removeEventListener('keydown',play,true);media.removeEventListener('error',failed);p.close()}
 },[])
 useEffect(()=>{player.current?.volume(volume*multiplier,quiet,memorial);try{localStorage.setItem('timelens-music-volume',String(volume))}catch{/* Optional device preference. */}},[volume,quiet,memorial,multiplier])
 const toggle=()=>{
  const p=player.current;if(!p)return
  if(intent.current){intent.current=false;p.pause();setEnabled(false);setError('');return}
  intent.current=true;setEnabled(true);setError('');p.volume(volume*multiplier,quiet,memorial);start.current?.()
 }
 return {enabled,volume,setVolume,error,toggle}
}
