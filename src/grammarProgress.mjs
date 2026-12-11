export const GRAMMAR_STORAGE_KEY='deutsch-grammar-practice-v1'
export const MAX_GRAMMAR_ATTEMPTS=10000
export const emptyGrammarProgress=()=>({version:1,attempts:[]})
const formats={'subject-agreement':'recognition','subject-reference':'recognition','verb-conjugation':'production','sentence-order':'construction','sentence-agreement':'construction','sentence-brackets':'construction','sentence-production':'production','context-intent':'recognition','context-phrase':'completion','context-verb-form':'completion'}
const fields=['id','key','skill','format','at','correct','assisted','response','help','checks','nextDueAt','kind','sourceAttemptId']
const required=['id','key','skill','format','at','correct','assisted','response']
const object=value=>value!==null&&typeof value==='object'&&!Array.isArray(value)
const text=(value,max)=>typeof value==='string'&&value.trim().length>0&&value.length<=max
const timestamp=value=>typeof value==='string'&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z$/.test(value)&&Number.isFinite(Date.parse(value))&&new Date(value).toISOString()===(value.length===20?value.slice(0,-1)+'.000Z':value)
export function isGrammarAttempt(value){
 if(!object(value)||!required.every(key=>Object.hasOwn(value,key))||!Object.keys(value).every(key=>fields.includes(key)))return false
 if(!text(value.id,80)||!/^[a-zA-Z0-9-]+$/.test(value.id)||!text(value.key,2000)||!Object.hasOwn(formats,value.skill)||formats[value.skill]!==value.format)return false
 if(!timestamp(value.at)||typeof value.correct!=='boolean'||typeof value.assisted!=='boolean'||!text(value.response,value.skill.startsWith('sentence-')?200:60)||!value.response.trim())return false
 if(value.nextDueAt!==undefined&&(!timestamp(value.nextDueAt)||Date.parse(value.nextDueAt)<Date.parse(value.at)))return false
 if(value.help!==undefined&&(!Array.isArray(value.help)||value.help.length>1||!value.help.every(id=>['subject-step','guided-follow-up','sentence-example','sentence-repair','context-example'].includes(id))||new Set(value.help).size!==value.help.length||value.help.length&&!value.assisted))return false
 if(value.kind!==undefined&&value.kind!=='repair')return false
 if(value.kind==='repair'){
  if((value.skill!=='verb-conjugation'&&!value.skill.startsWith('sentence-'))||!value.correct||!value.assisted||!text(value.sourceAttemptId,80)||!/^[a-zA-Z0-9-]+$/.test(value.sourceAttemptId)||value.sourceAttemptId===value.id||value.nextDueAt!==undefined||value.help?.length!==1||value.help[0]!== (value.skill.startsWith('sentence-')?'sentence-repair':'guided-follow-up'))return false
 }else if(value.sourceAttemptId!==undefined||(value.help?.includes('guided-follow-up')||value.help?.includes('sentence-repair')))return false
 if(['context-intent','context-phrase','context-verb-form'].includes(value.skill))return value.kind===undefined&&value.checks===undefined&&!value.help?.some(id=>id!=='context-example')
 if(value.skill.startsWith('sentence-')){
  if(value.help?.some(id=>!['sentence-example','sentence-repair'].includes(id)))return false
  if(value.kind==='repair'){
   const skills=['first-unit','finite-position',...(value.key.includes('separable-transform:')?['prefix-position']:[]),...(value.key.includes('sentence-agreement:')?['finite-form']:[]),'sentence-answer']
   if(!Array.isArray(value.checks)||value.checks.length!==skills.length||!value.checks.every((check,index)=>object(check)&&Object.keys(check).length===3&&['skill','response','correct'].every(key=>Object.hasOwn(check,key))&&check.skill===skills[index]&&text(check.response,check.skill==='sentence-answer'?200:60)&&typeof check.correct==='boolean'
    &&(check.skill!=='first-unit'||['subject','verb','time','complement','question-word','prefix'].includes(check.response))
    &&(check.skill!=='finite-position'||['first','second'].includes(check.response))
    &&(check.skill!=='prefix-position'||['first','second','last'].includes(check.response))
    &&(check.skill!=='finite-form'||/^\p{L}+$/u.test(check.response.normalize('NFC').trim()))))return false
  }else if(value.checks!==undefined)return false
  return true
 }
 if(value.help?.some(id=>!['subject-step','guided-follow-up'].includes(id)))return false
 if(value.checks!==undefined){
  const repair=value.kind==='repair'
  if(value.skill!=='verb-conjugation'||!value.assisted||!value.help?.includes(repair?'guided-follow-up':'subject-step')||!Array.isArray(value.checks)||value.checks.length!==(repair?3:1))return false
  const skills=repair?['subject-agreement','verb-pattern','verb-form']:['subject-agreement']
  if(!value.checks.every((check,index)=>object(check)&&Object.keys(check).length===3&&['skill','response','correct'].every(key=>Object.hasOwn(check,key))&&check.skill===skills[index]&&text(check.response,60)&&typeof check.correct==='boolean'
   &&(check.skill!=='subject-agreement'||['1sg','2sg','3sg','1pl','2pl','3pl'].includes(check.response))
   &&(check.skill!=='verb-pattern'||['changed','unchanged','whole-form'].includes(check.response))))return false
 }else if(value.kind==='repair')return false
 return true
}
function journalShape(value){
 return object(value)&&Object.keys(value).length===2&&Object.hasOwn(value,'version')&&Object.hasOwn(value,'attempts')&&value.version===1&&Array.isArray(value.attempts)&&value.attempts.length<=MAX_GRAMMAR_ATTEMPTS&&value.attempts.every(isGrammarAttempt)&&new Set(value.attempts.map(attempt=>attempt.id)).size===value.attempts.length
}
function validLinks(attempts){
 const byId=new Map(attempts.map(a=>[a.id,a]))
 return attempts.every(a=>{if(a.kind!=='repair')return true;const source=byId.get(a.sourceAttemptId);return source&&!source.kind&&!source.correct&&source.skill===a.skill&&source.format===a.format&&source.key===a.key&&Date.parse(a.at)>=Date.parse(source.at)})
}
export function isGrammarProgress(value){return journalShape(value)&&validLinks(value.attempts)}
const fingerprint=attempt=>JSON.stringify(fields.map(field=>field==='checks'?attempt.checks?.map(check=>[check.skill,check.response,check.correct]):attempt[field]))
export function mergeGrammarProgress(left=emptyGrammarProgress(),right=emptyGrammarProgress()){
 if(!journalShape(left)||!journalShape(right))throw new Error('Grammar history is invalid. Existing data was preserved.')
 const attempts=new Map()
 for(const attempt of [...left.attempts,...right.attempts]){
  const previous=attempts.get(attempt.id)
  if(previous&&fingerprint(previous)!==fingerprint(attempt))throw new Error('This grammar attempt has conflicting saved data. Refresh before continuing.')
  if(!previous)attempts.set(attempt.id,attempt)
 }
 if(!validLinks([...attempts.values()]))throw new Error('A grammar correction needs its original incorrect attempt.')
 if(attempts.size>MAX_GRAMMAR_ATTEMPTS)throw new Error('Grammar history has reached its 10,000-attempt limit. Export your data before continuing.')
 return {version:1,attempts:structuredClone([...attempts.values()].sort((a,b)=>Date.parse(a.at)-Date.parse(b.at)||a.id.localeCompare(b.id)))}
}
export function parseGrammarProgress(raw){
 if(raw===null)return emptyGrammarProgress()
 const value=JSON.parse(raw)
 if(!isGrammarProgress(value))throw new Error('Saved grammar history is invalid. Export or restore your data before continuing.')
 return value
}
