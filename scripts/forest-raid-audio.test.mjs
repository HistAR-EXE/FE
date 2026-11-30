import test from 'node:test'
import assert from 'node:assert/strict'
import {createForestRaidAudio} from '../src/features/living-world/forestRaidAudio.ts'
test('recorded layers approach gradually, stop on mute, impact once, and release sources',()=>{
 const tracks=[];const make=url=>{const t={src:url,volume:0,paused:true,plays:0,preload:'',loop:false,currentTime:0,play(){this.paused=false;this.plays++;return Promise.resolve()},pause(){this.paused=true},load(){},removeAttribute(){this.src=''}};tracks.push(t);return t}
 const audio=createForestRaidAudio({epic:'epic',war:'war',cannon:'cannon',impact:'impact',plane:'plane'},()=>{},make)
 const mix={phase:'CALM',progress:0,enabled:true,volume:.5,paused:false};audio.update(mix);assert.ok(tracks.every(t=>t.plays===0))
 audio.update({...mix,phase:'SEARCH'});assert.equal(tracks[4]?.loop,true);assert.equal(tracks[4]?.plays,1);const planeFar=tracks[4].volume;const far=tracks[1].volume;assert.equal(tracks[1].plays,1)
 audio.update({...mix,phase:'SEARCH',progress:.9});assert.ok(tracks[1].volume>far);assert.ok(tracks[4].volume>planeFar);assert.equal(tracks[4].plays,1);assert.equal(tracks[1].plays,1)
 audio.update({...mix,phase:'SEARCH',enabled:false});assert.ok(tracks.every(t=>t.paused))
 audio.update({...mix,phase:'IMPACT'});audio.update({...mix,phase:'IMPACT'});assert.equal(tracks[3].plays,1);assert.ok(tracks.filter((_,i)=>i!==3).every(t=>t.paused))
 audio.close();assert.ok(tracks.every(t=>t.paused&&t.src===''))
})
