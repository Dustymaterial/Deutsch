import type { ArticleTask } from './articleCurriculum'
import type { ArticleCase, NounArticle } from './articleForms'
import { articleForm } from './articleForms.ts'

type Context = {
  id:string; preposition:string; word:string; gender:NounArticle; grammaticalCase:ArticleCase
  de:string; en:string; reason:string; context?:string; plural?:boolean; basePhrase?:string
}
// Original noun-specific contexts. Keep spatial meaning explicit, including movement within a place.
const fixed:Context[] = [
  {id:'fuer',preposition:'für',word:'Schwester',gender:'die',grammaticalCase:'Akkusativ',de:'Das Paket ist für ___ Schwester.',en:'The parcel is for the sister.',reason:'Für takes Akkusativ.'},
  {id:'ohne',preposition:'ohne',word:'Auto',gender:'das',grammaticalCase:'Akkusativ',de:'Heute reisen wir ohne ___ Auto.',en:'Today we are travelling without the car.',reason:'Ohne takes Akkusativ.'},
  {id:'durch',preposition:'durch',word:'Tunnel',gender:'der',grammaticalCase:'Akkusativ',de:'Der Zug fährt durch ___ Tunnel.',en:'The train is travelling through the tunnel.',reason:'Durch takes Akkusativ.'},
  {id:'gegen',preposition:'gegen',word:'Wind',gender:'der',grammaticalCase:'Akkusativ',de:'Wir laufen gegen ___ Wind.',en:'We are running against the wind.',reason:'Gegen takes Akkusativ.'},
  {id:'um',preposition:'um',word:'Haus',gender:'das',grammaticalCase:'Akkusativ',de:'Die Kinder laufen um ___ Haus herum.',en:'The children are running around the house.',reason:'Um takes Akkusativ.'},
  {id:'mit',preposition:'mit',word:'Zug',gender:'der',grammaticalCase:'Dativ',de:'Wir fahren mit ___ Zug.',en:'We are travelling by train.',reason:'Mit takes Dativ, including during travel.'},
  {id:'bei',preposition:'bei',word:'Schwester',gender:'die',grammaticalCase:'Dativ',de:'Heute esse ich bei ___ Schwester.',en:'Today I am eating at the sister’s home.',reason:'Bei takes Dativ.'},
  {id:'aus',preposition:'aus',word:'Tasche',gender:'die',grammaticalCase:'Dativ',de:'Ich nehme das Buch aus ___ Tasche.',en:'I am taking the book out of the bag.',reason:'Aus takes Dativ despite the change of location.'},
  {id:'von',preposition:'von',word:'Kind',gender:'das',grammaticalCase:'Dativ',de:'Der Brief ist von ___ Kind.',en:'The letter is from the child.',reason:'Von takes Dativ.'},
  {id:'zu',preposition:'zu',word:'Schule',gender:'die',grammaticalCase:'Dativ',de:'Wir gehen zu ___ Schule.',en:'We are walking to the school.',reason:'Zu takes Dativ even when the school is the destination.'},
  {id:'seit',preposition:'seit',word:'Pause',gender:'die',grammaticalCase:'Dativ',de:'Seit ___ Pause bin ich müde.',en:'I have been tired since the break.',reason:'Seit takes Dativ in this time expression.'},
  {id:'nach',preposition:'nach',word:'Unterricht',gender:'der',grammaticalCase:'Dativ',de:'Nach ___ Unterricht gehe ich nach Hause.',en:'After the lesson, I am going home.',reason:'Nach takes Dativ.'},
  {id:'mit-plural',preposition:'mit',word:'Kindern',gender:'das',grammaticalCase:'Dativ',plural:true,basePhrase:'die Kinder',de:'Ich spiele mit ___.',en:'I am playing with the children.',reason:'Mit takes Dativ. The complete plural phrase is den Kindern.'},
]
type SpatialPair = { id:string; preposition:string; word:string; gender:NounArticle; location:[string,string]; destination:[string,string]; locationContext?:string; destinationContext?:string; plural?:boolean; dativeWord?:string; basePhrase?:string }
const spatial:SpatialPair[] = [
  {id:'in',preposition:'in',word:'Park',gender:'der',location:['Die Kinder laufen in ___ Park hin und her.','The children are running back and forth in the park.'],destination:['Die Kinder laufen in ___ Park hinein.','The children are running into the park.'],locationContext:'They remain inside the park.',destinationContext:'They enter the park from outside.'},
  {id:'an',preposition:'an',word:'Fenster',gender:'das',location:['Die Frau steht an ___ Fenster.','The woman is standing at the window.'],destination:['Die Frau tritt an ___ Fenster.','The woman steps up to the window.'],destinationContext:'She moves to the window.'},
  {id:'auf',preposition:'auf',word:'Teppich',gender:'der',location:['Das Kind tanzt auf ___ Teppich.','The child is dancing on the carpet.'],destination:['Ich lege den Ball auf ___ Teppich.','I am placing the ball on the carpet.'],locationContext:'The child stays on the carpet while dancing.'},
  {id:'unter',preposition:'unter',word:'Brücke',gender:'die',location:['Das Fahrrad steht unter ___ Brücke.','The bicycle is parked under the bridge.'],destination:['Ich stelle das Fahrrad unter ___ Brücke.','I am parking the bicycle under the bridge.'],destinationContext:'The bicycle is moved to a spot under the bridge.'},
  {id:'ueber',preposition:'über',word:'Tisch',gender:'der',location:['Die Lampe hängt über ___ Tisch.','The lamp is hanging above the table.'],destination:['Ich hänge die Lampe über ___ Tisch.','I am hanging the lamp above the table.'],destinationContext:'I am putting the lamp in position above the table.'},
  {id:'hinter',preposition:'hinter',word:'Haus',gender:'das',location:['Der Hund liegt hinter ___ Haus.','The dog is lying behind the house.'],destination:['Der Hund läuft hinter ___ Haus.','The dog runs to a spot behind the house.'],destinationContext:'The dog moves from the front to a spot behind the house.'},
  {id:'neben',preposition:'neben',word:'Schrank',gender:'der',location:['Der Stuhl steht neben ___ Schrank.','The chair is standing beside the cupboard.'],destination:['Ich stelle den Stuhl neben ___ Schrank.','I am putting the chair beside the cupboard.'],destinationContext:'I move the chair to a spot beside the cupboard.'},
  {id:'vor',preposition:'vor',word:'Tür',gender:'die',location:['Die Tasche steht vor ___ Tür.','The bag is standing in front of the door.'],destination:['Ich stelle die Tasche vor ___ Tür.','I am putting the bag in front of the door.'],destinationContext:'I move the bag to a spot in front of the door.'},
  {id:'zwischen',preposition:'zwischen',word:'Häuser',dativeWord:'Häusern',gender:'das',plural:true,basePhrase:'die Häuser',location:['Das Fahrrad steht zwischen ___.','The bicycle is parked between the houses.'],destination:['Ich stelle das Fahrrad zwischen ___.','I am parking the bicycle between the houses.'],destinationContext:'I move the bicycle into the space between the houses.'},
]
function tasksFor(contexts:Context[], section:string):ArticleTask[] {
  return contexts.flatMap(item => {
    const article=articleForm(item.gender,item.grammaticalCase,'definite',item.plural)
    const expected=item.basePhrase ? `${article} ${item.word}` : article
    const sentence=item.de.replace('___',expected)
    const explanation=`${item.reason} ${item.word} takes ${item.grammaticalCase} here.`
    const base:ArticleTask={key:`prep:v1:${section}:${item.id}:form`,nounId:`article-${(item.basePhrase?.replace(/^die /,'') ?? item.word).toLocaleLowerCase('de-DE')}`,skill:'form',word:item.word,
      prompt:item.de,expected,gender:item.plural?undefined:item.gender,number:item.plural?'plural':'singular',
      family:'definite',grammaticalCase:item.grammaticalCase,preposition:item.preposition,context:item.context,
      roleHint:item.reason,sentence,translation:item.en,explanation,caseOptions:['Akkusativ','Dativ'],
      ...(item.basePhrase?{answerKind:'phrase',basePhrase:item.basePhrase,answerOptions:[expected,`die ${item.basePhrase.replace(/^die /,'')}`]}:{})}
    return [base,{...base,key:`prep:v1:${section}:${item.id}:case`,skill:'case',prompt:sentence,expected:item.grammaticalCase,
      answerKind:undefined,answerOptions:undefined,basePhrase:undefined,sentence:undefined}]
  })
}
export const fixedPrepositionTasks=tasksFor(fixed,'fixed')
export const spatialPrepositionTasks=tasksFor(spatial.flatMap(pair => (['Dativ','Akkusativ'] as const).map(grammaticalCase => {
  const location=grammaticalCase==='Dativ'
  const [de,en]=location?pair.location:pair.destination
  return {id:`${pair.id}:${location?'location':'destination'}`,preposition:pair.preposition,word:location?pair.dativeWord??pair.word:pair.word,
    gender:pair.gender,grammaticalCase,de,en,plural:pair.plural,basePhrase:pair.basePhrase,context:location?pair.locationContext:pair.destinationContext,
    reason:location?`${pair.preposition} describes the location here, including any movement within it, so it takes Dativ.`:`${pair.preposition} describes the destination of a change of location here, so it takes Akkusativ.`}
})), 'spatial')

export const contractionForms = [
  {form:'im',expanded:'in dem'}, {form:'ins',expanded:'in das'}, {form:'am',expanded:'an dem'}, {form:'ans',expanded:'an das'},
  {form:'beim',expanded:'bei dem'}, {form:'vom',expanded:'von dem'}, {form:'zum',expanded:'zu dem'}, {form:'zur',expanded:'zu der'},
]
// Contexts request an unaccented contracted definite article, not a demonstrative or a relative-clause head.
const contractions: [string,string,NounArticle,ArticleCase,string,string][] = [
  ['im','Park','der','Dativ','Wir joggen ___ Park.','We are jogging in the park.'],
  ['im','Zimmer','das','Dativ','Das Kind spielt ___ Zimmer.','The child is playing in the room.'],
  ['ins','Zimmer','das','Akkusativ','Die Katze läuft ___ Zimmer hinein.','The cat runs into the room.'],
  ['ins','Kino','das','Akkusativ','Heute gehen wir ___ Kino.','Today we are going to the cinema.'],
  ['am','Fenster','das','Dativ','Der Stuhl steht ___ Fenster.','The chair is standing at the window.'],
  ['am','Bahnhof','der','Dativ','Wir warten ___ Bahnhof.','We are waiting at the station.'],
  ['ans','Fenster','das','Akkusativ','Ich trete ___ Fenster.','I step up to the window.'],
  ['ans','Meer','das','Akkusativ','Im Sommer fahren wir ___ Meer.','In summer we travel to the seaside.'],
  ['beim','Bäcker','der','Dativ','Ich kaufe Brot ___ Bäcker.','I buy bread at the bakery.'],
  ['beim','Kind','das','Dativ','Die Mutter bleibt ___ Kind.','The mother stays with the child.'],
  ['vom','Bahnhof','der','Dativ','Ich komme gerade ___ Bahnhof.','I have just come from the station.'],
  ['vom','Kind','das','Dativ','Das Geschenk ist ___ Kind.','The present is from the child.'],
  ['zum','Bahnhof','der','Dativ','Wir laufen ___ Bahnhof.','We are walking to the station.'],
  ['zum','Haus','das','Dativ','Der Weg führt ___ Haus.','The path leads to the house.'],
  ['zur','Schule','die','Dativ','Das Kind geht ___ Schule.','The child is going to school.'],
  ['zur','Haltestelle','die','Dativ','Wir laufen ___ Haltestelle.','We are walking to the stop.'],
]
export const contractionTasks:ArticleTask[]=contractions.map(([expected,word,gender,grammaticalCase,prompt,translation],index)=>{
  const expanded=contractionForms.find(item=>item.form===expected)!.expanded
  const preposition=expanded.split(' ')[0]
  const roleHint=preposition==='zu'?'Zu takes Dativ even for a destination.':grammaticalCase==='Akkusativ'?'This phrase describes a destination.':preposition==='in'||preposition==='an'?'This phrase describes a location.':`${preposition} takes Dativ.`
  return {key:`prep:v1:contraction:${index}`,nounId:`article-${word.toLocaleLowerCase('de-DE')}`,skill:'form',word,gender,grammaticalCase,family:'definite',
    preposition,answerKind:'contraction',prompt,expected,translation,roleHint,sentence:prompt.replace('___',expected),
    answerOptions:contractionForms.map(item=>item.form),caseOptions:['Akkusativ','Dativ'],
    explanation:`${roleHint} ${expanded} contracts to ${expected}.`}
})
