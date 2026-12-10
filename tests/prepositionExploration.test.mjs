import test from 'node:test'
import assert from 'node:assert/strict'
import {prepositionExplorationOptions,prepositionExample} from '../src/prepositionExploration.ts'
import {articlePool} from '../src/articleCurriculum.ts'
test('every authored preposition example reconstructs its exact phrase and retains the practice identity',()=>{
 assert.equal(prepositionExplorationOptions('fixed').length,13);assert.equal(prepositionExplorationOptions('spatial').length,9)
 for(const mode of ['fixed','spatial'])for(const option of prepositionExplorationOptions(mode))for(const meaning of mode==='fixed'?['location']:['location','destination']){
  const example=prepositionExample(mode,option.value,meaning)
  assert.ok(example);assert.equal(example.before+example.phrase+example.after,example.de)
  const task=articlePool([],false,mode==='fixed'?'prepositions':'spatial').find(t=>t.key===example.key)
  assert.equal(example.de,task.sentence);assert.equal(example.en,task.translation);assert.ok(example.reason)
 }
})
test('movement within a location and fixed Dativ destinations do not become Akkusativ by movement alone',()=>{
 const group=prepositionExplorationOptions('spatial').find(o=>o.label==='in · Park')
 const location=prepositionExample('spatial',group.value,'location'),destination=prepositionExample('spatial',group.value,'destination')
 assert.equal(location.grammaticalCase,'Dativ');assert.match(location.de,/laufen/);assert.match(location.reason,/movement within/)
 assert.equal(destination.grammaticalCase,'Akkusativ');assert.match(destination.de,/laufen/);assert.notEqual(location.context,destination.context)
 const zu=prepositionExplorationOptions('fixed').find(o=>o.label==='zu · Schule')
 assert.equal(prepositionExample('fixed',zu.value).grammaticalCase,'Dativ');assert.match(prepositionExample('fixed',zu.value).reason,/destination/)
})
test('unsupported contexts stay unavailable and returned views cannot mutate later examples or ordinary pools',()=>{
 assert.equal(prepositionExample('fixed','unknown'),null);assert.equal(prepositionExample('unknown','id'),null)
 const option=prepositionExplorationOptions('fixed')[0],view=prepositionExample('fixed',option.value)
 view.de='changed';option.label='changed'
 assert.notEqual(prepositionExample('fixed',option.value).de,'changed')
 assert.notEqual(prepositionExplorationOptions('fixed')[0].label,'changed')
 assert.equal(articlePool([],false,'mixed').length,219)
})
