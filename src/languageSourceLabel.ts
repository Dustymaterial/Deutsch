const labels:Readonly<Record<string,string>>={
 '/sprachwissen/sprachratgeber/Hofliche-Aufforderungen':'Duden: requests',
 '/rechtschreibung/wiederholen_wiederholt':'Duden: wiederholen',
 '/rechtschreibung/haben_Vollverb':'Duden: haben',
 '/rechtschreibung/moegen':'Duden: mögen',
 '/konjugation/sein_Verb_Vollverb':'Duden: sein',
 '/rechtschreibung/essen':'Duden: essen',
 '/rechtschreibung/schon_bereits_eh_laengst':'Duden: schon',
 '/rechtschreibung/noch_nun_bis_jetzt_viel':'Duden: noch',
 '/rechtschreibung/immer_noch':'Duden: immer noch',
 '/rechtschreibung/Morgen_Tageszeit':'Duden: Morgen',
 '/rechtschreibung/morgen':'Duden: morgen',
 '/sprachwissen/sprachratgeber/Gross-oder-Kleinschreibung-von-sieSie':'Duden: sie/Sie',
 '/konjugation/haben_Vollverb':'Duden: haben forms',
 '/sprachwissen/sprachratgeber/konjunktiv-1-oder-2':'Duden: Konjunktiv',
 '/konjugation/wohnen':'Duden: wohnen',
 '/konjugation/aufstehen':'Duden: aufstehen',
 '/konjugation/kommen':'Duden: kommen',
 '/rechtschreibung/heiszen_mit_Namen':'Duden: heißen',
 '/konjugation/lesen':'Duden: lesen',
 '/rechtschreibung/Preis':'Duden: Preis',
 '/rechtschreibung/Uhr':'Duden: Uhr',
 '/rechtschreibung/Termin':'Duden: Termin',
}
export const timeAdverbSource='https://shop.duden.de/media/a3/73/94/1687432691/Leseprobe_9783411912414_Crashkurs_Rechtschreibung.pdf'
export function languageSourceLabel(source:string){
 try{const url=new URL(source)
  if(source===timeAdverbSource)return 'Duden: time adverbs'
  if(url.hostname==='gfds.de'&&url.pathname==='/unterschied-zwischen-moechten-und-moegen/')return 'GfdS: möchten and mögen'
  if(url.hostname==='www.duden.de')return labels[url.pathname]??(decodeURIComponent(url.pathname).includes('Der-Unterschied-zwischen-„brauchen“')?'Duden: brauchen':url.hostname)
  return url.hostname
 }catch{return 'Language source'}
}
