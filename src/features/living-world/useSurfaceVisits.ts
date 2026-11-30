import {useEffect,useRef,useState} from 'react'
import {readSurfaceVisits,saveSurfaceVisits,surfaceDestinations} from './surfaceJourney'
import type {Zone} from './worldModel'
export function useSurfaceVisits(owner:string,zone:Zone,ready:boolean){
 const [snapshot,setSnapshot]=useState(()=>({owner,zones:readSurfaceVisits(owner)})),state=useRef(snapshot)
 useEffect(()=>{
  if(state.current.owner!==owner)state.current={owner,zones:readSurfaceVisits(owner)}
  if(ready&&surfaceDestinations.some(s=>s.zone===zone)&&!state.current.zones.includes(zone)){state.current={owner,zones:[...state.current.zones,zone]};saveSurfaceVisits(owner,state.current.zones)}
  setSnapshot(state.current)
 },[owner,zone,ready])
 return snapshot.owner===owner?snapshot.zones:[]
}
