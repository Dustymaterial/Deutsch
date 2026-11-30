export type ArticleExample = {
  de: string
  en: string
  roleHint: string
}
export type ArticleNoun = {
  id: string
  word: string
  article: 'der' | 'die' | 'das'
  meaning: string
  plural: string
  englishIndefinite?: 'an'
  nominative: ArticleExample[]
  accusative: ArticleExample[]
}

// Original noun-specific examples. The blank marks only the article, never an adjective.
export const articleNouns: ArticleNoun[] = [
  { id: 'hund', word: 'Hund', article: 'der', meaning: 'dog', plural: 'die Hunde',
    nominative: [
      { de: '___ Hund schläft.', en: '___ dog is sleeping.', roleHint: 'Hund names who is sleeping.' },
      { de: 'Heute schläft ___ Hund.', en: 'Today, ___ dog is sleeping.', roleHint: 'Heute tells you when. Hund still names who is sleeping.' },
    ], accusative: [
      { de: 'Ich sehe ___ Hund.', en: 'I see ___ dog.', roleHint: 'Ich names who is seeing. Hund names what is seen.' },
      { de: '___ Hund sieht der Mann.', en: 'The man sees ___ dog.', roleHint: 'Der Mann names who is seeing. Hund is what he sees, even at the beginning.' },
    ] },
  { id: 'schluessel', word: 'Schlüssel', article: 'der', meaning: 'key', plural: 'die Schlüssel',
    nominative: [
      { de: '___ Schlüssel liegt hier.', en: '___ key is lying here.', roleHint: 'Schlüssel is the thing whose location the sentence describes.' },
      { de: 'Hier liegt ___ Schlüssel.', en: '___ key is lying here.', roleHint: 'Hier tells you where. Schlüssel is still the subject of liegt.' },
    ], accusative: [
      { de: 'Ich brauche ___ Schlüssel.', en: 'I need ___ key.', roleHint: 'Ich names who needs something. Schlüssel is what is needed.' },
      { de: 'Heute finde ich ___ Schlüssel.', en: 'Today, I find ___ key.', roleHint: 'Ich names who finds something. Schlüssel is what is found.' },
    ] },
  { id: 'tasche', word: 'Tasche', article: 'die', meaning: 'bag', plural: 'die Taschen',
    nominative: [
      { de: '___ Tasche ist schwer.', en: '___ bag is heavy.', roleHint: 'The sentence describes Tasche. Tasche is the subject of ist.' },
      { de: 'Hier steht ___ Tasche.', en: '___ bag is standing here.', roleHint: 'Tasche is the thing whose location the sentence describes.' },
    ], accusative: [
      { de: 'Ich trage ___ Tasche.', en: 'I am carrying ___ bag.', roleHint: 'Ich names who is carrying something. Tasche is what is carried.' },
      { de: 'Die Frau trägt ___ Tasche.', en: 'The woman is carrying ___ bag.', roleHint: 'Die Frau is doing the carrying. Tasche is what she carries.' },
    ] },
  { id: 'frau', word: 'Frau', article: 'die', meaning: 'woman', plural: 'die Frauen',
    nominative: [
      { de: '___ Frau liest.', en: '___ woman is reading.', roleHint: 'Frau names who is reading.' },
      { de: 'Dort wartet ___ Frau.', en: '___ woman is waiting there.', roleHint: 'Dort tells you where. Frau names who is waiting.' },
    ], accusative: [
      { de: 'Ich sehe ___ Frau.', en: 'I see ___ woman.', roleHint: 'Ich names who is seeing. Frau names who is seen.' },
      { de: 'Heute sehe ich ___ Frau.', en: 'Today, I see ___ woman.', roleHint: 'Ich is doing the seeing. Frau is the person seen.' },
    ] },
  { id: 'buch', word: 'Buch', article: 'das', meaning: 'book', plural: 'die Bücher',
    nominative: [
      { de: '___ Buch liegt hier.', en: '___ book is lying here.', roleHint: 'Buch is the thing whose location the sentence describes.' },
      { de: 'Hier liegt ___ Buch.', en: '___ book is lying here.', roleHint: 'Hier tells you where. Buch is still the subject of liegt.' },
    ], accusative: [
      { de: 'Ich lese ___ Buch.', en: 'I am reading ___ book.', roleHint: 'Ich names who is reading. Buch is what is read.' },
      { de: '___ Buch liest das Kind.', en: 'The child is reading ___ book.', roleHint: 'Das Kind is doing the reading. Buch is what is read, even at the beginning.' },
    ] },
  { id: 'kind', word: 'Kind', article: 'das', meaning: 'child', plural: 'die Kinder',
    nominative: [
      { de: '___ Kind spielt.', en: '___ child is playing.', roleHint: 'Kind names who is playing.' },
      { de: 'Hier spielt ___ Kind.', en: '___ child is playing here.', roleHint: 'Hier tells you where. Kind names who is playing.' },
    ], accusative: [
      { de: 'Ich sehe ___ Kind.', en: 'I see ___ child.', roleHint: 'Ich names who is seeing. Kind names who is seen.' },
      { de: 'Die Frau sieht ___ Kind.', en: 'The woman sees ___ child.', roleHint: 'Die Frau is doing the seeing. Kind is the person she sees.' },
    ] },
  { id: 'tisch', word: 'Tisch', article: 'der', meaning: 'table', plural: 'die Tische',
    nominative: [
      { de: '___ Tisch ist groß.', en: '___ table is large.', roleHint: 'Tisch is the subject being described as large.' },
      { de: 'Hier steht ___ Tisch.', en: '___ table is standing here.', roleHint: 'Tisch is the thing whose location the sentence describes.' },
    ], accusative: [
      { de: 'Ich brauche ___ Tisch.', en: 'I need ___ table.', roleHint: 'Ich names who needs something. Tisch is what is needed.' },
      { de: 'Wir kaufen ___ Tisch.', en: 'We are buying ___ table.', roleHint: 'Wir names who is buying. Tisch is what is bought.' },
    ] },
  { id: 'stuhl', word: 'Stuhl', article: 'der', meaning: 'chair', plural: 'die Stühle',
    nominative: [
      { de: '___ Stuhl ist frei.', en: '___ chair is available.', roleHint: 'Stuhl is the subject being described as available.' },
      { de: 'Dort steht ___ Stuhl.', en: '___ chair is standing there.', roleHint: 'Stuhl is the thing whose location the sentence describes.' },
    ], accusative: [
      { de: 'Ich suche ___ Stuhl.', en: 'I am looking for ___ chair.', roleHint: 'Ich names who is searching. Stuhl is what is sought.' },
      { de: 'Sie nimmt ___ Stuhl.', en: 'She takes ___ chair.', roleHint: 'Sie names who is taking something. Stuhl is what is taken.' },
    ] },
  { id: 'zug', word: 'Zug', article: 'der', meaning: 'train', plural: 'die Züge',
    nominative: [
      { de: '___ Zug kommt.', en: '___ train is arriving.', roleHint: 'Zug names what is arriving.' },
      { de: 'Heute kommt ___ Zug später.', en: 'Today, ___ train is arriving later.', roleHint: 'Heute tells you when. Zug names what is arriving.' },
    ], accusative: [
      { de: 'Ich sehe ___ Zug.', en: 'I see ___ train.', roleHint: 'Ich names who is seeing. Zug names what is seen.' },
      { de: 'Wir nehmen ___ Zug.', en: 'We are taking ___ train.', roleHint: 'Wir names who is taking something. Zug is what is taken.' },
    ] },
  { id: 'apfel', word: 'Apfel', article: 'der', meaning: 'apple', plural: 'die Äpfel', englishIndefinite: 'an',
    nominative: [
      { de: '___ Apfel ist rot.', en: '___ apple is red.', roleHint: 'Apfel is the subject being described as red.' },
      { de: 'Hier liegt ___ Apfel.', en: '___ apple is lying here.', roleHint: 'Apfel is the thing whose location the sentence describes.' },
    ], accusative: [
      { de: 'Ich esse ___ Apfel.', en: 'I am eating ___ apple.', roleHint: 'Ich names who is eating. Apfel is what is eaten.' },
      { de: 'Das Kind nimmt ___ Apfel.', en: 'The child takes ___ apple.', roleHint: 'Das Kind is doing the taking. Apfel is what is taken.' },
    ] },
  { id: 'lampe', word: 'Lampe', article: 'die', meaning: 'lamp', plural: 'die Lampen',
    nominative: [
      { de: '___ Lampe leuchtet.', en: '___ lamp is shining.', roleHint: 'Lampe names what is shining.' },
      { de: 'Hier steht ___ Lampe.', en: '___ lamp is standing here.', roleHint: 'Lampe is the thing whose location the sentence describes.' },
    ], accusative: [
      { de: 'Ich brauche ___ Lampe.', en: 'I need ___ lamp.', roleHint: 'Ich names who needs something. Lampe is what is needed.' },
      { de: 'Wir kaufen ___ Lampe.', en: 'We are buying ___ lamp.', roleHint: 'Wir names who is buying. Lampe is what is bought.' },
    ] },
  { id: 'tuer', word: 'Tür', article: 'die', meaning: 'door', plural: 'die Türen',
    nominative: [
      { de: '___ Tür ist offen.', en: '___ door is open.', roleHint: 'Tür is the subject being described as open.' },
      { de: 'Heute bleibt ___ Tür offen.', en: 'Today, ___ door stays open.', roleHint: 'Tür is the subject of bleibt, not something acted on by another subject.' },
    ], accusative: [
      { de: 'Ich öffne ___ Tür.', en: 'I am opening ___ door.', roleHint: 'Ich names who is opening something. Tür is what is opened.' },
      { de: 'Er schließt ___ Tür.', en: 'He closes ___ door.', roleHint: 'Er names who is closing something. Tür is what is closed.' },
    ] },
  { id: 'jacke', word: 'Jacke', article: 'die', meaning: 'jacket', plural: 'die Jacken',
    nominative: [
      { de: '___ Jacke ist warm.', en: '___ jacket is warm.', roleHint: 'Jacke is the subject being described as warm.' },
      { de: 'Hier liegt ___ Jacke.', en: '___ jacket is lying here.', roleHint: 'Jacke is the thing whose location the sentence describes.' },
    ], accusative: [
      { de: 'Ich trage ___ Jacke.', en: 'I am wearing ___ jacket.', roleHint: 'Ich names who is wearing something. Jacke is what is worn.' },
      { de: 'Heute kaufe ich ___ Jacke.', en: 'Today, I am buying ___ jacket.', roleHint: 'Ich is doing the buying. Jacke is what is bought.' },
    ] },
  { id: 'zeitung', word: 'Zeitung', article: 'die', meaning: 'newspaper', plural: 'die Zeitungen',
    nominative: [
      { de: '___ Zeitung ist neu.', en: '___ newspaper is new.', roleHint: 'Zeitung is the subject being described as new.' },
      { de: 'Hier liegt ___ Zeitung.', en: '___ newspaper is lying here.', roleHint: 'Zeitung is the thing whose location the sentence describes.' },
    ], accusative: [
      { de: 'Ich lese ___ Zeitung.', en: 'I am reading ___ newspaper.', roleHint: 'Ich names who is reading. Zeitung is what is read.' },
      { de: 'Die Frau kauft ___ Zeitung.', en: 'The woman buys ___ newspaper.', roleHint: 'Die Frau is doing the buying. Zeitung is what is bought.' },
    ] },
  { id: 'fenster', word: 'Fenster', article: 'das', meaning: 'window', plural: 'die Fenster',
    nominative: [
      { de: '___ Fenster ist offen.', en: '___ window is open.', roleHint: 'Fenster is the subject being described as open.' },
      { de: 'Heute bleibt ___ Fenster offen.', en: 'Today, ___ window stays open.', roleHint: 'Fenster is the subject of bleibt.' },
    ], accusative: [
      { de: 'Ich öffne ___ Fenster.', en: 'I am opening ___ window.', roleHint: 'Ich names who is opening something. Fenster is what is opened.' },
      { de: 'Er schließt ___ Fenster.', en: 'He closes ___ window.', roleHint: 'Er names who is closing something. Fenster is what is closed.' },
    ] },
  { id: 'auto', word: 'Auto', article: 'das', meaning: 'car', plural: 'die Autos',
    nominative: [
      { de: '___ Auto ist blau.', en: '___ car is blue.', roleHint: 'Auto is the subject being described as blue.' },
      { de: 'Hier steht ___ Auto.', en: '___ car is parked here.', roleHint: 'Auto is the thing whose location the sentence describes.' },
    ], accusative: [
      { de: 'Ich sehe ___ Auto.', en: 'I see ___ car.', roleHint: 'Ich names who is seeing. Auto names what is seen.' },
      { de: 'Wir kaufen ___ Auto.', en: 'We are buying ___ car.', roleHint: 'Wir names who is buying. Auto is what is bought.' },
    ] },
  { id: 'bild', word: 'Bild', article: 'das', meaning: 'picture', plural: 'die Bilder',
    nominative: [
      { de: '___ Bild ist schön.', en: '___ picture is beautiful.', roleHint: 'Bild is the subject being described as beautiful.' },
      { de: 'Hier hängt ___ Bild.', en: '___ picture is hanging here.', roleHint: 'Bild is the thing whose location the sentence describes.' },
    ], accusative: [
      { de: 'Ich sehe ___ Bild.', en: 'I see ___ picture.', roleHint: 'Ich names who is seeing. Bild names what is seen.' },
      { de: 'Sie malt ___ Bild.', en: 'She is painting ___ picture.', roleHint: 'Sie names who is painting. Bild is what is painted.' },
    ] },
  { id: 'glas', word: 'Glas', article: 'das', meaning: 'glass', plural: 'die Gläser',
    nominative: [
      { de: '___ Glas ist leer.', en: '___ glass is empty.', roleHint: 'Glas is the subject being described as empty.' },
      { de: 'Hier steht ___ Glas.', en: '___ glass is standing here.', roleHint: 'Glas is the thing whose location the sentence describes.' },
    ], accusative: [
      { de: 'Ich nehme ___ Glas.', en: 'I take ___ glass.', roleHint: 'Ich names who is taking something. Glas is what is taken.' },
      { de: 'Die Frau braucht ___ Glas.', en: 'The woman needs ___ glass.', roleHint: 'Die Frau names who needs something. Glas is what is needed.' },
    ] },
]
