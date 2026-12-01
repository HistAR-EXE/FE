import test from 'node:test'
import assert from 'node:assert/strict'
import {createStationNarrator,stationCues} from '../src/features/living-world/stationNarrator.ts'
const setup=()=>{const tracks=[],started=[],active=[];const n=createStationNarrator(Object.fromEntries(Array.from({length:8},(_,i)=>[i+1,`${i+1}.mp3`])),{onActive:v=>active.push(v),onStarted:id=>started.push(id)},url=>{const listeners={};const a={src:url,paused:true,currentTime:0,volume:1,preload:'',play(){this.paused=false;return Promise.resolve()},pause(){this.paused=true},removeAttribute(){},load(){},addEventListener(k,f){listeners[k]=f},removeEventListener(k){delete listeners[k]},end(){listeners.ended?.()},error(){listeners.error?.()}};tracks.push(a);return a});return {n,tracks,started,active}}
test('welcome, contextual station guidance and normal return are distinct; raid return never gets a cheerful welcome',()=>{
 const context={seen:[],arrival:false,raidReturn:false,nearGuardian:false,nearMachine:false,moved:false,machineOpen:false}
 assert.deepEqual(stationCues(context),[1])
 assert.deepEqual(stationCues({...context,seen:[1],nearGuardian:true,moved:true}),[2,3])
 assert.deepEqual(stationCues({...context,seen:[1],nearMachine:true,machineOpen:true}),[4,5])
 assert.deepEqual(stationCues({...context,seen:[1],arrival:true}),[8])
 assert.deepEqual(stationCues({...context,arrival:true,raidReturn:true}),[])
})
test('station narration is sequential, deduplicated, and releases all media on leaving',async()=>{
 const {n,tracks,started}=setup();n.say(1);n.say(2);n.say(2);n.say(3);await Promise.resolve()
 assert.equal(tracks.length,1);tracks[0].end();await Promise.resolve();assert.equal(tracks[1].src,'2.mp3')
 n.clear();tracks[1].end();assert.equal(tracks.length,2);assert.ok(tracks.every(a=>a.paused));assert.deepEqual(started,[1,2])
})
test('destination briefing interrupts generic guidance and completes only once; canceled briefing cannot start travel',()=>{
 const {n,tracks}=setup();let travels=0;n.say(1);n.brief(6,()=>travels++);assert.equal(tracks[0].paused,true)
 tracks[1].end();tracks[1].end();assert.equal(travels,1)
 n.brief(7,()=>travels++);n.clear();tracks[2].end();assert.equal(travels,1)
})
test('pause retains position, load error and explicit mute release a pending departure safely',()=>{
 const {n,tracks}=setup();let travels=0;n.say(1);tracks[0].currentTime=3;n.pause(true);n.pause(false);assert.equal(tracks[0].currentTime,3)
 n.brief(6,()=>travels++);tracks[1].error();assert.equal(travels,1)
 n.brief(7,()=>travels++);n.enable(false);assert.equal(travels,2);assert.ok(tracks.every(a=>a.paused));n.close()
})
test('muting a briefing queued behind an open panel cannot leave departure stuck',()=>{
 const {n}=setup();let travels=0;n.pause(true);n.brief(6,()=>travels++);n.enable(false);assert.equal(travels,1)
})
