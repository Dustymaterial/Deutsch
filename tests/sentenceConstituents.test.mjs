import test from 'node:test'
import assert from 'node:assert/strict'
import {sentenceFrameOptions,sentenceFrame,sentenceArrangement,isCheckedSentenceOrder,validSentenceFrame} from '../src/sentenceConstituents.ts'
test('eight authored contexts retain complete units and two checked finite-verb-second arrangements',()=>{
 const options=sentenceFrameOptions(),keys=new Set()
 assert.equal(options.length,8);assert.equal(new Set(options.map(o=>o.value)).size,8)
 for(const {value} of options){
  const frame=sentenceFrame(value);assert.equal(validSentenceFrame(frame),true)
  for(const order of frame.orders){
   const view=sentenceArrangement(value,order.id)
   assert.equal(view.parts[1].role,'finite-verb');assert.equal(view.fields.leftBracket.length,1);assert.equal(view.fields.rightBracket.length,0)
   assert.equal(view.fields.front[0].role,order.id==='subject-first'?'subject':'time')
   assert.equal(view.parts.map(p=>p.text).join(' ')+'.',view.de)
   assert.deepEqual([...view.fields.front,...view.fields.leftBracket,...view.fields.middle],view.parts)
   assert.equal(isCheckedSentenceOrder(value,order.parts),true);keys.add(view.key)
   assert.match(view.source,/^https:\/\/grammis.ids-mannheim.de\//)
  }
 }
 assert.equal(keys.size,16)
 const evening=sentenceArrangement('lesen-abend-v1','time-first')
 assert.equal(evening.parts[0].text,'Am Abend');assert.equal(evening.parts[1].text,'liest');assert.equal(evening.parts[2].text,'die Frau')
 assert.ok(evening.de.split(' ').indexOf('liest')>1,'second unit is not necessarily second word')
 assert.equal(sentenceArrangement('fahren-morgen-v1','time-first').parts.at(-1).text,'mit dem Bus')
 assert.equal(sentenceArrangement('essen-heute-v1','time-first').parts[2].text,'Jamal und ich')
 assert.match(sentenceFrame('treffen-heute-v1').context,/one person/);assert.match(sentenceFrame('nehmen-heute-v1').context,/group/)
})
test('unknown or changed arrangements are unavailable rather than guessed from word order',()=>{
 assert.equal(sentenceFrame('unknown'),null);assert.equal(sentenceArrangement('unknown','subject-first'),null)
 assert.equal(sentenceArrangement('lesen-abend-v1','object-first'),null)
 for(const ids of [['time','subject','verb','complement'],['time','verb','subject','subject'],['am','Abend','verb','subject','complement'],[]])assert.equal(isCheckedSentenceOrder('lesen-abend-v1',ids),false)
 const frame=sentenceFrame('lesen-abend-v1')
 const wrongVerb=structuredClone(frame);wrongVerb.parts.find(p=>p.role==='finite-verb').text='lesen';assert.equal(validSentenceFrame(wrongVerb),false)
 const missing=structuredClone(frame);missing.orders[0].parts.pop();assert.equal(validSentenceFrame(missing),false)
 const mismatched=structuredClone(frame);mismatched.orders[1].de='Am Abend die Frau liest ein Buch.';assert.equal(validSentenceFrame(mismatched),false)
 const duplicate=structuredClone(frame);duplicate.parts[0].id='verb';assert.equal(validSentenceFrame(duplicate),false)
})
test('consumer edits cannot mutate the checked corpus or another arrangement',()=>{
 const frame=sentenceFrame('lesen-abend-v1');frame.parts[0].text='changed';frame.orders[0].parts.reverse()
 const view=sentenceArrangement('lesen-abend-v1','time-first');view.parts[0].text='changed';view.fields.middle.pop()
 assert.equal(sentenceFrame('lesen-abend-v1').parts[0].text,'die Frau')
 assert.equal(sentenceArrangement('lesen-abend-v1','time-first').parts[0].text,'Am Abend')
 assert.equal(sentenceArrangement('lesen-abend-v1','time-first').fields.middle.length,2)
 const options=sentenceFrameOptions();options[0].label='changed';assert.equal(sentenceFrameOptions()[0].label,'Deutsch lernen')
})
