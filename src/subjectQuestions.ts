import {namedVerbSubjects} from './verbNamedSubjects.ts'
import {verbPronouns,verbAgreementLabels} from './verbSubjects.ts'
import {verbPersons} from './verbReference.ts'
export type SubjectQuestion = {
 key:string; subjectId:string; skill:'subject-agreement'|'subject-reference'; format:'recognition'
 subject:string; instruction:string; context:string; choices:{value:string;label:string}[]
}
type KeyedQuestion={prompt:SubjectQuestion;expected:string;explanation:string}
const agreementChoices=verbPersons.map(value=>({value,label:verbAgreementLabels[value]}))
const referenceChoices=verbPronouns.map(subject=>({value:subject.id,label:subject.label}))
const questions:KeyedQuestion[]=[]
for(const named of namedVerbSubjects){
 const pronoun=verbPronouns.find(item=>item.id===named.pronounId)!
 const context=named.id==='jamal'?'Jamal is referred to as he.':named.id==='mira'?'Mira is referred to as she.':named.context
 const common={subjectId:named.id,format:'recognition' as const,subject:named.text,context}
 questions.push({prompt:{...common,key:`subject:v1:${named.id}:agreement`,skill:'subject-agreement',instruction:'Which person and number does the verb use?',choices:agreementChoices},expected:pronoun.agreement,
  explanation:`${named.text} uses ${verbAgreementLabels[pronoun.agreement].toLowerCase()} verb forms.`})
 questions.push({prompt:{...common,key:`subject:v1:${named.id}:reference`,skill:'subject-reference',instruction:'Which pronoun refers back to this subject in this context?',choices:referenceChoices},expected:pronoun.id,
  explanation:`${pronoun.label} is the reference in this context. The verb uses ${verbAgreementLabels[pronoun.agreement].toLowerCase()} forms.`})
}
for(const pronoun of verbPronouns){
 questions.push({prompt:{key:`subject:v1:pronoun-${pronoun.id}:agreement`,subjectId:pronoun.id,skill:'subject-agreement',format:'recognition',subject:pronoun.text,
  instruction:'Which person and number does the verb use?',context:pronoun.meaning,choices:agreementChoices},expected:pronoun.agreement,
  explanation:pronoun.id==='Sie-formal'?'Formal Sie can address one or several people. Its verb uses third-person plural forms.':`${pronoun.label} uses ${verbAgreementLabels[pronoun.agreement].toLowerCase()} verb forms.`})
}
const byKey=new Map(questions.map(question=>[question.prompt.key,question]))
const copyPrompt=(prompt:SubjectQuestion):SubjectQuestion=>({...prompt,choices:prompt.choices.map(choice=>({...choice}))})
export function subjectQuestionPrompts():SubjectQuestion[]{return questions.map(question=>copyPrompt(question.prompt))}
export function subjectQuestion(key:string):SubjectQuestion|null{const question=byKey.get(key);return question?copyPrompt(question.prompt):null}
export function gradeSubjectQuestion(key:string,response:string){
 const question=byKey.get(key)
 if(!question||!question.prompt.choices.some(choice=>choice.value===response))return null
 return {correct:response===question.expected,expected:question.expected,expectedLabel:question.prompt.choices.find(choice=>choice.value===question.expected)!.label,explanation:question.explanation}
}
