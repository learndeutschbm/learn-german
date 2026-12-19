// Path to B2 — grammar course.
// examples: [German, English, Malayalam]
// ex (exercises): [question, [correct, wrong, wrong], English meaning]  — the first option is always correct (shuffled in the UI)

export const LEVEL_INFO = {
  A1: { emoji: '🌱', en: 'Beginner', ml: 'തുടക്കം', about: { en: 'Introduce yourself, simple sentences, numbers and time.', ml: 'സ്വയം പരിചയപ്പെടുത്താൻ, ലളിതമായ വാക്യങ്ങൾ, നമ്പറുകൾ, സമയം.' } },
  A2: { emoji: '📗', en: 'Elementary', ml: 'അടിസ്ഥാനം', about: { en: 'Talk about the past, give reasons, everyday work talk.', ml: 'കഴിഞ്ഞ കാര്യങ്ങൾ, കാരണങ്ങൾ, ദിവസേനയുള്ള ജോലി സംസാരം.' } },
  B1: { emoji: '🧭', en: 'Intermediate', ml: 'ഇടത്തരം', about: { en: 'Explain problems, be polite, describe processes.', ml: 'പ്രശ്നങ്ങൾ വിശദീകരിക്കാൻ, മര്യാദയോടെ സംസാരിക്കാൻ, പ്രക്രിയകൾ വിവരിക്കാൻ.' } },
  B2: { emoji: '🚀', en: 'Upper intermediate', ml: 'ഉയർന്ന നില', about: { en: 'Discuss in meetings, write reports, understand formal German.', ml: 'മീറ്റിംഗുകളിൽ ചർച്ച ചെയ്യാൻ, റിപ്പോർട്ട് എഴുതാൻ, ഔപചാരിക ജർമ്മൻ മനസ്സിലാക്കാൻ.' } },
};

const P6 = ['ich', 'du', 'er / sie / es', 'wir', 'ihr', 'sie / Sie'];
const tbl = (head, cols) => ({ head, rows: P6.map((p, i) => [p, ...cols.map((c) => c[i])]) });

export const UNITS = [
  // ---------------- A1 ----------------
  {
    id: 'a1-sein', level: 'A1', emoji: '🧱',
    title: { de: 'sein & haben', en: 'To be & to have', ml: 'ആകുക & ഉണ്ടായിരിക്കുക' },
    explain: {
      en: 'The two most important verbs. They are irregular, so learn them by heart.',
      ml: 'ഏറ്റവും പ്രധാനപ്പെട്ട രണ്ട് ക്രിയകൾ. ഇവ ക്രമരഹിതമാണ്, അതിനാൽ മനഃപാഠമാക്കുക.',
    },
    table: tbl(['', 'sein (to be)', 'haben (to have)'], [['bin', 'bist', 'ist', 'sind', 'seid', 'sind'], ['habe', 'hast', 'hat', 'haben', 'habt', 'haben']]),
    examples: [
      ['Ich bin Techniker.', 'I’m a technician.', 'ഞാൻ ഒരു ടെക്നീഷ്യനാണ്.'],
      ['Bist du heute in der Frühschicht?', 'Are you on the early shift today?', 'നീ ഇന്ന് രാവിലത്തെ ഷിഫ്റ്റിലാണോ?'],
      ['Wir haben ein Problem.', 'We have a problem.', 'നമുക്ക് ഒരു പ്രശ്നമുണ്ട്.'],
      ['Hast du kurz Zeit?', 'Have you got a minute?', 'നിനക്ക് ഒരു മിനിറ്റ് സമയമുണ്ടോ?'],
    ],
    ex: [
      ['Ich ___ neu hier.', ['bin', 'bist', 'ist'], 'I’m new here.'],
      ['Die Maschine ___ kaputt.', ['ist', 'sind', 'bin'], 'The machine is broken.'],
      ['Wir ___ heute viel Arbeit.', ['haben', 'habt', 'hat'], 'We have a lot of work today.'],
      ['___ du einen Schraubenschlüssel?', ['Hast', 'Hat', 'Habe'], 'Do you have a spanner?'],
    ],
  },
  {
    id: 'a1-verbs', level: 'A1', emoji: '⚙️',
    title: { de: 'Verben im Präsens', en: 'Present tense endings', ml: 'വർത്തമാനകാല ക്രിയകൾ' },
    explain: {
      en: 'Take the verb, remove -en and add the ending: ich -e, du -st, er/sie/es -t, wir -en, ihr -t, sie/Sie -en. If the stem ends in -t or -d, add an extra e: du arbeitest.',
      ml: 'ക്രിയയിൽ നിന്ന് -en മാറ്റി അവസാനം ചേർക്കുക: ich -e, du -st, er/sie/es -t, wir -en, ihr -t, sie/Sie -en. -t/-d-ൽ അവസാനിച്ചാൽ ഒരു e കൂടി: du arbeitest.',
    },
    table: tbl(['', 'machen', 'arbeiten'], [['mache', 'machst', 'macht', 'machen', 'macht', 'machen'], ['arbeite', 'arbeitest', 'arbeitet', 'arbeiten', 'arbeitet', 'arbeiten']]),
    examples: [
      ['Ich arbeite in der Produktion.', 'I work in production.', 'ഞാൻ പ്രൊഡക്ഷനിൽ ജോലി ചെയ്യുന്നു.'],
      ['Er repariert die Maschine.', 'He’s repairing the machine.', 'അവൻ മെഷീൻ റിപ്പയർ ചെയ്യുന്നു.'],
      ['Wir brauchen Hilfe.', 'We need help.', 'ഞങ്ങൾക്ക് സഹായം വേണം.'],
      ['Was machst du gerade?', 'What are you doing right now?', 'നീ ഇപ്പോൾ എന്ത് ചെയ്യുന്നു?'],
    ],
    ex: [
      ['Du ___ sehr gut. (arbeiten)', ['arbeitest', 'arbeitet', 'arbeiten'], 'You work very well.'],
      ['Sie ___ im Büro. (she · arbeiten)', ['arbeitet', 'arbeiten', 'arbeite'], 'She works in the office.'],
      ['Wir ___ ein Ersatzteil.', ['brauchen', 'braucht', 'brauche'], 'We need a spare part.'],
      ['Ich ___ das.', ['mache', 'machst', 'macht'], 'I’ll do that.'],
    ],
  },
  {
    id: 'a1-order', level: 'A1', emoji: '2️⃣',
    title: { de: 'Das Verb auf Position 2', en: 'Verb in position 2', ml: 'ക്രിയ രണ്ടാം സ്ഥാനത്ത്' },
    explain: {
      en: 'In a German statement the verb is always the 2nd element. If you start with time or place, the subject moves behind the verb: Heute arbeite ich. In yes/no questions the verb comes first: Arbeitest du heute?',
      ml: 'ജർമ്മൻ വാക്യത്തിൽ ക്രിയ എപ്പോഴും രണ്ടാം സ്ഥാനത്താണ്. സമയമോ സ്ഥലമോ കൊണ്ട് തുടങ്ങിയാൽ കർത്താവ് ക്രിയയ്ക്ക് ശേഷം വരും: Heute arbeite ich. അതെ/അല്ല ചോദ്യങ്ങളിൽ ക്രിയ ആദ്യം: Arbeitest du heute?',
    },
    examples: [
      ['Ich arbeite heute.', 'I’m working today.', 'ഞാൻ ഇന്ന് ജോലി ചെയ്യുന്നു.'],
      ['Heute arbeite ich.', 'Today I’m working.', 'ഇന്ന് ഞാൻ ജോലി ചെയ്യുന്നു.'],
      ['Morgen habe ich frei.', 'Tomorrow I have the day off.', 'നാളെ എനിക്ക് അവധിയാണ്.'],
      ['Wann beginnt die Schicht?', 'When does the shift start?', 'ഷിഫ്റ്റ് എപ്പോൾ തുടങ്ങും?'],
    ],
    ex: [
      ['Choose the correct sentence (Today I work).', ['Heute arbeite ich.', 'Heute ich arbeite.', 'Heute arbeiten ich.'], 'Today I work.'],
      ['Um sechs ___ die Schicht.', ['beginnt', 'beginnen', 'beginnst'], 'The shift starts at six.'],
      ['Wo ___ das Werkzeug?', ['ist', 'sind', 'bist'], 'Where is the tool?'],
      ['Choose the correct question (Do you have time?).', ['Hast du Zeit?', 'Du Zeit hast?', 'Zeit du hast?'], 'Do you have time?'],
    ],
  },
  {
    id: 'a1-articles', level: 'A1', emoji: '🏷️',
    title: { de: 'der, die, das · ein, kein', en: 'Articles: the, a, no', ml: 'ആർട്ടിക്കിളുകൾ' },
    explain: {
      en: 'Every noun has a gender. “a” is ein (der, das) or eine (die). “no / not a” is kein / keine. In the plural the article is always die. Always learn a new noun WITH its article.',
      ml: 'ഓരോ നാമത്തിനും ലിംഗമുണ്ട്. “ഒരു” = ein (der, das) അല്ലെങ്കിൽ eine (die). “ഇല്ല” = kein / keine. ബഹുവചനത്തിൽ എപ്പോഴും die. പുതിയ നാമം എപ്പോഴും ആർട്ടിക്കിളിനൊപ്പം പഠിക്കുക.',
    },
    table: { head: ['', 'the', 'a', 'no'], rows: [['masculine', 'der', 'ein', 'kein'], ['feminine', 'die', 'eine', 'keine'], ['neuter', 'das', 'ein', 'kein'], ['plural', 'die', '–', 'keine']] },
    examples: [
      ['Das ist ein Sensor.', 'That is a sensor.', 'അതൊരു സെൻസറാണ്.'],
      ['Die Maschine ist neu.', 'The machine is new.', 'മെഷീൻ പുതിയതാണ്.'],
      ['Ich habe keine Zeit.', 'I have no time.', 'എനിക്ക് സമയമില്ല.'],
      ['Die Teile sind da.', 'The parts have arrived.', 'പാർട്ടുകൾ എത്തി.'],
    ],
    ex: [
      ['Das ist ___ Problem. (das Problem)', ['ein', 'eine', 'einen'], 'That is a problem.'],
      ['Wir haben ___ Pause. (die Pause)', ['keine', 'kein', 'keinen'], 'We have no break.'],
      ['___ Halle ist groß.', ['Die', 'Der', 'Das'], 'The hall is big.'],
      ['___ Förderband läuft.', ['Das', 'Der', 'Die'], 'The conveyor belt is running.'],
    ],
  },
  {
    id: 'a1-akk', level: 'A1', emoji: '🎯',
    title: { de: 'Akkusativ', en: 'Accusative: den, einen', ml: 'കർമ്മം: den, einen' },
    explain: {
      en: 'The object of the sentence (what you need, see, have) is in the accusative. Only masculine words change: der → den, ein → einen, kein → keinen. die and das stay the same.',
      ml: 'വാക്യത്തിലെ കർമ്മം (വേണ്ടത്, കാണുന്നത്, ഉള്ളത്) Akkusativ-ലാണ്. പുല്ലിംഗം മാത്രം മാറും: der → den, ein → einen, kein → keinen. die, das മാറില്ല.',
    },
    examples: [
      ['Ich brauche einen Schraubenschlüssel.', 'I need a spanner.', 'എനിക്ക് ഒരു സ്പാനർ വേണം.'],
      ['Siehst du den Fehler?', 'Do you see the error?', 'എറർ കാണുന്നുണ്ടോ?'],
      ['Wir haben keinen Strom.', 'We have no power.', 'കറന്റ് ഇല്ല.'],
      ['Ich nehme die Schutzbrille.', 'I’ll take the safety glasses.', 'ഞാൻ സുരക്ഷാ കണ്ണട എടുക്കാം.'],
    ],
    ex: [
      ['Ich brauche ___ Hammer. (der Hammer)', ['einen', 'ein', 'eine'], 'I need a hammer.'],
      ['Hast du ___ Plan? (der Plan)', ['den', 'der', 'dem'], 'Do you have the plan?'],
      ['Wir haben ___ Ersatzteil. (das Teil)', ['kein', 'keinen', 'keine'], 'We have no spare part.'],
      ['Kannst du ___ Tür öffnen? (die Tür)', ['die', 'den', 'der'], 'Can you open the door?'],
    ],
  },
  {
    id: 'a1-modal', level: 'A1', emoji: '💪',
    title: { de: 'Modalverben', en: 'Can, must, want, may', ml: 'കഴിയും, വേണം, ആഗ്രഹം' },
    explain: {
      en: 'Modal verbs change the meaning: können (can), müssen (must), wollen (want), dürfen (may). The modal is in position 2 and the main verb goes to the END in its basic form.',
      ml: 'Modal ക്രിയകൾ: können (കഴിയും), müssen (ചെയ്യണം), wollen (ആഗ്രഹം), dürfen (അനുവാദം). Modal രണ്ടാം സ്ഥാനത്ത്, പ്രധാന ക്രിയ അടിസ്ഥാന രൂപത്തിൽ വാക്യത്തിന്റെ അവസാനം.',
    },
    table: tbl(['', 'können', 'müssen', 'wollen', 'dürfen'], [
      ['kann', 'kannst', 'kann', 'können', 'könnt', 'können'],
      ['muss', 'musst', 'muss', 'müssen', 'müsst', 'müssen'],
      ['will', 'willst', 'will', 'wollen', 'wollt', 'wollen'],
      ['darf', 'darfst', 'darf', 'dürfen', 'dürft', 'dürfen'],
    ]),
    examples: [
      ['Ich muss heute länger arbeiten.', 'I have to work longer today.', 'ഇന്ന് എനിക്ക് കൂടുതൽ സമയം ജോലി ചെയ്യണം.'],
      ['Kannst du mir helfen?', 'Can you help me?', 'എന്നെ സഹായിക്കാമോ?'],
      ['Hier darf man nicht rauchen.', 'You’re not allowed to smoke here.', 'ഇവിടെ പുകവലിക്കാൻ പാടില്ല.'],
      ['Ich will besser Deutsch sprechen.', 'I want to speak better German.', 'എനിക്ക് കൂടുതൽ നന്നായി ജർമ്മൻ സംസാരിക്കണം.'],
    ],
    ex: [
      ['Ich ___ die Anlage abschalten. (must)', ['muss', 'musst', 'müssen'], 'I have to switch off the line.'],
      ['Kannst du mir ___?', ['helfen', 'hilfst', 'hilft'], 'Can you help me?'],
      ['Choose the correct sentence.', ['Ich kann morgen kommen.', 'Ich kann kommen morgen.', 'Ich morgen kann kommen.'], 'I can come tomorrow.'],
      ['Wir ___ eine Pause machen. (want)', ['wollen', 'will', 'wollt'], 'We want to take a break.'],
    ],
  },
  {
    id: 'a1-numbers', level: 'A1', emoji: '🔢', trainer: '#/numbers',
    title: { de: 'Zahlen & Uhrzeit', en: 'Numbers & time', ml: 'നമ്പറുകളും സമയവും' },
    explain: {
      en: '21–99 are said backwards: 21 = einundzwanzig (“one-and-twenty”). Time: “halb acht” means 7:30 — half TO eight! Viertel nach = quarter past, Viertel vor = quarter to.',
      ml: '21–99 പിന്നിൽ നിന്ന് പറയും: 21 = einundzwanzig (“ഒന്നും ഇരുപതും”). സമയം: “halb acht” = 7:30 — എട്ടിലേക്ക് പകുതി! Viertel nach = കാൽ കഴിഞ്ഞ്, Viertel vor = കാൽ മുമ്പ്.',
    },
    examples: [
      ['Die Schicht beginnt um halb sieben.', 'The shift starts at 6:30.', 'ഷിഫ്റ്റ് 6:30-ന് തുടങ്ങും.'],
      ['Wir machen um Viertel nach zwölf Pause.', 'We take a break at 12:15.', '12:15-ന് ഞങ്ങൾ ബ്രേക്ക് എടുക്കും.'],
      ['Die Teilenummer ist vier, sieben, eins, eins.', 'The part number is 4-7-1-1.', 'പാർട്ട് നമ്പർ 4-7-1-1 ആണ്.'],
      ['Das kostet dreiundzwanzig Euro.', 'That costs 23 euros.', 'അതിന് 23 യൂറോ ആണ്.'],
    ],
    ex: [
      ['45 = ___', ['fünfundvierzig', 'vierundfünfzig', 'vierzigfünf'], 'forty-five'],
      ['“halb acht” = ___', ['7:30', '8:30', '8:00'], 'half past seven'],
      ['“Viertel vor neun” = ___', ['8:45', '9:15', '9:45'], 'quarter to nine'],
      ['17 = ___', ['siebzehn', 'siebzig', 'siebenzehn'], 'seventeen'],
    ],
  },

  // ---------------- A2 ----------------
  {
    id: 'a2-perfekt', level: 'A2', emoji: '⏪',
    title: { de: 'Perfekt mit haben', en: 'Past tense with haben', ml: 'ഭൂതകാലം (haben)' },
    explain: {
      en: 'To talk about the past in speech, use haben + past participle at the END. Most participles: ge- + stem + -t (machen → gemacht). Verbs ending in -ieren have no ge-: repariert. Irregular ones end in -en: geschrieben, gefunden.',
      ml: 'സംസാരത്തിൽ കഴിഞ്ഞ കാര്യങ്ങൾ പറയാൻ: haben + past participle വാക്യത്തിന്റെ അവസാനം. മിക്കവാറും ge- + stem + -t (machen → gemacht). -ieren ക്രിയകൾക്ക് ge- ഇല്ല: repariert. ക്രമരഹിതമായവ -en: geschrieben, gefunden.',
    },
    examples: [
      ['Ich habe die Maschine repariert.', 'I repaired the machine.', 'ഞാൻ മെഷീൻ റിപ്പയർ ചെയ്തു.'],
      ['Hast du den Fehler gefunden?', 'Did you find the error?', 'എറർ കണ്ടെത്തിയോ?'],
      ['Wir haben das Teil ausgetauscht.', 'We replaced the part.', 'ഞങ്ങൾ പാർട്ട് മാറ്റി.'],
      ['Er hat mich angerufen.', 'He called me.', 'അവൻ എന്നെ വിളിച്ചു.'],
    ],
    ex: [
      ['Ich habe das ___.', ['gemacht', 'machen', 'macht'], 'I did that.'],
      ['Wir ___ den Sensor getestet.', ['haben', 'sind', 'hat'], 'We tested the sensor.'],
      ['Hast du die Maschine ___?', ['repariert', 'gerepariert', 'reparieren'], 'Did you repair the machine?'],
      ['Er hat mir eine Nachricht ___.', ['geschrieben', 'geschreibt', 'schreibt'], 'He wrote me a message.'],
    ],
  },
  {
    id: 'a2-sein', level: 'A2', emoji: '🚶',
    title: { de: 'Perfekt mit sein', en: 'Past tense with sein', ml: 'ഭൂതകാലം (sein)' },
    explain: {
      en: 'Verbs of movement or change (gehen, fahren, kommen, bleiben, passieren, ausfallen) use sein instead of haben: Ich bin nach Hause gefahren.',
      ml: 'ചലനം അല്ലെങ്കിൽ മാറ്റം കാണിക്കുന്ന ക്രിയകൾ (gehen, fahren, kommen, bleiben, passieren, ausfallen) haben-ന് പകരം sein ഉപയോഗിക്കും: Ich bin nach Hause gefahren.',
    },
    examples: [
      ['Ich bin mit dem Zug gekommen.', 'I came by train.', 'ഞാൻ ട്രെയിനിൽ വന്നു.'],
      ['Was ist passiert?', 'What happened?', 'എന്താണ് സംഭവിച്ചത്?'],
      ['Die Anlage ist ausgefallen.', 'The line has broken down.', 'ലൈൻ നിന്നുപോയി.'],
      ['Wir sind lange geblieben.', 'We stayed a long time.', 'ഞങ്ങൾ ഏറെ നേരം നിന്നു.'],
    ],
    ex: [
      ['Ich ___ nach Berlin gefahren.', ['bin', 'habe', 'ist'], 'I went to Berlin.'],
      ['Was ___ passiert?', ['ist', 'hat', 'sind'], 'What happened?'],
      ['Wir ___ den Bericht geschrieben.', ['haben', 'sind', 'ist'], 'We wrote the report.'],
      ['Er ist zu spät ___.', ['gekommen', 'gekommt', 'kommen'], 'He came too late.'],
    ],
  },
  {
    id: 'a2-separable', level: 'A2', emoji: '✂️',
    title: { de: 'Trennbare Verben', en: 'Separable verbs', ml: 'പിരിയുന്ന ക്രിയകൾ' },
    explain: {
      en: 'Verbs like anrufen, abschalten, aufstehen, anfangen split: the prefix goes to the end. Ich rufe dich an. In the Perfekt, ge- goes in the middle: angerufen, abgeschaltet.',
      ml: 'anrufen, abschalten, aufstehen, anfangen പോലുള്ള ക്രിയകൾ പിരിയും: മുൻഭാഗം അവസാനത്തിലേക്ക്. Ich rufe dich an. Perfekt-ൽ ge- നടുവിൽ: angerufen, abgeschaltet.',
    },
    examples: [
      ['Ich rufe dich später an.', 'I’ll call you later.', 'ഞാൻ നിന്നെ പിന്നീട് വിളിക്കാം.'],
      ['Schalte bitte die Anlage ab.', 'Please switch off the line.', 'ദയവായി ലൈൻ ഓഫ് ചെയ്യൂ.'],
      ['Ich stehe um fünf Uhr auf.', 'I get up at five.', 'ഞാൻ അഞ്ച് മണിക്ക് എഴുന്നേൽക്കും.'],
      ['Wann fängt die Schicht an?', 'When does the shift start?', 'ഷിഫ്റ്റ് എപ്പോൾ തുടങ്ങും?'],
    ],
    ex: [
      ['Ich ___ dich morgen an.', ['rufe', 'anrufe', 'rufen'], 'I’ll call you tomorrow.'],
      ['Er schaltet die Maschine ___.', ['ab', 'auf', 'zu'], 'He switches the machine off.'],
      ['Ich habe ihn ___.', ['angerufen', 'geanrufen', 'anrufen'], 'I called him.'],
      ['Wann ___ du morgen auf?', ['stehst', 'aufstehst', 'steht'], 'When do you get up tomorrow?'],
    ],
  },
  {
    id: 'a2-dativ', level: 'A2', emoji: '🤝',
    title: { de: 'Dativ', en: 'Dative: dem, der, mit', ml: 'Dativ: dem, der' },
    explain: {
      en: 'After mit, bei, von, zu, nach, aus, seit and verbs like helfen, danken, gehören, use the dative: der → dem, die → der, das → dem, plural → den. zu dem = zum, zu der = zur, bei dem = beim.',
      ml: 'mit, bei, von, zu, nach, aus, seit എന്നിവയ്ക്കും helfen, danken, gehören പോലുള്ള ക്രിയകൾക്കും ശേഷം Dativ: der → dem, die → der, das → dem, ബഹുവചനം → den. zu dem = zum, zu der = zur.',
    },
    table: { head: ['', 'Nominativ', 'Dativ'], rows: [['masculine', 'der / ein', 'dem / einem'], ['feminine', 'die / eine', 'der / einer'], ['neuter', 'das / ein', 'dem / einem'], ['plural', 'die', 'den']] },
    examples: [
      ['Ich spreche mit dem Chef.', 'I’m talking to the boss.', 'ഞാൻ മേലധികാരിയോട് സംസാരിക്കുന്നു.'],
      ['Kannst du der Kollegin helfen?', 'Can you help the colleague?', 'സഹപ്രവർത്തകയെ സഹായിക്കാമോ?'],
      ['Ich fahre mit dem Bus zur Arbeit.', 'I go to work by bus.', 'ഞാൻ ബസിൽ ജോലിക്ക് പോകുന്നു.'],
      ['Das Werkzeug gehört mir.', 'The tool belongs to me.', 'ആ ഉപകരണം എന്റേതാണ്.'],
    ],
    ex: [
      ['Ich arbeite mit ___ Kollegen. (der Kollege)', ['dem', 'den', 'der'], 'I work with the colleague.'],
      ['Hilf bitte ___ Frau.', ['der', 'die', 'dem'], 'Please help the woman.'],
      ['Wir fahren ___ Arbeit. (die Arbeit)', ['zur', 'zum', 'zu die'], 'We go to work.'],
      ['Ich komme aus ___ Halle drei.', ['der', 'die', 'dem'], 'I’m coming from hall three.'],
    ],
  },
  {
    id: 'a2-weil', level: 'A2', emoji: '🔚',
    title: { de: 'weil, dass, ob, wenn', en: 'because, that — verb to the end', ml: 'കാരണം, എന്ന് — ക്രിയ അവസാനം' },
    explain: {
      en: 'After weil (because), dass (that), ob (whether) and wenn (if/when), the verb goes to the END of that part of the sentence: …, weil der Zug Verspätung hat.',
      ml: 'weil (കാരണം), dass (എന്ന്), ob (ആണോ എന്ന്), wenn (എങ്കിൽ) എന്നിവയ്ക്ക് ശേഷം ക്രിയ ആ ഭാഗത്തിന്റെ അവസാനം: …, weil der Zug Verspätung hat.',
    },
    examples: [
      ['Ich komme später, weil der Zug Verspätung hat.', 'I’m coming later because the train is delayed.', 'ട്രെയിൻ വൈകിയതിനാൽ ഞാൻ വൈകി വരും.'],
      ['Ich glaube, dass der Sensor kaputt ist.', 'I think the sensor is broken.', 'സെൻസർ കേടാണെന്ന് എനിക്ക് തോന്നുന്നു.'],
      ['Weißt du, ob die Anlage läuft?', 'Do you know if the line is running?', 'ലൈൻ പ്രവർത്തിക്കുന്നുണ്ടോ എന്ന് അറിയാമോ?'],
      ['Sag mir Bescheid, wenn du fertig bist.', 'Let me know when you’re done.', 'കഴിയുമ്പോൾ എന്നെ അറിയിക്കൂ.'],
    ],
    ex: [
      ['Ich komme nicht, ___', ['weil ich krank bin.', 'weil ich bin krank.', 'weil bin ich krank.'], 'I’m not coming because I’m sick.'],
      ['Ich denke, dass die Maschine wieder ___.', ['läuft', 'laufen', 'läufst'], 'I think the machine is running again.'],
      ['Ich weiß nicht, ___ er heute kommt.', ['ob', 'dass', 'weil'], 'I don’t know if he’s coming today.'],
      ['Er sagt, dass er keine Zeit ___.', ['hat', 'haben', 'hast'], 'He says he has no time.'],
    ],
  },
  {
    id: 'a2-compare', level: 'A2', emoji: '📈',
    title: { de: 'Vergleiche', en: 'Comparing: better, best', ml: 'താരതമ്യം' },
    explain: {
      en: 'Add -er to compare and am …-sten for “the most”: schnell → schneller → am schnellsten. Short words often get an umlaut: groß → größer, alt → älter. Irregular: gut → besser → am besten; viel → mehr → am meisten. “than” = als.',
      ml: 'താരതമ്യം: -er; ഏറ്റവും: am …-sten. schnell → schneller → am schnellsten. ചെറിയ വാക്കുകൾക്ക് umlaut: groß → größer. ക്രമരഹിതം: gut → besser → am besten; viel → mehr → am meisten. “…നേക്കാൾ” = als.',
    },
    examples: [
      ['Die neue Maschine ist schneller als die alte.', 'The new machine is faster than the old one.', 'പുതിയ മെഷീൻ പഴയതിനേക്കാൾ വേഗതയുള്ളതാണ്.'],
      ['Heute geht es mir besser.', 'I feel better today.', 'ഇന്ന് എനിക്ക് കൂടുതൽ സുഖമുണ്ട്.'],
      ['Sicherheit ist am wichtigsten.', 'Safety is the most important.', 'സുരക്ഷയാണ് ഏറ്റവും പ്രധാനം.'],
      ['Wir brauchen mehr Zeit.', 'We need more time.', 'ഞങ്ങൾക്ക് കൂടുതൽ സമയം വേണം.'],
    ],
    ex: [
      ['Halle 2 ist ___ als Halle 1.', ['größer', 'großer', 'am größten'], 'Hall 2 is bigger than hall 1.'],
      ['Dein Deutsch ist jetzt viel ___!', ['besser', 'guter', 'gutter'], 'Your German is much better now!'],
      ['Wer arbeitet am ___?', ['schnellsten', 'schneller', 'schnell'], 'Who works the fastest?'],
      ['Er ist älter ___ ich.', ['als', 'wie', 'dann'], 'He is older than me.'],
    ],
  },
  {
    id: 'a2-reflexive', level: 'A2', emoji: '🪞',
    title: { de: 'Reflexive Verben', en: 'Reflexive verbs: sich', ml: 'sich ക്രിയകൾ' },
    explain: {
      en: 'Some verbs need a reflexive pronoun: mich, dich, sich, uns, euch, sich. Ich kümmere mich darum. Ich freue mich. Beeil dich!',
      ml: 'ചില ക്രിയകൾക്ക് sich വേണം: mich, dich, sich, uns, euch, sich. Ich kümmere mich darum (ഞാൻ നോക്കിക്കോളാം). Beeil dich! (വേഗം!)',
    },
    examples: [
      ['Ich kümmere mich um die Maschine.', 'I’ll take care of the machine.', 'മെഷീൻ ഞാൻ നോക്കിക്കോളാം.'],
      ['Wir treffen uns um acht.', 'We’re meeting at eight.', 'നമ്മൾ എട്ടിന് കാണാം.'],
      ['Beeil dich, der Zug kommt!', 'Hurry up, the train is coming!', 'വേഗം വാ, ട്രെയിൻ വരുന്നു!'],
      ['Ich freue mich auf das Wochenende.', 'I’m looking forward to the weekend.', 'വാരാന്ത്യത്തിനായി ഞാൻ കാത്തിരിക്കുന്നു.'],
    ],
    ex: [
      ['Ich kümmere ___ darum.', ['mich', 'dich', 'sich'], 'I’ll take care of it.'],
      ['Wir treffen ___ in der Kantine.', ['uns', 'euch', 'sich'], 'We’re meeting in the canteen.'],
      ['Er meldet ___ krank.', ['sich', 'ihn', 'mich'], 'He calls in sick.'],
      ['Beeil ___!', ['dich', 'mich', 'sich'], 'Hurry up!'],
    ],
  },

  // ---------------- B1 ----------------
  {
    id: 'b1-praet', level: 'B1', emoji: '📜',
    title: { de: 'Präteritum', en: 'Simple past: war, hatte, musste', ml: 'Präteritum: war, hatte' },
    explain: {
      en: 'For sein, haben and the modal verbs, Germans usually use the simple past, even in speech: ich war, ich hatte, ich musste, ich konnte, ich wollte.',
      ml: 'sein, haben, modal ക്രിയകൾക്ക് സംസാരത്തിലും Präteritum ആണ് പതിവ്: ich war (ആയിരുന്നു), ich hatte (ഉണ്ടായിരുന്നു), ich musste (ചെയ്യേണ്ടിവന്നു), ich konnte (കഴിഞ്ഞു).',
    },
    table: tbl(['', 'sein', 'haben', 'müssen', 'können'], [
      ['war', 'warst', 'war', 'waren', 'wart', 'waren'],
      ['hatte', 'hattest', 'hatte', 'hatten', 'hattet', 'hatten'],
      ['musste', 'musstest', 'musste', 'mussten', 'musstet', 'mussten'],
      ['konnte', 'konntest', 'konnte', 'konnten', 'konntet', 'konnten'],
    ]),
    examples: [
      ['Gestern war ich krank.', 'Yesterday I was sick.', 'ഇന്നലെ എനിക്ക് സുഖമില്ലായിരുന്നു.'],
      ['Wir hatten viel zu tun.', 'We had a lot to do.', 'ഞങ്ങൾക്ക് ധാരാളം ജോലി ഉണ്ടായിരുന്നു.'],
      ['Ich musste die Anlage stoppen.', 'I had to stop the line.', 'എനിക്ക് ലൈൻ നിർത്തേണ്ടിവന്നു.'],
      ['Er konnte nicht kommen.', 'He couldn’t come.', 'അവന് വരാൻ കഴിഞ്ഞില്ല.'],
    ],
    ex: [
      ['Gestern ___ ich in Berlin.', ['war', 'bin', 'hatte'], 'Yesterday I was in Berlin.'],
      ['Wir ___ ein Problem mit dem Roboter.', ['hatten', 'haben', 'hatte'], 'We had a problem with the robot.'],
      ['Ich ___ länger bleiben.', ['musste', 'muss', 'müsste'], 'I had to stay longer.'],
      ['___ du gestern arbeiten?', ['Musstest', 'Musst', 'Musste'], 'Did you have to work yesterday?'],
    ],
  },
  {
    id: 'b1-als-wenn', level: 'B1', emoji: '🕰️',
    title: { de: 'als, wenn, obwohl', en: 'when, if, although', ml: 'എപ്പോൾ, എങ്കിൽ, എങ്കിലും' },
    explain: {
      en: 'als = when (one time in the past). wenn = when/if (present, future or repeated). obwohl = although. All send the verb to the end. If the sentence starts with this part, the main verb comes straight after the comma.',
      ml: 'als = കഴിഞ്ഞകാലത്ത് ഒരു തവണ. wenn = എപ്പോൾ/എങ്കിൽ (ഇപ്പോൾ, ഭാവി, ആവർത്തനം). obwohl = എങ്കിലും. ഇവയ്ക്ക് ശേഷം ക്രിയ അവസാനം. വാക്യം ഈ ഭാഗം കൊണ്ട് തുടങ്ങിയാൽ കോമയ്ക്ക് ശേഷം ഉടനെ പ്രധാന ക്രിയ.',
    },
    examples: [
      ['Als ich nach Deutschland kam, konnte ich kein Deutsch.', 'When I came to Germany, I couldn’t speak German.', 'ജർമ്മനിയിൽ വന്നപ്പോൾ എനിക്ക് ജർമ്മൻ അറിയില്ലായിരുന്നു.'],
      ['Wenn die Maschine steht, rufe ich dich an.', 'If the machine stops, I’ll call you.', 'മെഷീൻ നിന്നാൽ ഞാൻ നിന്നെ വിളിക്കാം.'],
      ['Obwohl ich müde bin, arbeite ich weiter.', 'Although I’m tired, I keep working.', 'ക്ഷീണമുണ്ടെങ്കിലും ഞാൻ ജോലി തുടരുന്നു.'],
      ['Immer wenn es regnet, kommt der Bus zu spät.', 'Whenever it rains, the bus is late.', 'മഴ പെയ്യുമ്പോഴെല്ലാം ബസ് വൈകും.'],
    ],
    ex: [
      ['___ ich ein Kind war, wohnte ich in Kochi.', ['Als', 'Wenn', 'Obwohl'], 'When I was a child, I lived in Kochi.'],
      ['___ du Zeit hast, hilf mir bitte.', ['Wenn', 'Als', 'Obwohl'], 'If you have time, please help me.'],
      ['___ es spät ist, arbeiten wir weiter.', ['Obwohl', 'Wenn', 'Als'], 'Although it’s late, we keep working.'],
      ['Choose the correct sentence.', ['Wenn ich fertig bin, schreibe ich dir.', 'Wenn ich fertig bin, ich schreibe dir.', 'Wenn ich bin fertig, schreibe ich dir.'], 'When I’m done, I’ll message you.'],
    ],
  },
  {
    id: 'b1-relativ', level: 'B1', emoji: '🔗',
    title: { de: 'Relativsätze', en: 'Relative clauses: who, which', ml: 'Relativsätze' },
    explain: {
      en: 'Use der/die/das to add information about a noun, with the verb at the end: Der Kollege, der neben mir arbeitet, ist nett. The word matches the noun’s gender and its role in the clause: den for a masculine object, dem for dative.',
      ml: 'ഒരു നാമത്തെക്കുറിച്ച് കൂടുതൽ പറയാൻ der/die/das, ക്രിയ അവസാനം: Der Kollege, der neben mir arbeitet, ist nett (എന്റെ അടുത്ത് ജോലി ചെയ്യുന്ന സഹപ്രവർത്തകൻ നല്ലവനാണ്).',
    },
    examples: [
      ['Das ist die Maschine, die oft ausfällt.', 'That’s the machine that often breaks down.', 'പലപ്പോഴും തകരാറിലാകുന്ന മെഷീൻ അതാണ്.'],
      ['Der Kollege, der neben mir arbeitet, ist sehr nett.', 'The colleague who works next to me is very nice.', 'എന്റെ അടുത്ത് ജോലി ചെയ്യുന്ന സഹപ്രവർത്തകൻ വളരെ നല്ലവനാണ്.'],
      ['Das Teil, das wir bestellt haben, ist da.', 'The part we ordered has arrived.', 'ഞങ്ങൾ ഓർഡർ ചെയ്ത പാർട്ട് എത്തി.'],
      ['Der Techniker, den du angerufen hast, kommt gleich.', 'The technician you called is coming soon.', 'നീ വിളിച്ച ടെക്നീഷ്യൻ ഉടനെ വരും.'],
    ],
    ex: [
      ['Die Maschine, ___ kaputt ist, steht in Halle 3.', ['die', 'der', 'das'], 'The machine that is broken is in hall 3.'],
      ['Der Roboter, ___ neu ist, läuft gut.', ['der', 'die', 'den'], 'The robot, which is new, runs well.'],
      ['Das Werkzeug, ___ ich brauche, ist weg.', ['das', 'die', 'den'], 'The tool I need is gone.'],
      ['Der Mann, ___ ich angerufen habe, ist mein Chef.', ['den', 'der', 'dem'], 'The man I called is my boss.'],
    ],
  },
  {
    id: 'b1-k2', level: 'B1', emoji: '🙏',
    title: { de: 'Konjunktiv II', en: 'Polite & wishes: würde, könnte, hätte', ml: 'മര്യാദ & ആഗ്രഹം' },
    explain: {
      en: 'Konjunktiv II makes you sound polite and talks about wishes or unreal situations: Könnten Sie mir helfen? Ich hätte gern… Ich würde gern… Wenn ich mehr Zeit hätte, würde ich mehr lernen.',
      ml: 'Konjunktiv II മര്യാദയോടെ സംസാരിക്കാനും ആഗ്രഹങ്ങൾ പറയാനും: Könnten Sie mir helfen? (സഹായിക്കാമോ?) Ich hätte gern… (എനിക്ക് … വേണം). Wenn ich mehr Zeit hätte, würde ich mehr lernen (സമയമുണ്ടായിരുന്നെങ്കിൽ…).',
    },
    examples: [
      ['Könnten Sie das bitte wiederholen?', 'Could you please repeat that?', 'ദയവായി അത് ഒന്നുകൂടി പറയാമോ?'],
      ['Ich hätte gern einen Termin.', 'I’d like an appointment.', 'എനിക്ക് ഒരു അപ്പോയിന്റ്മെന്റ് വേണം.'],
      ['Ich würde gern in der Frühschicht arbeiten.', 'I would like to work the early shift.', 'രാവിലത്തെ ഷിഫ്റ്റിൽ ജോലി ചെയ്യാൻ എനിക്ക് ആഗ്രഹമുണ്ട്.'],
      ['Wenn ich Zeit hätte, würde ich helfen.', 'If I had time, I would help.', 'സമയമുണ്ടായിരുന്നെങ്കിൽ ഞാൻ സഹായിക്കുമായിരുന്നു.'],
    ],
    ex: [
      ['___ Sie mir bitte helfen?', ['Könnten', 'Konnten', 'Kann'], 'Could you help me, please?'],
      ['Ich ___ gern einen Kaffee.', ['hätte', 'hatte', 'habt'], 'I’d like a coffee.'],
      ['Wenn ich mehr Geld hätte, ___ ich ein Auto kaufen.', ['würde', 'werde', 'wurde'], 'If I had more money, I would buy a car.'],
      ['An deiner Stelle ___ ich zum Arzt gehen.', ['würde', 'werde', 'will'], 'If I were you, I would go to the doctor.'],
    ],
  },
  {
    id: 'b1-passiv', level: 'B1', emoji: '🏗️',
    title: { de: 'Passiv', en: 'Passive: wird repariert', ml: 'Passiv' },
    explain: {
      en: 'Use the passive when the action matters more than the person: werden + past participle at the end. Die Maschine wird repariert (present). Die Maschine wurde repariert (past). Very common in factories and manuals.',
      ml: 'ആര് ചെയ്യുന്നു എന്നതിനേക്കാൾ പ്രവൃത്തി പ്രധാനമാകുമ്പോൾ Passiv: werden + past participle അവസാനം. Die Maschine wird repariert (റിപ്പയർ ചെയ്യുന്നു). Die Maschine wurde repariert (റിപ്പയർ ചെയ്തു). ഫാക്ടറികളിൽ വളരെ സാധാരണം.',
    },
    examples: [
      ['Die Maschine wird gerade repariert.', 'The machine is being repaired right now.', 'മെഷീൻ ഇപ്പോൾ റിപ്പയർ ചെയ്യുകയാണ്.'],
      ['Die Teile werden morgen geliefert.', 'The parts will be delivered tomorrow.', 'പാർട്ടുകൾ നാളെ എത്തിക്കും.'],
      ['Der Fehler wurde gestern gefunden.', 'The error was found yesterday.', 'എറർ ഇന്നലെ കണ്ടെത്തി.'],
      ['Hier wird nicht geraucht.', 'There’s no smoking here.', 'ഇവിടെ പുകവലി പാടില്ല.'],
    ],
    ex: [
      ['Die Anlage ___ jeden Montag gewartet.', ['wird', 'werden', 'ist'], 'The line is serviced every Monday.'],
      ['Die Autos ___ in Halle 5 lackiert.', ['werden', 'wird', 'wurde'], 'The cars are painted in hall 5.'],
      ['Der Sensor wurde gestern ___.', ['getauscht', 'tauschen', 'tauscht'], 'The sensor was replaced yesterday.'],
      ['Das Problem ___ letzte Woche gelöst.', ['wurde', 'wird', 'würde'], 'The problem was solved last week.'],
    ],
  },
  {
    id: 'b1-connect', level: 'B1', emoji: '🧷',
    title: { de: 'deshalb, trotzdem, außerdem', en: 'so, still, also', ml: 'അതുകൊണ്ട്, എന്നിട്ടും, കൂടാതെ' },
    explain: {
      en: 'These connectors take position 1, so the verb comes right after them: …, deshalb bin ich zu spät. deshalb = so/that’s why, trotzdem = still/anyway, außerdem = also/besides.',
      ml: 'ഈ വാക്കുകൾ ഒന്നാം സ്ഥാനത്ത് വരും, ഉടനെ ക്രിയ: …, deshalb bin ich zu spät. deshalb = അതുകൊണ്ട്, trotzdem = എന്നിട്ടും, außerdem = കൂടാതെ.',
    },
    examples: [
      ['Der Zug hatte Verspätung, deshalb bin ich zu spät.', 'The train was late, that’s why I’m late.', 'ട്രെയിൻ വൈകി, അതുകൊണ്ട് ഞാൻ വൈകി.'],
      ['Ich bin müde, trotzdem mache ich weiter.', 'I’m tired, but I’ll keep going anyway.', 'ക്ഷീണമുണ്ട്, എന്നിട്ടും ഞാൻ തുടരും.'],
      ['Die Arbeit ist interessant, außerdem ist das Team super.', 'The work is interesting, and the team is great too.', 'ജോലി രസകരമാണ്, കൂടാതെ ടീമും സൂപ്പറാണ്.'],
      ['Die Anlage steht, deshalb müssen wir warten.', 'The line is down, so we have to wait.', 'ലൈൻ നിന്നു, അതുകൊണ്ട് നമ്മൾ കാത്തിരിക്കണം.'],
    ],
    ex: [
      ['Ich war krank, deshalb ___ nicht gekommen.', ['bin ich', 'ich bin', 'ich habe'], 'I was sick, so I didn’t come.'],
      ['Es ist kalt, ___ trage ich keine Jacke.', ['trotzdem', 'deshalb', 'außerdem'], 'It’s cold, but I’m still not wearing a jacket.'],
      ['Ich spreche Englisch, ___ lerne ich Deutsch.', ['außerdem', 'trotzdem', 'deshalb'], 'I speak English, and I’m also learning German.'],
      ['Die Maschine ist alt, ___ geht sie oft kaputt.', ['deshalb', 'trotzdem', 'obwohl'], 'The machine is old, so it often breaks.'],
    ],
  },
  {
    id: 'b1-zu', level: 'B1', emoji: '🎯',
    title: { de: 'um … zu, zu + Infinitiv, Futur', en: 'in order to, to + verb, future', ml: 'വേണ്ടി, ഭാവി' },
    explain: {
      en: 'um … zu = in order to: Ich lerne Deutsch, um im Job weiterzukommen. After verbs like versuchen, vergessen, anfangen, Lust haben: zu + verb at the end (separable: anzurufen). Future: werden + infinitive at the end.',
      ml: 'um … zu = …ക്കാൻ വേണ്ടി: Ich lerne Deutsch, um im Job weiterzukommen. versuchen, vergessen, anfangen എന്നിവയ്ക്ക് ശേഷം zu + ക്രിയ അവസാനം (anzurufen). ഭാവി: werden + ക്രിയ അവസാനം.',
    },
    examples: [
      ['Ich lerne Deutsch, um im Job weiterzukommen.', 'I’m learning German to get ahead at work.', 'ജോലിയിൽ മുന്നേറാൻ ഞാൻ ജർമ്മൻ പഠിക്കുന്നു.'],
      ['Vergiss nicht, die Anlage abzuschalten!', 'Don’t forget to switch off the line!', 'ലൈൻ ഓഫ് ചെയ്യാൻ മറക്കരുത്!'],
      ['Ich versuche, jeden Tag zu üben.', 'I try to practise every day.', 'എല്ലാ ദിവസവും പരിശീലിക്കാൻ ഞാൻ ശ്രമിക്കുന്നു.'],
      ['Ich werde nächstes Jahr die B2-Prüfung machen.', 'I will take the B2 exam next year.', 'അടുത്ത വർഷം ഞാൻ B2 പരീക്ഷ എഴുതും.'],
    ],
    ex: [
      ['Ich spare Geld, ___ ein Auto zu kaufen.', ['um', 'für', 'zu'], 'I’m saving money to buy a car.'],
      ['Vergiss nicht, mich ___.', ['anzurufen', 'zu anrufen', 'anrufen'], 'Don’t forget to call me.'],
      ['Ich habe keine Lust, heute ___ arbeiten.', ['zu', 'um', 'für'], 'I don’t feel like working today.'],
      ['Morgen ___ ich länger arbeiten.', ['werde', 'wird', 'wurde'], 'Tomorrow I will work longer.'],
    ],
  },

  // ---------------- B2 ----------------
  {
    id: 'b2-passiv', level: 'B2', emoji: '🛠️',
    title: { de: 'Passiv mit Modalverben & Perfekt', en: 'Passive with modals & in the past', ml: 'Passiv (വിപുലം)' },
    explain: {
      en: 'Modal + participle + werden at the end: Die Anlage muss gewartet werden. Perfekt passive: ist … worden: Die Maschine ist repariert worden. Typical in instructions, reports and safety rules.',
      ml: 'Modal + participle + werden അവസാനം: Die Anlage muss gewartet werden (മെയിന്റനൻസ് ചെയ്യണം). Perfekt Passiv: ist … worden: Die Maschine ist repariert worden. നിർദ്ദേശങ്ങളിലും റിപ്പോർട്ടുകളിലും സാധാരണം.',
    },
    examples: [
      ['Die Anlage muss sofort abgeschaltet werden.', 'The line must be switched off immediately.', 'ലൈൻ ഉടനെ ഓഫ് ചെയ്യണം.'],
      ['Das Teil kann nicht repariert werden.', 'The part can’t be repaired.', 'ആ പാർട്ട് റിപ്പയർ ചെയ്യാൻ കഴിയില്ല.'],
      ['Der Fehler ist schon behoben worden.', 'The fault has already been fixed.', 'തകരാർ ഇതിനകം പരിഹരിച്ചു.'],
      ['Die Maschine sollte jede Woche überprüft werden.', 'The machine should be checked every week.', 'മെഷീൻ എല്ലാ ആഴ്ചയും പരിശോധിക്കണം.'],
    ],
    ex: [
      ['Die Anlage muss gewartet ___.', ['werden', 'worden', 'wird'], 'The line must be serviced.'],
      ['Der Sensor ist gestern getauscht ___.', ['worden', 'werden', 'geworden'], 'The sensor was replaced yesterday.'],
      ['Das Problem kann schnell gelöst ___.', ['werden', 'wird', 'worden'], 'The problem can be solved quickly.'],
      ['Die Teile sind noch nicht geliefert ___.', ['worden', 'werden', 'geworden'], 'The parts haven’t been delivered yet.'],
    ],
  },
  {
    id: 'b2-k2past', level: 'B2', emoji: '💭',
    title: { de: 'Konjunktiv II der Vergangenheit', en: 'Unreal past: would have', ml: 'സംഭവിക്കാത്ത ഭൂതകാലം' },
    explain: {
      en: 'For things that did NOT happen (regret, criticism): hätte/wäre + participle. Wenn ich das gewusst hätte, wäre ich früher gekommen. With modals: Ich hätte anrufen sollen (I should have called).',
      ml: 'സംഭവിക്കാത്ത കാര്യങ്ങൾ (ഖേദം, വിമർശനം): hätte/wäre + participle. Wenn ich das gewusst hätte, wäre ich früher gekommen (അറിഞ്ഞിരുന്നെങ്കിൽ നേരത്തെ വരുമായിരുന്നു). Ich hätte anrufen sollen (വിളിക്കേണ്ടതായിരുന്നു).',
    },
    examples: [
      ['Wenn ich das gewusst hätte, wäre ich früher gekommen.', 'If I had known that, I would have come earlier.', 'അത് അറിഞ്ഞിരുന്നെങ്കിൽ ഞാൻ നേരത്തെ വരുമായിരുന്നു.'],
      ['Wir hätten die Maschine früher warten sollen.', 'We should have serviced the machine earlier.', 'നമ്മൾ മെഷീൻ നേരത്തെ മെയിന്റനൻസ് ചെയ്യേണ്ടതായിരുന്നു.'],
      ['Ohne deine Hilfe hätte ich das nicht geschafft.', 'Without your help I wouldn’t have managed.', 'നിന്റെ സഹായമില്ലാതെ എനിക്ക് അത് കഴിയുമായിരുന്നില്ല.'],
      ['Fast wäre die Anlage ausgefallen.', 'The line almost broke down.', 'ലൈൻ ഏകദേശം നിന്നുപോകുമായിരുന്നു.'],
    ],
    ex: [
      ['Wenn ich Zeit gehabt ___, hätte ich geholfen.', ['hätte', 'wäre', 'würde'], 'If I had had time, I would have helped.'],
      ['Wenn der Zug pünktlich gewesen wäre, ___ ich nicht zu spät gekommen.', ['wäre', 'hätte', 'würde'], 'If the train had been on time, I wouldn’t have been late.'],
      ['Du ___ mich anrufen sollen!', ['hättest', 'würdest', 'wärst'], 'You should have called me!'],
      ['Ohne Schutzbrille ___ das gefährlich gewesen.', ['wäre', 'hätte', 'würde'], 'Without safety glasses that would have been dangerous.'],
    ],
  },
  {
    id: 'b2-genitiv', level: 'B2', emoji: '🏛️',
    title: { de: 'Genitiv & Präpositionen', en: 'Genitive: wegen, während, trotz', ml: 'Genitiv' },
    explain: {
      en: 'The genitive shows belonging and follows formal prepositions: wegen (because of), während (during), trotz (despite), aufgrund, innerhalb. der/das → des (+ -s/-es), die and plural → der.',
      ml: 'Genitiv ഉടമസ്ഥത കാണിക്കും, wegen (കാരണം), während (സമയത്ത്), trotz (ഉണ്ടായിട്ടും), aufgrund, innerhalb എന്നിവയ്ക്ക് ശേഷം. der/das → des (+ -s/-es), die/ബഹുവചനം → der.',
    },
    examples: [
      ['Wegen des Stillstands mussten wir warten.', 'Because of the downtime we had to wait.', 'ഡൗൺടൈം കാരണം ഞങ്ങൾക്ക് കാത്തിരിക്കേണ്ടിവന്നു.'],
      ['Während der Schicht ist das Handy verboten.', 'Phones are not allowed during the shift.', 'ഷിഫ്റ്റ് സമയത്ത് ഫോൺ പാടില്ല.'],
      ['Trotz des Regens sind alle gekommen.', 'Despite the rain, everyone came.', 'മഴയുണ്ടായിട്ടും എല്ലാവരും വന്നു.'],
      ['Das ist das Werkzeug des Kollegen.', 'That’s the colleague’s tool.', 'അത് സഹപ്രവർത്തകന്റെ ഉപകരണമാണ്.'],
    ],
    ex: [
      ['Wegen ___ Fehlers steht die Anlage.', ['des', 'der', 'dem'], 'Because of the error the line is down.'],
      ['Während ___ Pause trinke ich Kaffee.', ['der', 'die', 'des'], 'During the break I drink coffee.'],
      ['Trotz ___ Problems haben wir das Ziel erreicht.', ['des', 'dem', 'das'], 'Despite the problem we reached the target.'],
      ['Innerhalb ___ Woche muss der Bericht fertig sein.', ['einer', 'eine', 'einem'], 'The report must be done within a week.'],
    ],
  },
  {
    id: 'b2-paired', level: 'B2', emoji: '⚖️',
    title: { de: 'Zweiteilige Konnektoren', en: 'both…and, either…or, the more…', ml: 'ഇരട്ട ബന്ധകങ്ങൾ' },
    explain: {
      en: 'sowohl … als auch (both … and), entweder … oder (either … or), weder … noch (neither … nor), nicht nur … sondern auch (not only … but also), je … desto (the more … the more).',
      ml: 'sowohl … als auch (…യും …യും), entweder … oder (ഒന്നുകിൽ … അല്ലെങ്കിൽ), weder … noch (…യുമില്ല …യുമില്ല), nicht nur … sondern auch (…മാത്രമല്ല …ഉം), je … desto (എത്ര … അത്രയും).',
    },
    examples: [
      ['Ich spreche sowohl Englisch als auch Malayalam.', 'I speak both English and Malayalam.', 'എനിക്ക് ഇംഗ്ലീഷും മലയാളവും സംസാരിക്കാം.'],
      ['Entweder wir reparieren es heute oder morgen früh.', 'Either we fix it today or tomorrow morning.', 'ഒന്നുകിൽ ഇന്ന്, അല്ലെങ്കിൽ നാളെ രാവിലെ നമ്മൾ ഇത് ശരിയാക്കും.'],
      ['Je mehr ich übe, desto besser spreche ich.', 'The more I practise, the better I speak.', 'എത്ര കൂടുതൽ പരിശീലിക്കുന്നോ അത്രയും നന്നായി ഞാൻ സംസാരിക്കും.'],
      ['Er hat weder angerufen noch geschrieben.', 'He neither called nor wrote.', 'അവൻ വിളിച്ചുമില്ല, എഴുതിയുമില്ല.'],
    ],
    ex: [
      ['Ich brauche sowohl Handschuhe ___ eine Schutzbrille.', ['als auch', 'oder', 'noch'], 'I need both gloves and safety glasses.'],
      ['Entweder du kommst mit, ___ du bleibst hier.', ['oder', 'noch', 'sondern'], 'Either you come along or you stay here.'],
      ['Je länger ich hier lebe, ___ besser verstehe ich alles.', ['desto', 'als', 'dann'], 'The longer I live here, the better I understand everything.'],
      ['Das ist nicht nur schnell, ___ auch sicher.', ['sondern', 'aber', 'oder'], 'It’s not only fast but also safe.'],
    ],
  },
  {
    id: 'b2-nominal', level: 'B2', emoji: '📋',
    title: { de: 'Nominalstil', en: 'Work language: nouns from verbs', ml: 'ഔപചാരിക ജോലി ഭാഷ' },
    explain: {
      en: 'Formal and technical German often turns verbs into nouns: reparieren → die Reparatur, prüfen → die Prüfung, liefern → die Lieferung. You’ll see it in emails, instructions and signs: Nach der Reparatur… Bei Störungen… Zur Sicherheit…',
      ml: 'ഔപചാരിക, സാങ്കേതിക ജർമ്മനിൽ ക്രിയകളെ നാമങ്ങളാക്കും: reparieren → die Reparatur, prüfen → die Prüfung, liefern → die Lieferung. ഇമെയിലുകളിലും നിർദ്ദേശങ്ങളിലും: Nach der Reparatur… (റിപ്പയറിന് ശേഷം) Bei Störungen… (തകരാറുണ്ടായാൽ)',
    },
    examples: [
      ['Nach der Reparatur läuft die Maschine wieder.', 'After the repair the machine runs again.', 'റിപ്പയറിന് ശേഷം മെഷീൻ വീണ്ടും പ്രവർത്തിക്കുന്നു.'],
      ['Bei Störungen bitte sofort den Schichtleiter informieren.', 'In case of faults, inform the shift leader immediately.', 'തകരാറുണ്ടായാൽ ഉടനെ ഷിഫ്റ്റ് ലീഡറെ അറിയിക്കുക.'],
      ['Die Lieferung der Ersatzteile verzögert sich.', 'The delivery of the spare parts is delayed.', 'സ്പെയർ പാർട്ടുകളുടെ ഡെലിവറി വൈകുന്നു.'],
      ['Zur Sicherheit tragen wir Schutzbrillen.', 'For safety we wear safety glasses.', 'സുരക്ഷയ്ക്കായി ഞങ്ങൾ സുരക്ഷാ കണ്ണട ധരിക്കുന്നു.'],
    ],
    ex: [
      ['prüfen → die ___', ['Prüfung', 'Prüfe', 'Prüfen'], 'checking / inspection'],
      ['Nach der ___ ist alles sauber. (reinigen)', ['Reinigung', 'Reinig', 'Reinige'], 'After the cleaning everything is clean.'],
      ['liefern → die ___', ['Lieferung', 'Liefer', 'Liefert'], 'delivery'],
      ['___ Störungen bitte den Notschalter drücken.', ['Bei', 'Mit', 'Für'], 'In case of faults, press the emergency switch.'],
    ],
  },
  {
    id: 'b2-indirect', level: 'B2', emoji: '🗞️',
    title: { de: 'Indirekte Rede', en: 'Reporting speech (Konjunktiv I)', ml: 'പരോക്ഷ സംഭാഷണം' },
    explain: {
      en: 'Reports, news and official emails use Konjunktiv I to say what someone else said: er sei, er habe, er komme. In everyday speech, Germans often just use dass + normal verb.',
      ml: 'റിപ്പോർട്ടുകളിലും വാർത്തകളിലും മറ്റൊരാൾ പറഞ്ഞത് പറയാൻ Konjunktiv I: er sei, er habe, er komme. ദിവസേനയുള്ള സംസാരത്തിൽ പലപ്പോഴും dass + സാധാരണ ക്രിയ മതി.',
    },
    examples: [
      ['Der Techniker sagt, die Anlage sei defekt.', 'The technician says the line is faulty.', 'ലൈൻ കേടാണെന്ന് ടെക്നീഷ്യൻ പറയുന്നു.'],
      ['Er meinte, er habe keine Zeit.', 'He said he had no time.', 'തനിക്ക് സമയമില്ലെന്ന് അവൻ പറഞ്ഞു.'],
      ['Sie sagt, dass sie morgen kommt.', 'She says she’s coming tomorrow.', 'നാളെ വരുമെന്ന് അവൾ പറയുന്നു.'],
      ['Laut Bericht sei der Sensor schuld.', 'According to the report, the sensor is to blame.', 'റിപ്പോർട്ട് പ്രകാരം സെൻസറാണ് കാരണം.'],
    ],
    ex: [
      ['Er sagt, er ___ krank. (Konjunktiv I)', ['sei', 'seid', 'sein'], 'He says he is sick.'],
      ['Sie meint, sie ___ keine Zeit. (Konjunktiv I)', ['habe', 'haben', 'habt'], 'She says she has no time.'],
      ['Er behauptet, er ___ alles kontrolliert.', ['habe', 'haben', 'habt'], 'He claims he checked everything.'],
      ['Laut Bericht ___ die Maschine überhitzt.', ['sei', 'seid', 'bin'], 'According to the report the machine overheated.'],
    ],
  },
  {
    id: 'b2-opinion', level: 'B2', emoji: '🗣️',
    title: { de: 'Meinung & Diskussion', en: 'Giving your opinion in meetings', ml: 'അഭിപ്രായം പറയൽ' },
    explain: {
      en: 'At B2 you need to discuss and argue: Meiner Meinung nach… (verb comes next!), Ich bin der Ansicht, dass…, Einerseits… andererseits…, Da stimme ich zu. / Da bin ich anderer Meinung.',
      ml: 'B2-യിൽ ചർച്ച ചെയ്യാനും വാദിക്കാനും കഴിയണം: Meiner Meinung nach… (എന്റെ അഭിപ്രായത്തിൽ — ഉടനെ ക്രിയ!), Ich bin der Ansicht, dass…, Einerseits… andererseits… (ഒരു വശത്ത്… മറുവശത്ത്), Da stimme ich zu (ഞാൻ യോജിക്കുന്നു).',
    },
    examples: [
      ['Meiner Meinung nach sollten wir die Wartung vorziehen.', 'In my opinion we should bring the maintenance forward.', 'എന്റെ അഭിപ്രായത്തിൽ നമ്മൾ മെയിന്റനൻസ് നേരത്തെയാക്കണം.'],
      ['Einerseits spart das Zeit, andererseits kostet es mehr.', 'On the one hand it saves time, on the other it costs more.', 'ഒരു വശത്ത് ഇത് സമയം ലാഭിക്കും, മറുവശത്ത് ചെലവ് കൂടും.'],
      ['Da stimme ich dir voll zu.', 'I completely agree with you.', 'ഞാൻ നിന്നോട് പൂർണ്ണമായി യോജിക്കുന്നു.'],
      ['Da bin ich anderer Meinung, weil das zu gefährlich ist.', 'I disagree, because it’s too dangerous.', 'എനിക്ക് വേറെ അഭിപ്രായമാണ്, കാരണം അത് വളരെ അപകടകരമാണ്.'],
    ],
    ex: [
      ['Meiner Meinung nach ___ das eine gute Idee.', ['ist', 'sein', 'es ist'], 'In my opinion that’s a good idea.'],
      ['Ich bin der Ansicht, dass wir mehr Personal ___.', ['brauchen', 'braucht', 'brauche'], 'I believe we need more staff.'],
      ['Einerseits ist es teuer, ___ ist es sicher.', ['andererseits', 'einerseits', 'deshalb'], 'On the one hand it’s expensive, on the other it’s safe.'],
      ['Da stimme ich dir ___.', ['zu', 'an', 'auf'], 'I agree with you.'],
    ],
  },
];

export const LEVELS_ORDER = ['A1', 'A2', 'B1', 'B2'];
export const unitById = Object.fromEntries(UNITS.map((u) => [u.id, u]));
export const unitsOf = (level) => UNITS.filter((u) => u.level === level);
