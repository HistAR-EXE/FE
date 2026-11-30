import {useEffect,useRef,useState} from 'react'
import {createJourneyMusic} from './journeyMusic'
import musicUrl from './assets/valiant-awakening.mp3?url'

export function useJourneyMusic(quiet:boolean,memorial:boolean){
 const player=useRef<ReturnType<typeof createJourneyMusic>|null>(null),intent=useRef(false)
 const [enabled,setEnabled]=useState(false),[error,setError]=useState('')
 const [volume,setVolume]=useState(()=>{try{const raw=localStorage.getItem('timelens-music-volume');const v=raw===null?.3:Number(raw);return Number.isFinite(v)&&v>=0&&v<=1?v:.3}catch{return .3}})
 useEffect(()=>{
  const media=new Audio(),p=createJourneyMusic(media,musicUrl);player.current=p
  const failed=()=>{intent.current=false;setEnabled(false);setError('Chưa phát được nhạc. Bạn có thể thử bật lại.')}
  media.addEventListener('error',failed)
  const visible=()=>{if(document.hidden)p.pause();else if(intent.current)void p.play().catch(failed)}
  document.addEventListener('visibilitychange',visible)
  return()=>{intent.current=false;player.current=null;document.removeEventListener('visibilitychange',visible);media.removeEventListener('error',failed);p.close()}
 },[])
 useEffect(()=>{player.current?.volume(volume,quiet,memorial);try{localStorage.setItem('timelens-music-volume',String(volume))}catch{/* Optional device preference. */}},[volume,quiet,memorial])
 const toggle=()=>{
  const p=player.current;if(!p)return
  if(intent.current){intent.current=false;p.pause();setEnabled(false);return}
  intent.current=true;setError('');p.volume(volume,quiet,memorial)
  void p.play().then(()=>{if(intent.current)setEnabled(true)}).catch(()=>{intent.current=false;setEnabled(false);setError('Hãy nhấn bật nhạc để thử lại.')})
 }
 return {enabled,volume,setVolume,error,toggle}
}
