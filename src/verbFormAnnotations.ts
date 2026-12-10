import {verbPersons,verbReference,type VerbPerson} from './verbReference.ts'
export type VerbFormPart={text:string;kind:'stem'|'change'|'ending'|'spelling'}
const roots:Record<string,string>={lernen:'lern',machen:'mach',schlafen:'schlaf',essen:'ess',nehmen:'nehm',lesen:'les',treffen:'treff',sprechen:'sprech',sehen:'seh',fahren:'fahr'}
const endings:Record<VerbPerson,string>={'1sg':'e','2sg':'st','3sg':'t','1pl':'en','2pl':'t','3pl':'en'}
// Authored display spans for this corpus, not automatic morpheme analysis.
const changes:Record<string,readonly [string,string,string]>={
 schlafen:['schl','ä','f'],essen:['','i','ss'],nehmen:['','nimm',''],lesen:['l','ie','s'],
 treffen:['tr','i','ff'],sprechen:['spr','i','ch'],sehen:['s','ie','h'],fahren:['f','ä','hr'],
}
export function verbFormAnnotation(verbId:string,person:string):{form:string;parts:VerbFormPart[];note:string|null}|null {
 const verb=verbReference.find(item=>item.id===verbId)
 if(!verb||!Object.hasOwn(roots,verbId)||!verbPersons.some(value=>value===person))return null
 const slot=person as VerbPerson,form=verb.present[slot]
 if(slot==='2sg'&&(verbId==='essen'||verbId==='lesen'))return {form,parts:[{text:form,kind:'spelling'}],
  note:`The changed stem and du ending overlap in the written form ${form}; it is shown as a whole.`}
 const change=(slot==='2sg'||slot==='3sg')&&Object.hasOwn(changes,verbId)?changes[verbId]:null
 const parts:VerbFormPart[]=change?[{text:change[0],kind:'stem'},{text:change[1],kind:'change'},{text:change[2],kind:'stem'}]:[{text:roots[verbId],kind:'stem'}]
 parts.push({text:endings[slot],kind:'ending'})
 const visible=parts.filter(part=>part.text)
 // Refuse stale annotations if reference data changes rather than display an incorrect split.
 return visible.map(part=>part.text).join('')===form?{form,parts:visible,note:null}:null
}
