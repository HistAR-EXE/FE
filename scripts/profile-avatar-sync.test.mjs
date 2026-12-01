import test from 'node:test'
import assert from 'node:assert/strict'
import {profileIdentityPatch} from '../src/features/profile/profileIdentity.ts'
test('fresh profile avatar replaces stale auth avatar, including removal',()=>{const user={id:'a',displayName:'An',avatarUrl:'/old.jpg'};assert.deepEqual(profileIdentityPatch(user,{...user,avatarUrl:'/fresh.jpg'}),{displayName:'An',avatarUrl:'/fresh.jpg'});assert.deepEqual(profileIdentityPatch(user,{...user,avatarUrl:null}),{displayName:'An',avatarUrl:null})})
test('unrelated owners and unchanged identity never issue a patch',()=>{const user={id:'a',displayName:'An',avatarUrl:'/a.jpg'};assert.equal(profileIdentityPatch(user,{...user,id:'b'}),null);assert.equal(profileIdentityPatch(user,user),null);assert.equal(profileIdentityPatch(null,user),null)})
