import test from 'node:test'
import assert from 'node:assert/strict'
import { articleOverview, articleResultGroup } from '../src/articleOverview.ts'
import { formTasks, makeArticleSession } from '../src/articleCurriculum.ts'
const now = Date.parse('2026-12-10T12:00:00Z')
const task = formTasks[0]
const other = formTasks.find(item => item.family !== task.family)
const event = (id, extra = {}) => ({ id, key:task.key, nounId:task.nounId, skill:task.skill, at:new Date(now - (10-Number(id))*60000).toISOString(), correct:false, assisted:false, response:'wrong', nextDueAt:new Date(now + 600000).toISOString(), ...extra })

test('availability separates unseen, due and future reviews at the exact deadline without writes', () => {
  const progress = { version:1, attempts:[event('1')] }
  const before = JSON.stringify(progress)
  const overview = articleOverview([task, other, task], progress, now)
  assert.equal(overview.total,2); assert.equal(overview.unseen,1); assert.equal(overview.due,0); assert.equal(overview.nextDue,now+600000)
  const atDue = articleOverview([task,other],progress,now+600000)
  assert.equal(atDue.due,1); assert.equal(atDue.nextDue,null)
  assert.equal(JSON.stringify(progress),before)
})
test('results keep helped correct, unaided correct and all misses distinct; repairs and unavailable keys stay out', () => {
  const progress = { version:1, attempts:[event('1',{correct:true}),event('2',{correct:true,assisted:true}),event('3',{assisted:true}),event('4'),event('5',{kind:'repair',correct:true}),event('6',{key:'archived'})] }
  const group = articleOverview([task,other],progress,now).groups.find(group=>group.id===articleResultGroup(task))
  assert.deepEqual([group.unaided,group.helped,group.missed],[1,1,2])
  assert.equal(group.recentCount,4)
  assert.equal(articleOverview([],progress,now).groups.length,0)
})
test('focus suggestions require repeated misses among the last five answers and a latest miss', () => {
  const result = attempts => articleOverview([task],{version:1,attempts},now).groups[0]
  assert.equal(result([event('1'),event('2')]).suggested,false)
  assert.equal(result([event('1'),event('2'),event('3',{correct:true,assisted:true})]).suggested,false)
  assert.equal(result([event('1'),event('2',{correct:true,assisted:true}),event('3')]).suggested,true)
  assert.equal(result([event('1'),event('2'),...[3,4,5,6,7].map(id=>event(String(id),{correct:true}))]).suggested,false)
  assert.equal(result([event('3'),event('1'),event('2',{correct:true})]).suggested,true)
})
test('families are separate and focused practice retains ordinary due scheduling and eight-question bound', () => {
  const progress = { version:1, attempts:[event('1'),event('2'),event('3',{correct:true})] }
  const overview = articleOverview([task,other],progress,now)
  assert.equal(overview.groups.length,2)
  assert.equal(overview.groups.find(group=>group.id===articleResultGroup(other)).missed,0)
  const focused = formTasks.filter(item=>articleResultGroup(item)===articleResultGroup(task))
  assert.ok(!makeArticleSession(focused,progress,now).some(item=>item.key===task.key))
  assert.ok(makeArticleSession([task],progress,now,true).some(item=>item.key===task.key))
  assert.equal(makeArticleSession(focused,progress,now,true).length,8)
})
