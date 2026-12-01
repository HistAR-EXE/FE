import type {MemorialCheckpoint} from './memorialExperience'

export const offeringChoices = ['FLOWERS','FRUIT','INCENSE'] as const
export type OfferingChoice = typeof offeringChoices[number]
export type MemorialRitual = {choice:OfferingChoice;token:number;paused?:boolean;clockRevision?:number}
export type RitualClock={elapsed:number;last:number;revision:number}
export function stepRitualClock(previous:RitualClock|undefined,time:number,paused:boolean,revision:number):RitualClock {
 const delta=previous&&previous.revision===revision&&!paused?Math.max(0,Math.min(1,time-previous.last)):0
 return {elapsed:(previous?.elapsed??0)+delta,last:time,revision}
}
export type RitualStage = 'TAKE'|'LIGHT'|'ARRANGE'|'PRESENT'|'BOW'|'PLACE'|'DONE'
const smooth = (x:number) => {const k=Math.max(0,Math.min(1,x));return k*k*(3-2*k)}

/** Fixed order and bounded duration; motion reduction compresses, never skips, the ritual. */
export function ritualSample(choice:OfferingChoice,elapsed:number,reduced=false) {
 const t=Math.max(0,elapsed)/(reduced?.4:1)
 const stage:RitualStage=t<2?'TAKE':t<3.5?(choice==='INCENSE'?'LIGHT':'ARRANGE'):t<5?'PRESENT':t<7?'BOW':t<10?'PLACE':'DONE'
 const bow=t>=5&&t<7?Math.sin((t-5)/2*Math.PI)*.62:0
 return {stage,lit:choice==='INCENSE'&&t>=2.8,bow,place:smooth((t-7)/2.4),take:smooth(t/2),done:t>=10}
}
export type RitualSample = ReturnType<typeof ritualSample>
export function memorialOfferings(checkpoint:unknown):OfferingChoice[] {
 if(!checkpoint||typeof checkpoint!=='object')return []
 const value=checkpoint as Record<string,unknown>
 const items=Array.isArray(value.offerings)?value.offerings:[]
 const legacy=['OFFERED','REFLECTING'].includes(String(value.phase))?[value.choice]:[]
 return offeringChoices.filter(choice=>items.includes(choice)||legacy.includes(choice))
}
export function mergeMemorialOfferings(previous:MemorialCheckpoint|null,next:MemorialCheckpoint):MemorialCheckpoint {
 return {...next,offerings:offeringChoices.filter(choice=>[...memorialOfferings(previous),...memorialOfferings(next)].includes(choice))}
}
