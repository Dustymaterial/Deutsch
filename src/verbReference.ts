// Checked reference data for present indicative only. Not a universal conjugation engine.
export const verbPersons = ['1sg','2sg','3sg','1pl','2pl','3pl'] as const
export type VerbPerson = typeof verbPersons[number]
export type VerbReference = {
  id:string
  infinitive:string
  meaning:string
  pattern:'regular' | 'stem-changing'
  present:Readonly<Record<VerbPerson,string>>
  sources:readonly string[]
}

export const verbReference:readonly VerbReference[] = [
  {id:'lernen',infinitive:'lernen',meaning:'learn',pattern:'regular',
    present:{'1sg':'lerne','2sg':'lernst','3sg':'lernt','1pl':'lernen','2pl':'lernt','3pl':'lernen'},
    sources:['https://www.duden.de/rechtschreibung/lernen']},
  {id:'machen',infinitive:'machen',meaning:'do; make',pattern:'regular',
    present:{'1sg':'mache','2sg':'machst','3sg':'macht','1pl':'machen','2pl':'macht','3pl':'machen'},
    sources:['https://www.duden.de/rechtschreibung/machen']},
  {id:'schlafen',infinitive:'schlafen',meaning:'sleep',pattern:'stem-changing',
    present:{'1sg':'schlafe','2sg':'schläfst','3sg':'schläft','1pl':'schlafen','2pl':'schlaft','3pl':'schlafen'},
    sources:['https://www.duden.de/rechtschreibung/schlafen']},
  {id:'essen',infinitive:'essen',meaning:'eat',pattern:'stem-changing',
    present:{'1sg':'esse','2sg':'isst','3sg':'isst','1pl':'essen','2pl':'esst','3pl':'essen'},
    sources:['https://www.duden.de/rechtschreibung/essen']},
  {id:'nehmen',infinitive:'nehmen',meaning:'take',pattern:'stem-changing',
    present:{'1sg':'nehme','2sg':'nimmst','3sg':'nimmt','1pl':'nehmen','2pl':'nehmt','3pl':'nehmen'},
    sources:['https://www.duden.de/rechtschreibung/nehmen']},
  {id:'lesen',infinitive:'lesen',meaning:'read',pattern:'stem-changing',
    present:{'1sg':'lese','2sg':'liest','3sg':'liest','1pl':'lesen','2pl':'lest','3pl':'lesen'},
    sources:['https://www.duden.de/rechtschreibung/lesen_dozieren']},
  {id:'treffen',infinitive:'treffen',meaning:'meet',pattern:'stem-changing',
    present:{'1sg':'treffe','2sg':'triffst','3sg':'trifft','1pl':'treffen','2pl':'trefft','3pl':'treffen'},
    sources:['https://www.duden.de/rechtschreibung/treffen']},
  {id:'sprechen',infinitive:'sprechen',meaning:'speak',pattern:'stem-changing',
    present:{'1sg':'spreche','2sg':'sprichst','3sg':'spricht','1pl':'sprechen','2pl':'sprecht','3pl':'sprechen'},
    sources:['https://www.duden.de/rechtschreibung/sprechen']},
  {id:'sehen',infinitive:'sehen',meaning:'see',pattern:'stem-changing',
    present:{'1sg':'sehe','2sg':'siehst','3sg':'sieht','1pl':'sehen','2pl':'seht','3pl':'sehen'},
    sources:['https://www.duden.de/rechtschreibung/sehen']},
  {id:'fahren',infinitive:'fahren',meaning:'travel; drive',pattern:'stem-changing',
    present:{'1sg':'fahre','2sg':'fährst','3sg':'fährt','1pl':'fahren','2pl':'fahrt','3pl':'fahren'},
    sources:['https://www.duden.de/rechtschreibung/fahren']},
]
