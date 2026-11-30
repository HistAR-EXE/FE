import {useEffect,useRef,useState} from 'react'
import {advanceRaid,initialRaid,raidView,shelterRaid} from './forestRaid'
export function useForestRaid({active,ready,paused,onReturn}:{active:boolean;ready:boolean;paused:boolean;onReturn:()=>void}){
 const [state,setState]=useState(initialRaid),returned=useRef(false),callback=useRef(onReturn)
 useEffect(()=>{callback.current=onReturn},[onReturn])
 useEffect(()=>{setState(initialRaid());returned.current=false},[active])
 useEffect(()=>{
  if(!active||!ready||paused)return
  let last=performance.now()
  const reset=()=>{last=performance.now()}
  const timer=window.setInterval(()=>{const now=performance.now(),seconds=(now-last)/1000;last=now;if(!document.hidden)setState(s=>advanceRaid(s,seconds))},100)
  document.addEventListener('visibilitychange',reset)
  return()=>{clearInterval(timer);document.removeEventListener('visibilitychange',reset)}
 },[active,ready,paused])
 const view=raidView(state)
 useEffect(()=>{if(active&&view.phase==='RETURN'&&!returned.current){returned.current=true;callback.current()}},[active,view.phase])
 return {...view,paused:paused||!ready,shelter:()=>setState(shelterRaid),resume:()=>setState(s=>({...s,sheltered:false}))}
}
