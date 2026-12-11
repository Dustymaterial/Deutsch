import type {DialogueScenario,DialogueReply} from './dialogueScenarios.ts'
const sources=['https://www.duden.de/sprachwissen/sprachratgeber/Der-Unterschied-zwischen-%E2%80%9Ebrauchen%E2%80%9C-und-%E2%80%9Egebrauchen%E2%80%9C','https://www.duden.de/rechtschreibung/haben_Vollverb','https://www.duden.de/rechtschreibung/moegen','https://gfds.de/unterschied-zwischen-moechten-und-moegen/','https://www.duden.de/sprachwissen/sprachratgeber/Hofliche-Aufforderungen']
type ShoppingContext={id:string;title:string;situation:string;utterance:string;translation:string;instruction:string;intent:string;replies:DialogueReply[];friend?:boolean}
const contexts:ShoppingContext[]=[
 {id:'availability',title:'Ask what is available',situation:'You are in a shop and want to find out whether it sells batteries.',utterance:'Guten Tag. Was suchen Sie?',translation:'Hello. What are you looking for?',instruction:'Ask whether batteries are available here.',intent:'ask-availability',replies:[
  {id:'shop-haben',de:'Haben Sie Batterien?',en:'Do you have batteries?',intent:'ask-availability',note:'Haben asks about the shop’s stock here.'},
  {id:'shop-gibt',de:'Gibt es hier Batterien?',en:'Are there batteries here?',intent:'ask-availability',note:'This also asks whether batteries are available.'},
  {id:'own-haben',de:'Ich habe Batterien.',en:'I have batteries.',intent:'state-possession',note:'This describes what you have, rather than asking about the shop.'},
 ]},
 {id:'possession',title:'Say what you have',situation:'A friend asks about your supplies. You already have water.',utterance:'Hast du Wasser?',translation:'Do you have water?',instruction:'Confirm that you have water.',intent:'confirm-possession',friend:true,replies:[
  {id:'water-have',de:'Ja, ich habe Wasser.',en:'Yes, I have water.',intent:'confirm-possession',note:'Habe confirms that you have it.'},
  {id:'water-have-short',de:'Ja, habe ich.',en:'Yes, I do.',intent:'confirm-possession',note:'The short answer refers back to water in the question.'},
  {id:'water-wish',de:'Ich möchte Wasser.',en:'I would like water.',intent:'request-item',note:'This expresses a wish rather than confirming what you have.'},
 ]},
 {id:'need-batteries',title:'Explain what you need',situation:'Your torch has no working batteries. It needs two replacements.',utterance:'Was brauchen Sie?',translation:'What do you need?',instruction:'Say that you need two batteries.',intent:'state-need',replies:[
  {id:'batteries-brauche',de:'Ich brauche zwei Batterien.',en:'I need two batteries.',intent:'state-need',note:'Brauche states the need directly.'},
  {id:'batteries-benoetige',de:'Ich benötige zwei Batterien.',en:'I need two batteries.',intent:'state-need',note:'Benötige is another way to state this need.'},
  {id:'batteries-have',de:'Ich habe zwei Batterien.',en:'I have two batteries.',intent:'state-possession',note:'This says you have them; it does not state the need for replacements.'},
 ]},
 {id:'coffee-request',title:'Order a coffee',situation:'You are ordering one coffee in a café.',utterance:'Was möchten Sie?',translation:'What would you like?',instruction:'Ask for one coffee.',intent:'request-coffee',replies:[
  {id:'coffee-moechte',de:'Ich möchte einen Kaffee, bitte.',en:'I would like a coffee, please.',intent:'request-coffee',note:'Möchte expresses the request here.'},
  {id:'coffee-haette',de:'Ich hätte gern einen Kaffee.',en:'I would like a coffee.',intent:'request-coffee',note:'Hätte gern is also an appropriate request here.'},
  {id:'coffee-short',de:'Einen Kaffee, bitte.',en:'A coffee, please.',intent:'request-coffee',note:'The short request also fits this café situation.'},
  {id:'coffee-own',de:'Ich habe einen Kaffee.',en:'I have a coffee.',intent:'state-possession',note:'This describes what you have instead of placing the order.'},
 ]},
 {id:'choose-water',title:'Choose from an offer',situation:'The seller offers water or juice. You choose the water.',utterance:'Möchten Sie das Wasser oder den Saft?',translation:'Would you like the water or the juice?',instruction:'Choose the water.',intent:'choose-water',replies:[
  {id:'water-nehme',de:'Ich nehme das Wasser.',en:'I’ll take the water.',intent:'choose-water',note:'Nehme selects the offered water here.'},
  {id:'water-moechte',de:'Ich möchte das Wasser.',en:'I would like the water.',intent:'choose-water',note:'This also selects the water from the offer.'},
  {id:'water-haette',de:'Ich hätte gern das Wasser.',en:'I would like the water.',intent:'choose-water',note:'Hätte gern can also express this choice.'},
  {id:'juice-choice',de:'Ich nehme den Saft.',en:'I’ll take the juice.',intent:'choose-juice',note:'This selects the other drink.'},
 ]},
 {id:'ask-need',title:'Ask what a friend needs',situation:'You are packing shopping with a friend. Ask whether your friend needs a bag.',utterance:'Ich habe die Einkäufe.',translation:'I have the shopping.',instruction:'Ask your friend whether they need a bag.',intent:'ask-need',friend:true,replies:[
  {id:'bag-brauchst',de:'Brauchst du eine Tasche?',en:'Do you need a bag?',intent:'ask-need',note:'Brauchst asks about the other person’s need.'},
  {id:'bag-benoetigst',de:'Benötigst du eine Tasche?',en:'Do you need a bag?',intent:'ask-need',note:'Benötigst also asks about that need.'},
  {id:'bag-own-need',de:'Ich brauche eine Tasche.',en:'I need a bag.',intent:'state-own-need',note:'This states your own need instead of asking about your friend.'},
 ]},
 {id:'decline-coffee',title:'Decline an offer',situation:'Someone offers you coffee. You do not want any.',utterance:'Möchten Sie einen Kaffee?',translation:'Would you like a coffee?',instruction:'Decline the coffee.',intent:'decline-offer',replies:[
  {id:'decline-short',de:'Nein, danke.',en:'No, thank you.',intent:'decline-offer',note:'This short reply declines the offer.'},
  {id:'decline-full',de:'Danke, ich möchte keinen Kaffee.',en:'Thank you, I would not like any coffee.',intent:'decline-offer',note:'Keinen makes the refusal explicit.'},
  {id:'accept-coffee',de:'Ja, gern.',en:'Yes, please.',intent:'accept-offer',note:'This accepts the offer instead.'},
 ]},
 {id:'confirm-quantity',title:'Confirm a quantity',situation:'You ordered two bread rolls. The seller checks the quantity.',utterance:'Sie möchten zwei Brötchen?',translation:'You would like two bread rolls?',instruction:'Confirm the order for two bread rolls.',intent:'confirm-two-rolls',replies:[
  {id:'rolls-confirm',de:'Ja, zwei Brötchen, bitte.',en:'Yes, two bread rolls, please.',intent:'confirm-two-rolls',note:'This confirms the requested quantity.'},
  {id:'rolls-nehme',de:'Ja, ich nehme zwei Brötchen.',en:'Yes, I’ll take two bread rolls.',intent:'confirm-two-rolls',note:'Nehme also confirms this selection.'},
  {id:'rolls-three',de:'Ich nehme drei Brötchen.',en:'I’ll take three bread rolls.',intent:'change-quantity',note:'This changes the order to three instead of confirming two.'},
 ]},
]
export function shoppingScenarios():DialogueScenario[]{return contexts.map(context=>({id:`dialogue:v1:shopping:${context.id}`,title:context.title,topic:'shopping',register:context.friend?'informal':'formal',situation:context.situation,roles:[{id:'other',label:context.friend?'Friend':'Seller'},{id:'learner',label:'You'}],turns:[{speaker:'other',de:context.utterance,en:context.translation}],target:{speaker:'learner',intent:context.intent,instruction:context.instruction},replies:structuredClone(context.replies),sources:[...sources]}))}
