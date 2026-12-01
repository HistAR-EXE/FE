import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile,readdir} from 'node:fs/promises'
import {createHash} from 'node:crypto'

test('eight owner-supplied station recordings are bundled byte-for-byte with normalized filenames',async()=>{
 const base=new URL('../src/features/living-world/assets/station-voice/',import.meta.url)
 const manifest=JSON.parse(await readFile(new URL('recordings.json',base),'utf8'))
 assert.equal(manifest.length,8)
 assert.deepEqual(manifest.map(x=>x.id),[1,2,3,4,5,6,7,8])
 const imports=await readFile(new URL('../src/features/living-world/stationNarrationData.ts',import.meta.url),'utf8')
 for(const entry of manifest){
  assert.ok(!entry.file.includes('.mp3.mp3'))
  const data=await readFile(new URL(entry.file,base))
  assert.equal(createHash('sha256').update(data).digest('hex'),entry.sha256)
  assert.ok(imports.includes(entry.file+'?url'))
 }
 assert.equal((await readdir(base)).filter(x=>x.endsWith('.mp3')).length,8)
})
