import {articlePluralExamples} from './articlePluralExamples.ts'
import {articleScenario,type ExplorationNumber} from './articleExploration.ts'
export type SentenceRole='subject'|'verb'|'object'
type AuthoredRoles={nominative:readonly [string,string];accusative:readonly [readonly [string,string],readonly [string,string]]}
// These spans describe only the authored corpus. They do not parse arbitrary German.
const authored:Record<string,AuthoredRoles>={
 hund:{nominative:['schläft','schläft'],accusative:[['Ich','sehe'],['der Mann','sieht']]},
 schluessel:{nominative:['liegt','liegt'],accusative:[['Ich','brauche'],['ich','finde']]},
 tasche:{nominative:['ist','steht'],accusative:[['Ich','trage'],['Die Frau','trägt']]},
 frau:{nominative:['liest','wartet'],accusative:[['Ich','sehe'],['ich','sehe']]},
 buch:{nominative:['liegt','liegt'],accusative:[['Ich','lese'],['das Kind','liest']]},
 kind:{nominative:['spielt','spielt'],accusative:[['Ich','sehe'],['Die Frau','sieht']]},
 tisch:{nominative:['ist','steht'],accusative:[['Ich','brauche'],['Wir','kaufen']]},
 stuhl:{nominative:['ist','steht'],accusative:[['Ich','suche'],['Sie','nimmt']]},
 zug:{nominative:['kommt','kommt'],accusative:[['Ich','sehe'],['Wir','nehmen']]},
 apfel:{nominative:['ist','liegt'],accusative:[['Ich','esse'],['Das Kind','nimmt']]},
 lampe:{nominative:['leuchtet','steht'],accusative:[['Ich','brauche'],['Wir','kaufen']]},
 tuer:{nominative:['ist','bleibt'],accusative:[['Ich','öffne'],['Er','schließt']]},
 jacke:{nominative:['ist','liegt'],accusative:[['Ich','trage'],['ich','kaufe']]},
 zeitung:{nominative:['ist','liegt'],accusative:[['Ich','lese'],['Die Frau','kauft']]},
 fenster:{nominative:['ist','bleibt'],accusative:[['Ich','öffne'],['Er','schließt']]},
 auto:{nominative:['ist','steht'],accusative:[['Ich','sehe'],['Wir','kaufen']]},
 bild:{nominative:['ist','hängt'],accusative:[['Ich','sehe'],['Sie','malt']]},
 glas:{nominative:['ist','steht'],accusative:[['Ich','nehme'],['Die Frau','braucht']]},
}
const labels:Record<SentenceRole,string>={subject:'Subject',verb:'Verb',object:'Akkusativ object'}
export function articleRelationships(nounId:string,grammaticalCase:string,family:string,variant=0,number:ExplorationNumber='singular'){
 if(grammaticalCase==='Dativ')return null
 const scenario=articleScenario(nounId,grammaticalCase,family,variant,number),record=Object.hasOwn(authored,nounId)?authored[nounId]:null
 if(!scenario||!record||!Number.isInteger(variant)||variant<0||variant>1)return null
 const targetRole:SentenceRole=grammaticalCase==='Nominativ'?'subject':'object'
 const verb=grammaticalCase==='Nominativ'?(number==='plural'?articlePluralExamples[nounId]?.nominative[variant]?.[2]:record.nominative[variant]):record.accusative[variant][1]
 if(!verb)return null
 const definitions:{role:SentenceRole;text:string}[]=[{role:targetRole,text:scenario.phrase},{role:'verb',text:verb}]
 if(targetRole==='object')definitions.push({role:'subject',text:record.accusative[variant][0]})
 const roles=definitions.map(({role,text})=>{
  const start=scenario.de.indexOf(text)
  // Exact authored spans must be unique, token-bounded and non-overlapping.
  if(start<0||scenario.de.indexOf(text,start+1)>=0||start>0&&!/\s/.test(scenario.de[start-1])||start+text.length<scenario.de.length&&!/[\s.!?,;:]/.test(scenario.de[start+text.length]))return null
  return {role,label:labels[role],text,start,end:start+text.length}
 })
 if(roles.some(role=>!role))return null
 const sorted=roles.filter(role=>role!==null).sort((a,b)=>a.start-b.start)
 if(sorted.some((role,i)=>i>0&&role.start<sorted[i-1].end))return null
 const parts:{text:string;role?:SentenceRole}[]=[];let end=0
 for(const role of sorted){if(role.start>end)parts.push({text:scenario.de.slice(end,role.start)});parts.push({text:role.text,role:role.role});end=role.end}
 if(end<scenario.de.length)parts.push({text:scenario.de.slice(end)})
 return {scenario,targetRole,roles:sorted,parts}
}
