import test from 'node:test'
import assert from 'node:assert/strict'
import {articleScenarios,articleScenario,articleExplorationContrast} from '../src/articleExploration.ts'
import {explorationPractice} from '../src/articleExplorationPractice.ts'
import {articlePool} from '../src/articleCurriculum.ts'
import {articleRelationships} from '../src/articleRelationships.ts'
test('Dativ exploration retains exact authored forms and explicit verb-selected explanations',()=>{
 const scenarios=articleScenarios().filter(s=>s.grammaticalCase==='Dativ')
 assert.equal(scenarios.length,32)
 for(const s of scenarios){
  assert.equal(s.before+s.phrase+s.after,s.de);assert.equal(s.role,'dative object');assert.ok(s.roleHint)
  assert.equal(articleRelationships(s.nounId,'Dativ',s.family,s.variant,s.number),null)
  const next=explorationPractice(s.nounId,'Dativ',s.family,s.number)
  assert.ok(next);assert.deepEqual(next.help,['contrast']);assert.notEqual(next.task.sentence,articleScenario(s.nounId,'Dativ',s.family,0,s.number).de)
  assert.ok(articlePool([],false,'dative').some(t=>t.key===next.task.key))
 }
 assert.match(articleScenario('auto','Dativ','definite',0).roleHint,/Movement alone does not determine case/)
 assert.equal(articleScenario('kind','Dativ','definite',0,'plural').phrase,'den Kindern')
 assert.equal(articleScenario('buch','Dativ','definite',0,'plural').phrase,'den Büchern')
 assert.equal(articleScenario('frau','Dativ','definite',0,'plural').phrase,'den Frauen')
 assert.equal(articleScenario('auto','Dativ','definite',0,'plural').phrase,'den Autos')
 assert.equal(articleScenario('kind','Dativ','indefinite',0,'plural').phrase,'Kindern')
})
test('Dativ comparisons stay explicit and unsupported combinations never generate examples',()=>{
 const core=articleExplorationContrast('kind','definite','plural')
 assert.equal(core.dative,undefined)
 const advanced=articleExplorationContrast('kind','definite','plural',true)
 assert.equal(advanced.dativeTarget,'den Kindern');assert.match(advanced.explanation,/Nominativ and Akkusativ/);assert.match(advanced.explanation,/den Kindern/)
 assert.equal(articleScenario('glas','Dativ','definite'),null)
 assert.equal(articleScenario('hund','Dativ','definite',0,'plural'),null)
 assert.equal(articlePool([],false,'mixed').length,219)
})
