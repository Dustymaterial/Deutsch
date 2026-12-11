import test from 'node:test'
import assert from 'node:assert/strict'
import {separableVerbs,separableFrameOptions,separableFrame,separableArrangement} from '../src/separableSentences.ts'
import {verbPersons} from '../src/verbReference.ts'
import {sentenceFrameOptions} from '../src/sentenceConstituents.ts'
test('four explicitly separable verbs have bounded six-person present forms and source references',()=>{
 const verbs=separableVerbs();assert.equal(verbs.length,4);assert.equal(new Set(verbs.map(v=>v.id)).size,4)
 for(const verb of verbs){assert.deepEqual(Object.keys(verb.present),verbPersons);assert.ok(verb.prefix);assert.ok(verb.sources.length);assert.ok(verb.sources.every(url=>url.startsWith('https://')));assert.ok(Object.values(verb.present).every(form=>!form.includes(' ')))}
 assert.equal(verbs.find(v=>v.id==='aufstehen').present['2sg'],'stehst')
 assert.equal(verbs.find(v=>v.id==='anrufen').present['2pl'],'ruft')
 assert.equal(sentenceFrameOptions().length,8,'the earlier sentence corpus remains separate')
})
test('twelve authored main clauses preserve whole units and both sides of the verb bracket',()=>{
 const keys=new Set()
 for(const option of separableFrameOptions()){
  const frame=separableFrame(option.value),verb=separableVerbs().find(v=>v.id===frame.verbId)
  assert.equal(frame.parts.find(p=>p.id==='verb').text,verb.present[frame.agreement]);assert.equal(frame.parts.find(p=>p.id==='prefix').text,verb.prefix)
  for(const order of frame.orders){
   const view=separableArrangement(frame.id,order.id),punctuation=order.id==='yes-no'?'?':'.'
   keys.add(view.key);assert.equal(view.parts.map(p=>p.text).join(' ')+punctuation,view.de)
   assert.equal(view.fields.leftBracket[0].role,'finite-verb');assert.equal(view.fields.rightBracket[0].role,'verb-prefix')
   assert.equal(view.fields.rightBracket[0].text,verb.prefix);assert.equal(view.parts.at(-1).id,'prefix')
   assert.equal(view.fields.front.length,order.id==='yes-no'?0:1)
   assert.deepEqual([...view.fields.front,...view.fields.leftBracket,...view.fields.middle,...view.fields.rightBracket],view.parts)
   assert.equal(new Set(view.parts.map(p=>p.id)).size,frame.parts.length)
  }
 }
 assert.equal(keys.size,12)
 assert.equal(separableArrangement('aufstehen-sieben-v1','time-first').parts[0].text,'Um sieben Uhr')
 assert.equal(separableArrangement('anrufen-mutter-v1','yes-no').fields.middle.at(-1).text,'deine Mutter')
})
test('unknown verbs/orders are unavailable and consumers cannot mutate the corpus',()=>{
 assert.equal(separableFrame('erfinden'),null);assert.equal(separableArrangement('unknown','subject-first'),null)
 assert.equal(separableArrangement('aufstehen-sieben-v1','subordinate'),null)
 const verbs=separableVerbs();verbs[0].prefix='changed';verbs[0].present['1pl']='changed'
 const view=separableArrangement('aufstehen-sieben-v1','subject-first');view.parts[0].text='changed';view.fields.rightBracket[0].text='changed'
 assert.equal(separableVerbs()[0].prefix,'auf');assert.equal(separableVerbs()[0].present['1pl'],'stehen')
 assert.equal(separableArrangement('aufstehen-sieben-v1','subject-first').fields.rightBracket[0].text,'auf')
})
