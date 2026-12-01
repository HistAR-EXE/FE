import {useEffect,useRef,useState} from 'react'
import {createStationNarrator,stationCues,type StationVoice} from './stationNarrator'
import {stationVoiceUrls} from './stationNarrationData'
import type {Point,Zone} from './worldModel'

export function useStationNarration(input:{owner:string;zone:Zone;position:Point;talk:string|null;ready:boolean;paused:boolean;enabled:boolean;volume:number;raidReturn:boolean;onActive:(v:boolean)=>void}){
 const {owner,zone,position,talk,ready,paused,enabled,volume,raidReturn,onActive}=input
 const controller=useRef<ReturnType<typeof createStationNarrator>|null>(null),seen=useRef(new Set<number>()),previous=useRef(zone),arrival=useRef(false),anchor=useRef<Point>(position),held=useRef(paused),generation=useRef(0)
 const [current,setCurrent]=useState<StationVoice|null>(null),[briefing,setBriefing]=useState<Zone|null>(null)
 const previousTalk=useRef(talk)
 useEffect(()=>{
  const key='timelens-station-narration:v1:'+owner
  try{const value=JSON.parse(sessionStorage.getItem(key)||'[]');seen.current=new Set(Array.isArray(value)?value.filter((n:unknown)=>Number.isInteger(n)&&Number(n)>=1&&Number(n)<=8):[])}catch{seen.current=new Set()}
  previous.current=zone;previousTalk.current=talk;arrival.current=false;anchor.current=position;generation.current++;setBriefing(null)
  const voice=createStationNarrator(stationVoiceUrls,{onActive,onCurrent:setCurrent,onStarted:id=>{seen.current.add(id);try{sessionStorage.setItem(key,JSON.stringify([...seen.current]))}catch{/* Device narration preference only. */}}})
  controller.current=voice
  const unlock=()=>{if(!document.hidden&&!held.current)voice.resume()}
  document.addEventListener('pointerdown',unlock);document.addEventListener('keydown',unlock)
  return()=>{generation.current++;controller.current=null;voice.close();document.removeEventListener('pointerdown',unlock);document.removeEventListener('keydown',unlock)}
 },[owner,onActive])
 // Movement, 2D controls and safe-position recovery can dismiss the console
 // without closeTalk. Cancel before enable(false) can release a pending trip.
 useEffect(()=>{
  const dismissed=previousTalk.current==='MACHINE'&&talk!=='MACHINE'
  previousTalk.current=talk
  if(dismissed&&briefing){generation.current++;controller.current?.clear();setBriefing(null)}
 },[talk,briefing])
 useEffect(()=>{held.current=paused;controller.current?.volume(volume);controller.current?.pause(paused||document.hidden);controller.current?.enable(enabled)},[volume,paused,enabled,owner])
 useEffect(()=>{
  if(previous.current===zone)return
  previous.current=zone;generation.current++;arrival.current=zone==='S0';anchor.current=position
  controller.current?.clear();setBriefing(null)
 },[zone,owner])
 useEffect(()=>{
  if(zone!=='S0'||!ready||paused||!enabled||briefing)return
  const cues=stationCues({seen:[...seen.current],arrival:arrival.current,raidReturn,nearGuardian:Math.hypot(position[0]+2,position[1]+1)<2,nearMachine:Math.hypot(position[0],position[1]+1)<2,moved:Math.hypot(position[0]-anchor.current[0],position[1]-anchor.current[1])>.8,machineOpen:talk==='MACHINE'})
  for(const id of cues)controller.current?.say(id)
  if(cues.includes(1)||cues.includes(8)||raidReturn)arrival.current=false
 },[zone,position,talk,ready,paused,enabled,owner,raidReturn,briefing])
 const cancelBriefing=()=>{generation.current++;controller.current?.clear();setBriefing(null)}
 const prepareDestination=(destination:Zone,depart:()=>void)=>{
  const id=destination==='S1'?6:destination==='S5'?7:null
  generation.current++;const token=generation.current
  if(!id||!enabled||!controller.current){controller.current?.clear();setBriefing(null);depart();return}
  setBriefing(destination)
  controller.current.brief(id,()=>{if(generation.current!==token)return;generation.current++;setBriefing(null);depart()})
 }
 return {current,briefing,prepareDestination,cancelBriefing,skip:()=>controller.current?.skip(),replay:()=>{if(current)controller.current?.clear();controller.current?.say(current??1)}}
}
