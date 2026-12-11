import test from 'node:test'
import assert from 'node:assert/strict'
import {sentenceDraft,moveSentenceUnit} from '../src/sentenceUnitMoves.ts'
import {sentenceFrameOptions,sentenceFrame} from '../src/sentenceConstituents.ts'
test('moving whole units preserves each phrase, agreement and the original input',()=>{
 for(const {value} of sentenceFrameOptions()){
  const frame=sentenceFrame(value),initial=frame.orders[0].parts,snapshot=[...initial]
  let moved=[...initial]
  while(moved.indexOf('time')>0)moved=moveSentenceUnit(value,moved,'time',-1)
  const draft=sentenceDraft(value,moved)
  assert.deepEqual(initial,snapshot);assert.equal(draft.parts[0].id,'time')
  assert.deepEqual(new Set(draft.parts.map(p=>p.id)),new Set(initial))
  assert.equal(draft.parts.find(p=>p.id==='verb').text,frame.parts.find(p=>p.id==='verb').text)
  assert.equal(draft.parts.find(p=>p.id==='time').text,frame.parts.find(p=>p.id==='time').text)
 }
 const order=['time','verb','subject','complement']
 assert.equal(sentenceDraft('lesen-abend-v1',order).de,'Am Abend liest die Frau ein Buch.')
 assert.equal(sentenceDraft('fahren-morgen-v1',order).parts.at(-1).text,'mit dem Bus')
})
test('missing, duplicate, invented or split units cannot enter a draft; boundary moves are unavailable',()=>{
 for(const order of [[],['time','verb','subject'],['time','verb','subject','subject'],['am','Abend','verb','subject','complement']])assert.equal(sentenceDraft('lesen-abend-v1',order),null)
 assert.equal(sentenceDraft('unknown',['subject']),null)
 const order=['subject','verb','time','complement']
 assert.equal(moveSentenceUnit('lesen-abend-v1',order,'subject',-1),null)
 assert.equal(moveSentenceUnit('lesen-abend-v1',order,'complement',1),null)
 assert.equal(moveSentenceUnit('lesen-abend-v1',order,'unknown',1),null)
 assert.equal(moveSentenceUnit('lesen-abend-v1',order,'subject',2),null)
 // A draft may be ungrammatical: comparison is explicit and this helper never grades it.
 assert.equal(sentenceDraft('lesen-abend-v1',['verb','subject','time','complement']).de,'Liest die Frau am Abend ein Buch.')
})
