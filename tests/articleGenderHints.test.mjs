import test from 'node:test'
import assert from 'node:assert/strict'
import { articleGenderHint } from '../src/articleGenderHints.ts'
import { articleHints } from '../src/articleTeaching.ts'
import { genderTasks } from '../src/articleCurriculum.ts'
import { makeCard } from '../src/starterDeck.ts'

test('checked gender cues require the lexical word, saved article and complete supported sense', () => {
  for (const [word,article,meaning,suffix] of [['Wohnung','die','flat','-ung'],['Erinnerung','die','memory','-ung'],['Gesundheit','die','health','-heit'],['Schönheit','die','beauty','-heit'],['Geschwindigkeit','die','speed','-keit'],['Mädchen','das','girl','-chen']]) {
    const hint=articleGenderHint(word,article,meaning)
    assert.ok(hint);assert.ok(hint.text.includes(suffix));assert.match(hint.source,/^https:\/\/grammis.ids-mannheim.de\//);assert.match(hint.lexicalSource,/^https:\/\/www.duden.de\//)
    assert.equal(articleGenderHint(word,'der',meaning),null)
    assert.equal(articleGenderHint(word,article,'unrelated sense'),null)
    assert.equal(articleGenderHint(word,article,`${meaning}; unrelated sense`),null)
  }
  assert.ok(articleGenderHint('Ma\u0308dchen','das',' Girl '))
  for(const word of ['Sprung','Jung','Kuchen','Mädchenchor','Zeitung','Freiheit','Feder','Geheimnis'])assert.equal(articleGenderHint(word,'die','health'),null)
  assert.equal(articleGenderHint('Gesundheit','die',undefined),null)
})

test('pattern cues use the existing assisted gender step without changing task identity or data', () => {
  const card={...makeCard('hint-qa','Wohnung','apartment','Die Wohnung ist klein.','The apartment is small.','noun',[],{article:'die'}),id:'hint-qa',status:'active',category:'noun',prompt:'die Wohnung',article:'die',meaning:'apartment'}
  const before=structuredClone(card),task=genderTasks([card],false)[0],snapshot=structuredClone(task)
  const hints=articleHints(task)
  assert.deepEqual(hints.map(h=>h.id),['gender','reference','choices'])
  assert.match(hints[0].text,/-ung/);assert.ok(hints[0].source)
  assert.deepEqual(task,snapshot);assert.deepEqual(card,before)
  assert.equal(articleHints({...task,number:'plural'})[0].source,undefined)
  const returned=articleGenderHint('Wohnung','die','apartment');returned.text='changed'
  assert.match(articleGenderHint('Wohnung','die','apartment').text,/-ung/)
})
