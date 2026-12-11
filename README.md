# Deutsch by TFRI

An open-source system for learning and retaining German vocabulary, developed by The Faust Research Institute (TFRI). It combines active recall, deterministic spaced repetition and peer-assisted practice, connecting individual study with language use in context.

Vocabulary is represented as lexical units: meaning, grammatical forms and example usage. Individual review supports recall; companion sessions and sentence feedback provide opportunities to apply vocabulary. Core study runs locally, with optional account sync and consent-based community features.

![Revealed German recall card with meaning, article, plural and example usage](./public/Recall.png)

I needed to learn German for work, but I had postponed studying until the time available was short. My target was B1 in roughly 100 days, starting from zero. I needed a systematic way to practise alongside my coursework.

After trying other platforms, I made [vhs-Lernportal](https://www.vhs-lernportal.de/) my primary course platform. It fits the way I learn and provides the structure I need. Deutsch began with a complementary problem: how to retain the vocabulary I encounter in those lessons and make it available when I need to use it.

The implementation follows that problem closely. Recall comes before the answer is revealed. Review schedules bring vocabulary back across study sessions. Articles, plurals and examples keep words connected to their grammatical forms and usage. Companion review and sentence feedback provide opportunities to retrieve and apply vocabulary with another learner.

Deutsch is built around how I think and learn, informed by research on retrieval and distributed practice, and refined through my own use. I am sharing a system that is helping me structure that work. The B1 timeline is my personal constraint, not an outcome the software can guarantee.

I am sharing Deutsch as a starting point for others to adapt. Fork it, change the interface, adjust the practice modes or review logic, and shape it around how you learn. The current design reflects my needs; your experience can inform a different implementation. Make those choices explicit, test their effects, and keep refining what supports your learning.

German is the starting point. I expect this work to develop into separate applications for other languages, sharing the underlying approach while accounting for each language’s grammar, vocabulary and usage. That is a future direction, with the German implementation as the current focus.

## Learning model

Research on foreign-language vocabulary has found that repeated retrieval can improve delayed recall. Research on distributed practice also shows that the spacing between study sessions interacts with the intended retention period. These findings inform the recall-and-review loop. See [Karpicke and Roediger (2008)](https://pubmed.ncbi.nlm.nih.gov/18276894/) and [Cepeda et al. (2006)](https://pubmed.ncbi.nlm.nih.gov/16719566/).

The implementation makes these mechanisms explicit and inspectable. Its review intervals and practice defaults remain engineering heuristics; the research does not establish them as an optimal configuration or validate this application as a route to B1.

Four practice modes separate introduction, recall, production and recognition:

- **Learn** introduces vocabulary through meanings, grammatical forms and contextual examples. Nouns include articles and available plural forms. Missing forms remain explicitly unrecorded; verified dictionary suggestions can be saved. Words can be saved for later study or added to scheduled reviews.
- **Recall** presents a retrieval prompt before revealing the answer. Learners rate their recall and see the resulting review interval.
- **Produce** requests the saved German expression from its meaning and example context, including noun articles. Alternative translations can be explicitly accepted before grading.
- **Choose** presents four distinct German options. Known overlapping meanings and accepted alternatives are excluded from distractors.

Mode outcomes remain distinct. Correct Produce and Choose responses use **Hard** scheduling; misses use **Again**. Successful scheduled quiz responses progressively extend intervals. Scheduling is heuristic and does not establish mastery or language proficiency.

**Articles**, available from the study menu, practises noun gender and article forms in **Nominativ, Akkusativ and Dativ**. Gender recall uses active personal nouns, with six optional beginner nouns. **Noun and article** adds English-to-German production of a personal noun with its article, with separate question identities and results. Known overlapping saved glosses are excluded; this bounded mode checks the saved lexical target rather than unrestricted translation. Curated sentence exercises cover definite and indefinite articles, **kein** and **possessives**. Dativ practice includes verb contexts and complete plural phrases such as *den Kindern*, *den Frauen* and *den Autos*. Possessive exercises specify the owner and distinguish formal *Ihr* from *ihr* where capitalization changes the meaning.

After revealing a personal noun’s gender, learners can save a short memory note. Notes remain private, accompany backups and optional sync, and appear during questions only through assisted Help. They do not change the noun’s article or review schedule. Backup merge restores compatible notes on existing cards, keeping newer edits and explicit clears without replacing current reviews.

Optional word-formation hints cover six checked noun senses, including feminine -ung/-heit/-keit and neuter -chen. They appear through Help and count as assistance; arbitrary word endings are not used to infer gender.

Typed answers precede feedback. Progressive hints, sentence contrasts and guided correction support practice without treating helped answers as independent recall. Verified variants of *unser* and *euer* are accepted. The foundational mixed mode remains focused on Nominativ/Akkusativ; advanced practice is selected explicitly. Separate modes teach fixed-case prepositions, spatial location/destination contrasts and eight common contractions. Authored contexts include movement within a location with Dativ and destinations introduced by zu with Dativ. Contraction questions explicitly request one word; they do not treat expanded forms as universally incorrect. Non-spatial two-way-preposition patterns remain outside this release.

Before starting, Articles shows due reviews, new questions and the next scheduled review for the selected practice. Results distinguish correct answers without help, correct answers with help and misses by skill and article family. Optional focus suggestions identify repeated misses in the last five answers; choosing a focus narrows practice without changing review dates.

**Explore cases** compares Nominativ and Akkusativ in authored noun-specific contexts, highlighting the noun phrase and explaining its role. Definite and indefinite choices supply reference context rather than treating the two families as interchangeable. Selectable subject, verb and object labels identify each part of the authored sentence. Singular/plural choices and optional case comparisons show role differences even when articles stay unchanged; indefinite plurals use no article. Dativ exploration uses a limited authored subset, including plural noun forms and verbs that require Dativ. Exploration records no review. **Practise an example** opens a different authored sentence; the answer is marked as assisted because the form was explored first.

**Explore prepositions** shows authored fixed-case and spatial examples. Location and destination contexts remain distinct, including movement within a place and destinations governed by fixed Dativ prepositions. Exploration records no review.

Article history and review dates remain separate from vocabulary reviews. Misses and helped answers return after ten minutes; successful due reviews progress through 1, 3, 7, 14 and 30 days. Correct practice ahead preserves the existing due date. Guided corrections retain the original miss and due date. Backups and optional sync preserve the results and help used. These intervals are heuristics, not measures of mastery. Genitiv and adjective declension remain outside this release.

**Verbs**, available from the study menu, offers subject-controlled exploration of schlafen, essen, lesen and treffen, plus a present-tense reference for ten supported verbs. Changing the subject updates the sentences and translations together, highlighting stem changes and personal endings. Compare patterns places lernen and machen beside schlafen and lesen using the same subject. Names and groups connects authored subjects such as das Kind and Jamal und ich to their pronouns and verb forms. Singular sie, plural sie and formal Sie remain distinct. Exploration and reference browsing record no study and do not change review dates. Practice adds person/number recognition, subject reference and typed present-tense forms in sessions of up to eight questions. Optional subject checks mark an answer as assisted; guided corrections preserve each first response without diagnosing the original mistake. Recognition, typed forms, helped answers and corrections remain distinct in the overview. Repeated recent independent misses can suggest optional focused practice. Grammar attempts use a separate journal with the same 1/3/7/14/30-day heuristic and ten-minute retries; practice ahead preserves future dates. Backups and account sync retain this journal. The authored corpus covers ten verbs, not unrestricted German conjugation.

**Sentences**, available from the study menu, compares subject-first and time-first statements in eight authored contexts. Multiword units stay together while the finite verb remains in second position. An optional field view shows the first unit, finite verb and remaining units. **Move units** lets learners rearrange whole phrases with touch or keyboard controls and compare a checked example. Draft arrangements are unscored. **Verb brackets** explores aufstehen, einkaufen, anrufen and mitkommen in authored statements and yes/no questions, showing the finite part and separated prefix together. Exploration records no study and does not change review dates. Practice offers complete-phrase construction and typed transformations for statements, yes/no questions, information questions, subject changes and separable verbs. Sessions contain up to eight questions. **More contexts** practises the same patterns in eight additional authored situations, with separate question identities. Optional examples mark answers as assisted; guided corrections retain first responses and preserve the original result and due date. Construction and typed results remain distinct in the grammar journal, backups and optional sync. Sentence practice works offline after the app is cached. Unfamiliar sentences remain unassessed and can be compared with an example. The system does not assess unrestricted German prose.

**Expressions** explores thirty-three authored dialogue situations covering introductions, family routines, clarification, shopping, prices, appointments and meaning contrasts. Learners select a reply to compare its meaning with the situation’s goal; several replies may fit. English translations are optional. Exploration records no attempts or review changes. Practice asks for a reply that fits the situation, accepting the authored alternatives. English help marks an attempt as assisted. **Complete a reply** adds constrained phrase completion with authored alternatives; unfamiliar wording remains unassessed. Requested examples mark help. Recognition and completion remain distinct from each other and from full-sentence production in the grammar journal, review dates, backups and optional sync. State/activity examples contrast ist and isst, while separate completion questions practise forms for an explicit subject and infinitive. Meaning choices and verb-form outcomes remain distinct. Example timelines compare schon, noch and noch nicht through observed presence and expected arrival or departure; they are not live schedules. It does not assess arbitrary conversation or establish conversational mastery.

Adding vocabulary to reviews schedules its first review **10 minutes later**. First reviews and Again retries use elapsed minutes; longer intervals follow local calendar days. The study area displays the next review time and word count without exposing answers. Repeating today's words leaves their schedules unchanged.

The initial mode is Recall when locally stored reviews are due, otherwise Learn when unseen vocabulary remains. Reviews becoming due or progress syncing do not automatically change the selected mode during a visit. **Tune session** provides study-set filters, review history and confirmed progress resets.

**Goal & pace** configures daily allowances and review limits. Activity records participation in vocabulary practice, not mastery; Articles keeps separate attempt counts. Optional study pauses default to 60 seconds after three distinct vocabulary items or grammar questions are completed, including words added to reviews. Guided corrections do not count again. Feedback appears before the pause. **App settings** supports intervals of 3, 5 or 10 items and pauses of 30 seconds, 60 seconds or 2 minutes. Pauses can be skipped or disabled; these defaults are adjustable heuristics.

The system complements language instruction. It is not a complete course or an official vhs-Lernportal product. Its learning model prioritizes recall and contextual use without streak pressure or public rankings.

![Vocabulary study with word lookup and Goal & pace controls](./public/Db-TFRI.png)

## Collaborative practice

Community participation is optional and requires a verified account. Companion connections use usernames and mutual consent. Email addresses and wider study progress remain private.

### Companions

Private conversations support vocabulary sharing, local word lookup and optional sentence feedback. Shared vocabulary and suggested sentences enter a learner's deck only through an explicit save.

**Review together** samples five previously reviewed words, optionally restricted to a lesson or topic. A card deck temporarily replaces the conversation history. The learner submits an English meaning; the companion can confirm it, request another attempt or reveal the complete lexical unit. The learner can request a reveal, and either participant can end the session.

A highlighted **Review** message summarizes first-attempt recall, recall after retry and revealed answers. These companion-marked outcomes remain separate from individual review schedules, activity and deck scores.

### Groups

Opt-in groups support vocabulary questions, sentence production and specific feedback. Members can share word cards, look up terms, suggest revisions and explicitly save vocabulary or corrected sentences.

**Use this word** turns a shared card into a German sentence prompt. **Revise** links a subsequent attempt to the original; **Save sentence** requires an English meaning before adding it to the learner's deck. Group participation and feedback do not schedule reviews or grade vocabulary.

Group content is separate from private chat and visible to members. Owners manage membership and messages; members can report content and suggestions. Posting limits, shared rules and a moderation queue constrain misuse without exposing private decks, scores or study history.

External links remain visible with a warning. A limited English/German abuse list holds matching messages, edits, word cards and suggestions for human review. Moderators can restore false positives. The filter can miss abuse or misinterpret quoted vocabulary; reporting remains available. Private companion messages are not subject to this filter.

Conversations receive live updates when connected. Recent history can be stored on the device and displayed immediately while the server checks for updates. Connection failures preserve cached history; first visits, expired caches and cleared storage can require an initial download. Up to 20 pending messages can be retained for 24 hours. Unconfirmed messages require an explicit retry after reload.

![Group vocabulary sharing with the personal activity calendar open](./public/Peer.png)

## Vocabulary and language tools

New installations include **2,593 starter cards** covering core vocabulary and ten themes. Source-supplied A1/A2 labels and examples are not independently verified and can contain errors. Existing decks are preserved.

**Add a word** captures personal vocabulary with a meaning and German example; nouns require an article. Lesson and topic tags define study sets. Accepted German alternatives preserve explicit wording choices, including noun articles. [CSV](./public/deck-template.csv) and [JSON](./public/deck-template.json) templates support larger imports through **Import vocabulary or backup**. Newly imported vocabulary starts without review history; imports skip duplicates and preserve existing cards. Imported content requires accuracy review.

Word lookup is available in German examples during Learn, revealed reviews and chat. It searches personal vocabulary, starter content and a separately loaded dictionary. Multiple senses remain selectable, saved examples retain their context, and verified inflections can resolve to personal vocabulary. Dictionary glosses are context-free and coverage is incomplete. Adding a dictionary entry requires an example sentence. Private and group chats highlight words from active vocabulary.

**Listen** provides attributed human recordings matched to every headword in the current starter set. Matching does not guarantee the appropriate pronunciation for every homograph. Custom vocabulary uses a local German voice where available. Recordings load only on request and identify their author, source and license. Remote browser speech requires a separate explicit choice.

An optional **offline German voice preview** is available through App settings or a study card. Its approximately **77 MB** download synthesizes speech on the device without sending study text to a speech service. Desktop offline checks pass; physical iOS and Android verification remains outstanding. Synthesized pronunciation can be imperfect, and browser storage can be reclaimed.

## Local data and privacy

- **Local study:** core practice requires no account. Offline study is available after the app and vocabulary have been cached during an online visit. Concurrent tabs preserve changes to different words; conflicting edits to one word require a refresh. Failed persistence keeps the study action pending.
- **Optional sync:** an account synchronizes vocabulary, goals, article attempts and the independent grammar journal across devices. New accounts require email verification; password recovery uses time-limited codes. Sync and community services require a connection.
- **Data recovery:** backups preserve vocabulary review state, article attempts and the independent grammar journal. Imports are additive by default. Each article and grammar journal currently holds up to 10,000 attempts and is never silently trimmed. Clearing browser data can remove local progress, so external backups remain necessary.
- **Message handling:** private and group messages reside on the account server and are never sent to an AI or translation service. Word lookup runs locally; external dictionary links open only on request.
- **Device storage:** recent chat copies can be stale and accessible to other people using the same browser profile. **Save recent chats on this device** can be disabled in companion tools. Signing out or changing accounts clears saved chat copies and pending messages.
- **Consent and controls:** blocking ends a companion connection. Reporting, group membership and notification preferences remain under learner control. Optional account and companion emails use Mailjet.

[Privacy and operational details](./CONTRIBUTING.md#privacy-and-service-limits) document cache limits, retention, account recovery and email handling.

## Discussion and feedback

The [community Q&A](https://github.com/Dustymaterial/Deutsch-community/discussions/categories/q-a) covers product usage and learning behavior. [Ideas discussions](https://github.com/Dustymaterial/Deutsch-community/discussions/categories/ideas) support product proposals; [repository issues](https://github.com/saintheraldfaust/Deutsch/issues) track reproducible defects and implementation work. Public discussions are separate from private in-app conversations.

## Development

Requires Node.js 22.12 or newer.

```sh
npm install
npm run dev
```

Open the URL printed by Vite. Local study requires no server credentials. [CONTRIBUTING.md](./CONTRIBUTING.md) covers account setup, deployment and validation. [AGENTS.md](./AGENTS.md) defines product and engineering constraints.

## Licensing and sources

Application code is [MIT licensed](./LICENSE). The separate [offline voice component](./optional/german-voice/README.md) is GPL-3.0-or-later and retains its own source and model provenance.

The adapted starter vocabulary and dictionary are separate **CC BY-SA 4.0** works derived from Wiktionary, Kaikki/Wiktextract and the slovymovy word lists. Human recordings retain their individual attribution and licenses. [DATA_SOURCES.md](./DATA_SOURCES.md) documents sources, modifications and coverage limitations.

Expressions also compares Morgen, morgen and morgens, and sie/Sie in authored contexts. Sentence-initial Sie retains both possible readings until the context identifies reporting a group or formal address. Capitalization remains meaningful in completion answers.

Later patterns explicitly separates reporting a past appointment with hatte from requesting one with hätte gern. These contrast questions require that topic to be selected and are excluded from mixed practice; this is a bounded comparison, not a general past-tense or Konjunktiv course.

Signed-in verified learners can ask a connected companion for sentence feedback from a submitted or unassessed typed answer. They choose the recipient, inspect and edit the message, then send it explicitly. This shares only the selected context and sentence through ordinary private chat; peer suggestions do not grade practice, edit a deck or change review dates.

**Grammar revision** offers optional focuses across Verbs, core Sentences and foundational Expressions. A suggestion requires at least three recent unaided answers, two misses, a latest miss and evidence from two authored contexts. It shows those counts and offers limits of 3, 5 or 8 questions before opening the ordinary practice setup. Due dates and assistance rules stay unchanged; future reviews require explicit practice ahead. Articles retains its own scoped revision view. These suggestions are heuristics, not diagnoses or mastery estimates.
