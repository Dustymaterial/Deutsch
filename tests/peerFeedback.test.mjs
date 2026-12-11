import test from 'node:test'
import assert from 'node:assert/strict'
import {feedbackMessage,feedbackRecipients,feedbackSendInput} from '../src/peerFeedback.ts'
const owner='111111111111111111111111',peer='222222222222222222222222'
test('feedback drafts include only selected context and sentence, with explicit bounds and no journal export',()=>{
 const draft={context:'Introduce your brother.',answer:'Mein Bruder heißt Ben.',score:99,due:'private',email:'private@example.org'}
 const text=feedbackMessage(draft);assert.match(text,/Mein Bruder heißt Ben/)
 for(const secret of ['99','private@example.org','due','score'])assert.ok(!text.includes(secret))
 assert.equal(feedbackMessage({...draft,answer:''}),null)
 assert.equal(feedbackMessage({...draft,answer:'x'.repeat(201)}),null)
 assert.equal(feedbackMessage({...draft,context:'x'.repeat(901)}),null)
})
test('only connected peers and the current owner can enqueue explicitly edited private messages',()=>{
 const list=[{id:peer,username:'peer',status:'connected'},{id:owner,username:'self',status:'connected'},{id:'333333333333333333333333',username:'blocked',status:'blocked'},{id:'bad',username:'bad',status:'connected'},{id:'444444444444444444444444',username:'pending',status:'outgoing'}]
 const recipients=feedbackRecipients(list,owner);assert.deepEqual(recipients,[{id:peer,username:'peer'}])
 const input=feedbackSendInput(owner,recipients,peer,' My edited sentence ',()=>true)
 assert.deepEqual(input,{kind:'private',chatId:'opening:'+peer,recipientId:peer,text:'My edited sentence'})
 assert.throws(()=>feedbackSendInput(owner,recipients,peer,'text',()=>false),/account changed/)
 assert.throws(()=>feedbackSendInput(owner,recipients,owner,'text',()=>true),/connected/)
 assert.throws(()=>feedbackSendInput(owner,recipients,peer,'x'.repeat(2001),()=>true),/2000/)
 assert.deepEqual(feedbackRecipients(null,owner),[])
})
