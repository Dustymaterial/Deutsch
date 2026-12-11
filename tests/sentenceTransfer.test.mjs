import test from 'node:test'
import assert from 'node:assert/strict'
import {verbReference} from '../src/verbReference.ts'
import {separableVerbs} from '../src/separableSentences.ts'
import {sentenceTransferEntries,assessSentenceTransfer} from '../src/sentenceTransfer.ts'
import {sentenceTasks,gradeSentenceTask,encodeSentenceConstruction,sentenceTaskAnswer} from '../src/sentenceTasks.ts'
import {initialSentenceDraft,sentenceDraftResponse} from '../src/sentenceAnswerDraft.ts'
import {sentenceFrameOptions,sentenceFrame} from '../src/sentenceConstituents.ts'
import {grammarAvailability,stampGrammarAttempt} from '../src/grammarScheduling.mjs'
import {sentenceTaskIdentity} from '../src/sentenceTasks.ts'
test('eight additional authored contexts keep all five concepts and complete-unit answers distinct from exploration',()=>{
 const entries=sentenceTransferEntries();assert.equal(entries.length,16)
 assert.equal(new Set(entries.map(e=>e.task.family)).size,5)
 assert.equal(new Set(entries.map(e=>e.task.source)).size,8)
 const original=sentenceTasks().filter(t=>!t.transfer)
 assert.equal(original.length,140)
 for(const {task,answer} of entries){
  assert.ok(task.transfer);assert.ok(!original.some(t=>t.source===task.source||t.key===task.key))
  assert.ok(!sentenceFrameOptions().some(o=>sentenceFrame(o.value).orders.some(order=>order.de===task.source||order.de===answer.de)))
  assert.equal(task.units.length,new Set(task.units.map(u=>u.id)).size)
  const response=task.format==='production'?answer.de:encodeSentenceConstruction({order:answer.order,...(answer.form?{form:answer.form}:{})})
  assert.equal(gradeSentenceTask(task.key,response).status,'correct')
  assert.notEqual(gradeSentenceTask(task.key,sentenceDraftResponse(task,initialSentenceDraft(task))).status,'correct')
  if(task.family==='separable')assert.equal(answer.order.at(-1),'prefix')
  assert.equal(answer.order[answer.order[0]==='verb'?0:1],'verb')
  const words=answer.order.map(id=>id==='verb'&&answer.form?answer.form:task.units.find(unit=>unit.id===id).text).join(' ')
  assert.equal(words[0].toLocaleUpperCase('de-DE')+words.slice(1)+(answer.de.endsWith('?')?'?':'.'),answer.de)
 }
 entries[0].answer.order.reverse();entries[0].task.units[0].text='changed';assert.notEqual(sentenceTransferEntries()[0].task.units[0].text,'changed')
})
test('additional contexts preserve meaningful text, unknown variants and subject agreement',()=>{
 const entries=sentenceTransferEntries(),typed=entries.find(e=>e.task.format==='production'&&e.task.family==='subject-change')
 assert.equal(assessSentenceTransfer(typed.task.key,typed.answer.de.replace('nimmst','nehme'),null).status,'unreviewed')
 assert.equal(assessSentenceTransfer(typed.task.key,typed.task.source,null).status,'not-target')
 assert.equal(assessSentenceTransfer(typed.task.key,typed.answer.de.toLowerCase(),null).status,'unreviewed')
 assert.equal(assessSentenceTransfer(typed.task.key,'x'.repeat(201),null).status,'invalid')
 assert.equal(assessSentenceTransfer(typed.task.key,'.',null).status,'invalid')
 assert.equal(assessSentenceTransfer('unknown','anything',null),null)
 const construction=entries.find(e=>e.task.format==='construction'&&e.task.family==='subject-change')
 assert.equal(gradeSentenceTask(construction.task.key,encodeSentenceConstruction({order:construction.answer.order,form:'nehme'})).status,'not-target')
 const statement=entries.find(e=>e.task.format==='construction'&&e.task.family==='statement')
 assert.equal(gradeSentenceTask(statement.task.key,encodeSentenceConstruction({order:['time','verb','complement','subject']})).status,'unreviewed')
})
test('new-context review identities leave previous due dates and availability untouched',()=>{
 const old=sentenceTasks().find(t=>!t.transfer&&t.format==='production'),identity=sentenceTaskIdentity(old)
 const attempt=stampGrammarAttempt({version:1,attempts:[]},{id:'old',key:old.key,skill:identity.skill,format:identity.format,at:'2026-12-11T12:00:00Z',response:sentenceTaskAnswer(old.key).de,correct:true,assisted:false})
 const progress={version:1,attempts:[attempt]},before=JSON.stringify(progress)
 const pool=sentenceTasks().filter(t=>t.transfer&&t.format==='production').map(t=>({...t,...sentenceTaskIdentity(t)}))
 assert.equal(grammarAvailability(pool,progress,Date.parse(attempt.at)).unseen,8)
 assert.equal(JSON.stringify(progress),before)
 assert.equal(grammarAvailability([{...old,...identity}],progress,Date.parse(attempt.at)).unseen,0)
})

test('additional finite forms agree with the checked verb and separable references',()=>{
 const expected=[['statement-spanish-tuesday','lernen','1sg'],['yes-no-newspaper','lesen','3sg'],['w-train-friday','fahren','3sg'],['sentence-agreement:train-du','nehmen','2sg'],['separable-transform:shopping-saturday','einkaufen','1pl'],['w-sleeping-child','schlafen','3sg'],['separable-transform:call-father','anrufen','2sg'],['statement-soup-sunday','essen','1pl']]
 for(const [id,verbId,person] of expected){
  const {task,answer}=sentenceTransferEntries().find(e=>e.task.key===`sentence-transfer:v1:${id}`)
  const reference=verbReference.find(v=>v.id===verbId)??separableVerbs().find(v=>v.id===verbId)
  assert.equal(answer.form??task.units.find(u=>u.id==='verb').text,reference.present[person])
 }
})
