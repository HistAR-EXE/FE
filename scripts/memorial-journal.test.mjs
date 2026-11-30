import test from 'node:test'
import assert from 'node:assert/strict'
import {saveMemorialEntries,readMemorialEntries,makeMemorialEntry} from '../src/features/living-world/memorialJournal.ts'

test('private remembrance book persists, isolates owners, edits and deletes',()=>{
 const data=new Map(),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)}
 const entry=makeMemorialEntry('  Biết ơn và gìn giữ hòa bình.  ','2026-11-29T03:00:00.000Z','entry-1')
 assert.equal(entry.message,'Biết ơn và gìn giữ hòa bình.')
 assert.equal(saveMemorialEntries('guest',[entry],storage),true)
 assert.deepEqual(readMemorialEntries('guest',storage),[entry])
 assert.deepEqual(readMemorialEntries('account-a',storage),[])
 assert.equal(saveMemorialEntries('guest',[{...entry,message:'Học tập và giúp đỡ cộng đồng.'}],storage),true)
 assert.equal(readMemorialEntries('guest',storage)[0].message,'Học tập và giúp đỡ cộng đồng.')
 saveMemorialEntries('guest',[],storage)
 assert.deepEqual(readMemorialEntries('guest',storage),[])
})
test('book rejects blank/oversize data and reports unavailable storage without claiming success',()=>{
 assert.equal(makeMemorialEntry(' \n '),null)
 assert.equal(makeMemorialEntry('a'.repeat(1501)),null)
 assert.equal(saveMemorialEntries('guest',[],{setItem:()=>{throw new Error('quota')}}),false)
 assert.deepEqual(readMemorialEntries('guest',{getItem:()=>'{bad'}),[])
 assert.deepEqual(readMemorialEntries('guest',{getItem:()=>JSON.stringify([{id:'bad',message:17,savedAt:'invalid'}])}),[])
 assert.equal(saveMemorialEntries('guest',Array(31).fill({id:'x',message:'a',savedAt:'2026-11-29T00:00:00Z'}),{setItem:()=>{}}),false)
})
