import { test } from 'node:test'
import assert from 'node:assert/strict'
import { journeyCue, roomName } from '../src/features/living-world/worldJourneyGuide.ts'
import { routesFrom } from '../src/features/living-world/worldContinuity.ts'

test('Q1 starts with a clue then leads to the hatch', () => {
  assert.equal(journeyCue('S1', [], []).target, 'Q1_TRAIL')
  assert.equal(journeyCue('S1', ['Q1_LEAVES_OBSERVED'], []).target, 'Q1_HATCH')
})

test('Q2 leads to the in-scene puzzle only after all observations', () => {
  const facts = ['AIR_OPENING_INSPECTED', 'AIR_PASSAGE_INSPECTED']
  assert.equal(journeyCue('L1-B', facts, []).target, 'AIR_INTERIOR')
  assert.deepEqual(journeyCue('L1-B', [...facts, 'AIR_INTERIOR_INSPECTED'], []), { text: 'Mở mô hình ở góc dưới bên trái rồi nối ba điểm.' })
})

test('Q3 guides the player to level two through actual doors', () => {
  const facts = ['AIR_MEANING_CONFIRMED', 'STRUCT_LAYER_1', 'STRUCT_LINK_12']
  for (const [from, to] of [['L1-D', 'L1-B'], ['L1-B', 'L1-C'], ['L1-C', 'L2-A']]) {
    const cue = journeyCue(from, facts, [])
    const route = routesFrom(from).find(route => route.target === cue.target)
    assert.equal(route.to, to)
    assert.notEqual(route.type, 'KNOWLEDGE_LINK')
    assert.equal(cue.label, roomName(to))
  }
  const complete = [...facts, 'STRUCT_LAYER_2', 'STRUCT_LINK_23', 'STRUCT_LAYER_3']
  assert.equal(journeyCue('L3-A', complete, []).action, 'Nối ba tầng')
  assert.equal(journeyCue('L3-A', [...complete, 'STRUCT_MEANING_CONFIRMED'], []), null)
})
