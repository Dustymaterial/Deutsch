export const GRAMMAR_STORAGE_KEY='deutsch-grammar-practice-v1'
export const MAX_GRAMMAR_ATTEMPTS=10000
export const emptyGrammarProgress=()=>({version:1,attempts:[]})
const formats={'subject-agreement':'recognition','subject-reference':'recognition','verb-conjugation':'production'}
const fields=['id','key','skill','format','at','correct','assisted','response','help','checks','nextDueAt']
const required=['id','key','skill','format','at','correct','assisted','response']
const object=value=>value!==null&&typeof value==='object'&&!Array.isArray(value)
const text=(value,max)=>typeof value==='string'&&value.trim().length>0&&value.length<=max
const timestamp=value=>typeof value==='string'&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z$/.test(value)&&Number.isFinite(Date.parse(value))&&new Date(value).toISOString()===(value.length===20?value.slice(0,-1)+'.000Z':value)
export function isGrammarAttempt(value){
 if(!object(value)||!required.every(key=>Object.hasOwn(value,key))||!Object.keys(value).every(key=>fields.includes(key)))return false
 if(!text(value.id,80)||!/^[a-zA-Z0-9-]+$/.test(value.id)||!text(value.key,2000)||!Object.hasOwn(formats,value.skill)||formats[value.skill]!==value.format)return false
 if(!timestamp(value.at)||typeof value.correct!=='boolean'||typeof value.assisted!=='boolean'||!text(value.response,60)||!value.response.trim())return false
 if(value.nextDueAt!==undefined&&(!timestamp(value.nextDueAt)||Date.parse(value.nextDueAt)<Date.parse(value.at)))return false
 if(value.help!==undefined&&(!Array.isArray(value.help)||value.help.length>1||!value.help.every(id=>id==='subject-step')||new Set(value.help).size!==value.help.length||value.help.length&&!value.assisted))return false
 if(value.checks!==undefined){
  if(value.skill!=='verb-conjugation'||!value.assisted||!value.help?.includes('subject-step')||!Array.isArray(value.checks)||value.checks.length!==1)return false
  const check=value.checks[0]
  if(!object(check)||Object.keys(check).length!==3||!['skill','response','correct'].every(key=>Object.hasOwn(check,key))||check.skill!=='subject-agreement'||!['1sg','2sg','3sg','1pl','2pl','3pl'].includes(check.response)||typeof check.correct!=='boolean')return false
 }
 return true
}
export function isGrammarProgress(value){
 return object(value)&&Object.keys(value).length===2&&Object.hasOwn(value,'version')&&Object.hasOwn(value,'attempts')&&value.version===1&&Array.isArray(value.attempts)&&value.attempts.length<=MAX_GRAMMAR_ATTEMPTS&&value.attempts.every(isGrammarAttempt)&&new Set(value.attempts.map(attempt=>attempt.id)).size===value.attempts.length
}
const fingerprint=attempt=>JSON.stringify(fields.map(field=>field==='checks'?attempt.checks?.map(check=>[check.skill,check.response,check.correct]):attempt[field]))
export function mergeGrammarProgress(left=emptyGrammarProgress(),right=emptyGrammarProgress()){
 if(!isGrammarProgress(left)||!isGrammarProgress(right))throw new Error('Grammar history is invalid. Existing data was preserved.')
 const attempts=new Map()
 for(const attempt of [...left.attempts,...right.attempts]){
  const previous=attempts.get(attempt.id)
  if(previous&&fingerprint(previous)!==fingerprint(attempt))throw new Error('This grammar attempt has conflicting saved data. Refresh before continuing.')
  if(!previous)attempts.set(attempt.id,attempt)
 }
 if(attempts.size>MAX_GRAMMAR_ATTEMPTS)throw new Error('Grammar history has reached its 10,000-attempt limit. Export your data before continuing.')
 return {version:1,attempts:structuredClone([...attempts.values()].sort((a,b)=>Date.parse(a.at)-Date.parse(b.at)||a.id.localeCompare(b.id)))}
}
export function parseGrammarProgress(raw){
 if(raw===null)return emptyGrammarProgress()
 const value=JSON.parse(raw)
 if(!isGrammarProgress(value))throw new Error('Saved grammar history is invalid. Export or restore your data before continuing.')
 return value
}
