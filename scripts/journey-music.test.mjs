import test from 'node:test'
import assert from 'node:assert/strict'
import {createJourneyMusic} from '../src/features/living-world/journeyMusic.ts'
function setup(){const media={volume:1,loop:false,preload:'',currentTime:19,src:'',playCalls:0,paused:true,load(){},pause(){this.paused=true},async play(){this.playCalls++;this.paused=false},removeAttribute(){}};return {media,player:createJourneyMusic(media,'track.mp3')}}
test('music resumes rather than restarting, loops and pauses when closed',async()=>{const {media,player}=setup();await player.play();player.pause();await player.play();assert.equal(media.currentTime,19);assert.equal(media.loop,true);assert.equal(media.playCalls,2);player.close();assert.equal(media.paused,true)})
test('dialogue and memorial attenuate music without changing selected volume',()=>{const {media,player}=setup();player.volume(.8,true,false);assert.equal(media.volume,.2);player.volume(.8,false,true);assert.ok(Math.abs(media.volume-.28)<1e-9);player.volume(.8,false,false);assert.equal(media.volume,.8);player.volume(NaN,false,false);assert.equal(media.volume,.8)})
