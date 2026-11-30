import test from 'node:test'
import assert from 'node:assert/strict'
import {memorialInscription,wrapInscriptionLines} from '../src/features/living-world/memorialInscription.ts'

test('stone and enlarged reader share the eight user-supplied lines and distinguish the original-site reference',()=>{
 assert.equal(memorialInscription.author,'Đỗ Xuân Thu')
 assert.equal(memorialInscription.isExcerpt,true)
 assert.equal(new URL(memorialInscription.referenceUrl).hostname,'vietnamtourism.vn')
 assert.equal(memorialInscription.excerpt.split('\n').length,8)
 assert.equal(memorialInscription.workTitle,'Về Củ Chi')
})
test('stone text wraps within its measured width without losing words or verse breaks',()=>{
 const text='Một dòng chữ dài cần xuống hàng\nDòng tiếp theo'
 const lines=wrapInscriptionLines(text,13,s=>s.length)
 assert.ok(lines.every(line=>line.length<=13))
 assert.equal(lines.join(' '),text.replace('\n',' '))
 assert.ok(lines.includes('Dòng tiếp'))
})
