import { Trans } from './store.jsx';
import { PlayButtons } from './components.jsx';

// [emoji, title EN, title ML, explanation EN, explanation ML, examples: [German, meaning EN, meaning ML]]
const TRICKS = [
  ['🇮🇳', 'Malayalam already helps you', 'മലയാളം ഇതിനകം സഹായിക്കുന്നു',
    'Malayalam puts the verb at the END — German often does too (with modal verbs, past tense and after weil/dass). If a German sentence feels strange in English, think of it in Malayalam order!',
    'മലയാളത്തിൽ ക്രിയ അവസാനമാണ് — ജർമ്മനിലും പലപ്പോഴും അങ്ങനെ തന്നെ (modal ക്രിയകൾ, ഭൂതകാലം, weil/dass). ഇംഗ്ലീഷിൽ വിചിത്രമായി തോന്നുന്ന വാക്യം മലയാള ക്രമത്തിൽ ചിന്തിക്കൂ!',
    [['Ich muss die Maschine reparieren.', 'I must the machine repair.', 'എനിക്ക് മെഷീൻ റിപ്പയർ ചെയ്യണം.'],
     ['Ich habe den Fehler gefunden.', 'I have the error found.', 'ഞാൻ എറർ കണ്ടെത്തി.'],
     ['…, weil der Zug Verspätung hat.', '…, because the train delay has.', '…, ട്രെയിൻ വൈകിയതുകൊണ്ട്.']]],
  ['🔤', 'Read German like Malayalam', 'മലയാളം പോലെ വായിക്കൂ',
    'Unlike English, German is read exactly as it is written. Learn these 8 rules once and you can read any word: ei = ഐ · ie = ഈ · eu/äu = ഓയ് · w = വ · v = ഫ · z = ട്സ · sch = ഷ · st/sp at the start = ഷ്ട/ഷ്പ.',
    'ഇംഗ്ലീഷ് പോലെയല്ല, ജർമ്മൻ എഴുതിയതുപോലെ തന്നെ വായിക്കും. ഈ 8 നിയമങ്ങൾ പഠിച്ചാൽ ഏത് വാക്കും വായിക്കാം: ei = ഐ · ie = ഈ · eu/äu = ഓയ് · w = വ · v = ഫ · z = ട്സ · sch = ഷ · തുടക്കത്തിൽ st/sp = ഷ്ട/ഷ്പ.',
    [['mein · Bier · neu', 'my · beer · new', 'മൈൻ · ബീർ · നോയ്'],
     ['Wasser · Vater · Zeit', 'water · father · time', 'വാസർ · ഫാറ്റർ · ട്സൈറ്റ്'],
     ['Schule · Stopp · Sport', 'school · stop · sport', 'ഷൂലെ · ഷ്ടോപ്പ് · ഷ്പോർട്ട്']]],
  ['🇬🇧', 'English gives you free words', 'ഇംഗ്ലീഷ് സൗജന്യ വാക്കുകൾ തരും',
    'German and English are cousins. Many words are the same, and these letter swaps unlock hundreds more: German d = English th · z = t · ch = k/gh · pf = p · t = d.',
    'ജർമ്മനും ഇംഗ്ലീഷും ബന്ധുക്കളാണ്. പല വാക്കുകളും ഒരുപോലെ. ഈ അക്ഷര മാറ്റങ്ങൾ അറിഞ്ഞാൽ നൂറുകണക്കിന് വാക്കുകൾ ഊഹിക്കാം: d = th · z = t · ch = k/gh · pf = p · t = d.',
    [['danke · drei · das', 'thank · three · that', 'നന്ദി · മൂന്ന് · അത്'],
     ['zehn · Zeit · Herz', 'ten · time · heart', 'പത്ത് · സമയം · ഹൃദയം'],
     ['machen · Nacht · Apfel', 'make · night · apple', 'ചെയ്യുക · രാത്രി · ആപ്പിൾ']]],
  ['🚂', 'The verb is wagon number 2', 'ക്രിയ രണ്ടാമത്തെ ബോഗി',
    'Think of a sentence as a train. Whatever is in wagon 1 (I, today, at six…), the verb is always wagon 2.',
    'വാക്യം ഒരു ട്രെയിനാണെന്ന് കരുതൂ. ഒന്നാം ബോഗിയിൽ എന്തായാലും (ഞാൻ, ഇന്ന്, ആറ് മണിക്ക്…), ക്രിയ എപ്പോഴും രണ്ടാം ബോഗിയിൽ.',
    [['Ich arbeite heute.', 'I work today.', 'ഞാൻ ഇന്ന് ജോലി ചെയ്യുന്നു.'],
     ['Heute arbeite ich.', 'Today work I.', 'ഇന്ന് ഞാൻ ജോലി ചെയ്യുന്നു.'],
     ['Um sechs beginnt die Schicht.', 'At six starts the shift.', 'ആറ് മണിക്ക് ഷിഫ്റ്റ് തുടങ്ങും.']]],
  ['🦶', '“weil” and “dass” kick the verb to the end', '“weil”, “dass” ക്രിയയെ അവസാനത്തേക്ക് തള്ളും',
    'After weil (because), dass (that), wenn (if) and ob (whether), the verb jumps to the end — just like Malayalam.',
    'weil (കാരണം), dass (എന്ന്), wenn (എങ്കിൽ), ob (ആണോ എന്ന്) — ഇവയ്ക്ക് ശേഷം ക്രിയ അവസാനത്തേക്ക് — മലയാളം പോലെ തന്നെ.',
    [['Ich komme später, weil ich krank bin.', 'I come later, because I sick am.', 'എനിക്ക് സുഖമില്ലാത്തതുകൊണ്ട് ഞാൻ വൈകി വരും.'],
     ['Ich glaube, dass er Recht hat.', 'I think that he right has.', 'അവൻ പറഞ്ഞത് ശരിയാണെന്ന് ഞാൻ കരുതുന്നു.']]],
  ['🎨', 'Every noun has a colour', 'ഓരോ നാമത്തിനും ഒരു നിറം',
    'Learn every noun WITH its article and picture it in colour: der = blue, die = red, das = green. Easy rules: -ung, -heit, -keit → always die. -chen → always das. Days and months → der.',
    'ഓരോ നാമവും ആർട്ടിക്കിളിനൊപ്പം പഠിച്ച് നിറത്തിൽ സങ്കൽപ്പിക്കൂ: der = നീല, die = ചുവപ്പ്, das = പച്ച. -ung, -heit, -keit → എപ്പോഴും die. -chen → das. ദിവസങ്ങൾ, മാസങ്ങൾ → der.',
    [['die Wartung · die Störung · die Lösung', 'maintenance · fault · solution', 'മെയിന്റനൻസ് · തകരാർ · പരിഹാരം'],
     ['das Brötchen · das Mädchen', 'bread roll · girl', 'ബൺ · പെൺകുട്ടി'],
     ['der Montag · der Januar', 'Monday · January', 'തിങ്കൾ · ജനുവരി']]],
  ['🧱', 'Long words are just LEGO', 'നീണ്ട വാക്കുകൾ LEGO പോലെ',
    'German glues small words together. Don’t panic at long words — break them into pieces. The LAST piece decides the meaning and the article.',
    'ജർമ്മൻ ചെറിയ വാക്കുകൾ ഒട്ടിച്ച് ചേർക്കും. നീണ്ട വാക്ക് കണ്ട് പേടിക്കേണ്ട — കഷണങ്ങളാക്കൂ. അവസാനത്തെ കഷണമാണ് അർത്ഥവും ആർട്ടിക്കിളും തീരുമാനിക്കുന്നത്.',
    [['Fahr·karten·automat', 'travel · ticket · machine = ticket machine', 'യാത്ര · ടിക്കറ്റ് · മെഷീൻ = ടിക്കറ്റ് മെഷീൻ'],
     ['Hand·schuhe', 'hand · shoes = gloves', 'കൈ · ഷൂസ് = കൈയുറ'],
     ['Kranken·wagen', 'sick people · car = ambulance', 'രോഗികൾ · വണ്ടി = ആംബുലൻസ്']]],
  ['🗣️', 'Talk to yourself all day', 'ദിവസം മുഴുവൻ സ്വയം സംസാരിക്കൂ',
    'Say what you are doing, in German, quietly: at home, on the bus, at work. It is free speaking practice, many times a day.',
    'ചെയ്യുന്നത് ജർമ്മനിൽ പതുക്കെ പറയൂ: വീട്ടിൽ, ബസിൽ, ജോലിസ്ഥലത്ത്. ദിവസം പല തവണ സൗജന്യ സംസാര പരിശീലനം.',
    [['Ich öffne die Tür.', 'I’m opening the door.', 'ഞാൻ വാതിൽ തുറക്കുന്നു.'],
     ['Ich nehme das Werkzeug.', 'I’m taking the tool.', 'ഞാൻ ഉപകരണം എടുക്കുന്നു.'],
     ['Ich warte auf den Bus.', 'I’m waiting for the bus.', 'ഞാൻ ബസിനായി കാത്തിരിക്കുന്നു.']]],
  ['🏠', 'Put labels on your home · phone in German', 'വീട്ടിൽ ലേബലുകൾ · ഫോൺ ജർമ്മനിൽ',
    'Stick notes on things at home (der Kühlschrank, die Tür…) — you read them 20 times a day. And switch your phone language to German: you already know where everything is.',
    'വീട്ടിലെ സാധനങ്ങളിൽ സ്റ്റിക്കർ ഒട്ടിക്കൂ (der Kühlschrank, die Tür…) — ദിവസം 20 തവണ വായിക്കും. ഫോണിന്റെ ഭാഷ ജർമ്മനാക്കൂ: എല്ലാം എവിടെയാണെന്ന് ഇതിനകം അറിയാം.',
    [['der Kühlschrank · die Tür · das Fenster', 'fridge · door · window', 'ഫ്രിഡ്ജ് · വാതിൽ · ജനൽ'],
     ['Einstellungen · Nachrichten · Kamera', 'Settings · Messages · Camera', 'സെറ്റിംഗ്സ് · മെസേജുകൾ · ക്യാമറ']]],
  ['✅', 'The 3 – 2 – 1 rule', '3 – 2 – 1 നിയമം',
    'Every day: learn 3 new phrases, review 2 minutes in the app, use 1 phrase with a real person. Small, but every day — that is how you get fluent.',
    'എല്ലാ ദിവസവും: 3 പുതിയ വാക്യങ്ങൾ പഠിക്കൂ, ആപ്പിൽ 2 മിനിറ്റ് ആവർത്തിക്കൂ, 1 വാക്യം ഒരു യഥാർത്ഥ ആളോട് പറയൂ. ചെറുത്, പക്ഷേ എല്ലാ ദിവസവും — അങ്ങനെയാണ് ഒഴുക്കോടെ സംസാരിക്കാൻ പഠിക്കുന്നത്.',
    [['Ich übe jeden Tag ein bisschen.', 'I practise a little every day.', 'ഞാൻ എല്ലാ ദിവസവും കുറച്ച് പരിശീലിക്കുന്നു.']]],
];

export function EasyTricks() {
  return (
    <>
      <a className="back" href="#/">← Home</a>
      <h1>💡 10 easy tricks <small lang="ml">പഠനം എളുപ്പമാക്കാൻ 10 സൂത്രങ്ങൾ</small></h1>
      <Trans
        className="small muted"
        en="Simple shortcuts for Malayalam and English speakers. Tap 🔊 to hear every example."
        ml="മലയാളവും ഇംഗ്ലീഷും അറിയുന്നവർക്കുള്ള എളുപ്പവഴികൾ. ഓരോ ഉദാഹരണവും കേൾക്കാൻ 🔊 അമർത്തൂ."
      />
      <div className="stack">
        {TRICKS.map(([emoji, en, ml, body, bodyMl, examples], i) => (
          <section key={en} className="card trick-card">
            <div className="trick-head">
              <span className="trick-num">{i + 1}</span>
              <span className="trick-emoji">{emoji}</span>
              <div className="grow">
                <h3>{en}</h3>
                <div className="small muted" lang="ml">{ml}</div>
              </div>
            </div>
            <Trans en={body} ml={bodyMl} className="small" />
            <div className="trick-examples">
              {examples.map(([de, exEn, exMl]) => (
                <div key={de} className="word-row">
                  <div className="grow">
                    <div className="de" lang="de">{de}</div>
                    <Trans en={exEn} ml={exMl} className="small" />
                  </div>
                  <PlayButtons text={de.replace(/ · /g, ', ').replace(/·/g, '')} small />
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
      <div className="cta-row">
        <a className="btn primary" href="#/today">▶ Today’s lesson</a>
        <a className="btn" href="#/memory">🧠 Memory methods</a>
        <a className="btn" href="#/games">🎮 Games</a>
      </div>
    </>
  );
}
