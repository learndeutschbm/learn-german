import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useStore, Trans } from './store.jsx';
import { scenarios, scenarioById, allPhrases, JOBS, GENDER_RULES, searchItems, deckItems } from './data.js';
import { PhraseCard, WordRow, PlayButtons } from './components.jsx';
import { dayIndex, stopSpeaking, ttsSupported, speak } from './lib.js';
import { shareApp } from './share.jsx';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// Topics the user cares about, in priority order.
export function myTopicIds(settings) {
  const job = JOBS.find((j) => j.id === settings.job);
  const ids = [...(settings.topics || []), ...(job ? job.topics : [])];
  return [...new Set(ids)].filter((id) => scenarioById[id]);
}

// ---------- Profile / onboarding ----------
export function ProfileEditor({ onDone, compact = false }) {
  const { settings, setSettings } = useStore();
  const [name, setName] = useState(settings.name || '');
  const [job, setJob] = useState(settings.job || '');
  const [topics, setTopics] = useState(settings.topics || []);

  const pickJob = (id) => {
    setJob(id);
    const j = JOBS.find((x) => x.id === id);
    if (j && topics.length === 0) setTopics(j.topics.slice(0, 2));
  };
  const toggle = (id) => setTopics((t) => (t.includes(id) ? t.filter((x) => x !== id) : [...t, id]));
  const save = () => {
    setSettings({ name: name.trim(), job, topics, onboarded: true });
    onDone?.();
  };

  return (
    <div className="profile">
      <label className="field">
        <span>Your name (optional) · നിങ്ങളുടെ പേര്</span>
        <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Arun" maxLength={30} />
      </label>

      <div className="field">
        <span>Your work · നിങ്ങളുടെ ജോലി</span>
        <div className="chips">
          {JOBS.map((j) => (
            <button key={j.id} className={`pick ${job === j.id ? 'on' : ''}`} onClick={() => pickJob(j.id)}>
              {j.emoji} {j.en}
              <small lang="ml">{j.ml}</small>
            </button>
          ))}
        </div>
      </div>

      <div className="field">
        <span>What do you want to learn? · എന്താണ് പഠിക്കേണ്ടത്?</span>
        <div className="chips">
          {scenarios.map((s) => (
            <button key={s.id} className={`pick small ${topics.includes(s.id) ? 'on' : ''}`} onClick={() => toggle(s.id)}>
              {s.emoji} {s.en}
            </button>
          ))}
        </div>
      </div>

      <button className="btn primary full" onClick={save}>
        {compact ? 'Save · സേവ്' : 'Start learning · തുടങ്ങാം 🚀'}
      </button>
    </div>
  );
}

export function Onboarding() {
  const { settings, setSettings } = useStore();
  if (settings.onboarded) return null;
  return createPortal(
    <div className="sheet-backdrop">
      <div className="sheet tall" role="dialog" aria-label="Welcome">
        <div className="welcome-head">
          <img src="/icon-192.png" alt="" width="48" height="48" />
          <div>
            <h3>Willkommen! 👋</h3>
            <div className="small muted">Let’s make this app yours. · ഈ ആപ്പ് നിങ്ങൾക്കായി ഒരുക്കാം.</div>
          </div>
        </div>
        <ProfileEditor />
        <button className="btn full ghost" onClick={() => setSettings({ onboarded: true })}>Skip for now</button>
      </div>
    </div>,
    document.body
  );
}

// ---------- Search ----------
export function SearchBox({ query, setQuery }) {
  return (
    <div className="search">
      <span>🔍</span>
      <input
        type="text"
        inputMode="search"
        enterKeyHint="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search: machine, ticket, മെഷീൻ, Zug…"
        aria-label="Search phrases and words"
      />
      {query && <button onClick={() => setQuery('')} aria-label="Clear">✕</button>}
    </div>
  );
}

export function SearchResults({ query }) {
  const results = searchItems(query, 25);
  if (query.trim().length < 2) return <p className="muted small center">Type at least 2 letters.</p>;
  if (!results.length)
    return (
      <div className="card center muted">
        No match for “{query}”. Try another word in English, Malayalam or German.
        <div lang="ml" className="small">മറ്റൊരു വാക്ക് ശ്രമിക്കൂ.</div>
      </div>
    );
  return (
    <div className="stack">
      <p className="small muted">{results.length} result{results.length === 1 ? '' : 's'}</p>
      {results.map((it) =>
        it.kind === 'phrase' ? (
          <PhraseCard key={it.id} item={it} showTopic />
        ) : (
          <div key={it.id} className="card list">
            <WordRow item={it} />
            <a className="link small" href={`#/lesson/${it.scenario}`}>Open topic →</a>
          </div>
        )
      )}
    </div>
  );
}

// ---------- Use it today ----------
export function TodayCard() {
  const { settings, progress, toggleLearned } = useStore();
  const ids = myTopicIds(settings);
  const pool = (ids.length ? ids.flatMap((id) => scenarioById[id].phrases) : allPhrases).filter((p) => !p.de.includes('…'));
  const start = (dayIndex() * 3) % pool.length;
  const picks = [0, 1, 2].map((k) => pool[(start + k * 7) % pool.length]).filter((v, i, a) => a.indexOf(v) === i);
  return (
    <section className="card today">
      <div className="eyebrow">🎯 Use these today · ഇന്ന് ഇവ ഉപയോഗിക്കൂ</div>
      <Trans
        className="small muted"
        en="Say each one to a real person today. Using it for real is the strongest way to remember."
        ml="ഇന്ന് ഓരോന്നും ഒരാളോട് പറയൂ. യഥാർത്ഥത്തിൽ ഉപയോഗിക്കുന്നതാണ് ഓർമ്മയിൽ നിൽക്കാനുള്ള ഏറ്റവും നല്ല വഴി."
      />
      {picks.map((p) => {
        const used = !!progress.learned[p.id];
        return (
          <div key={p.id} className={`today-row ${used ? 'done' : ''}`}>
            <button className={`check ${used ? 'on' : ''}`} onClick={() => toggleLearned(p.id)} aria-label="I used it">✓</button>
            <div className="grow">
              <div className="de" lang="de">{p.de}</div>
              <Trans en={p.en} ml={p.ml} className="small" />
            </div>
            <PlayButtons text={p.de} small />
          </div>
        );
      })}
    </section>
  );
}

// ---------- Share card ----------
export function ShareCard() {
  return (
    <div className="card share-card">
      <div className="share-emoji">🤝</div>
      <div className="grow">
        <b>Learn together</b>
        <div className="small muted">Send the app to friends and colleagues.</div>
        <div className="small muted" lang="ml">സുഹൃത്തുക്കൾക്ക് ഷെയർ ചെയ്യൂ — ഒരുമിച്ച് പഠിക്കാം!</div>
      </div>
      <button className="btn primary" onClick={shareApp}>↗ Share</button>
    </div>
  );
}

// ---------- Saved ----------
export function Saved() {
  const { progress } = useStore();
  const items = deckItems('favs', progress.favs || {}, progress.custom || []);
  const phrases = items.filter((i) => i.kind === 'phrase');
  const words = items.filter((i) => i.kind === 'word');
  return (
    <>
      <a className="back" href="#/practice">← Practice</a>
      <h1>⭐ My saved phrases <small lang="ml">ഞാൻ സേവ് ചെയ്തവ</small></h1>
      {!items.length ? (
        <div className="card center muted">
          Tap <b>☆ Save</b> on any phrase or word to collect it here.
          <div lang="ml" className="small">ഏത് വാക്യത്തിലും <b>☆ Save</b> അമർത്തിയാൽ ഇവിടെ വരും.</div>
        </div>
      ) : (
        <>
          <div className="cta-row">
            <a className="btn primary" href="#/cards/favs">🃏 Flashcards</a>
            <a className="btn" href="#/listen/favs">🎧 Listen & repeat</a>
            <a className="btn" href="#/quiz/favs">❓ Quiz</a>
          </div>
          <div className="stack" style={{ marginTop: 14 }}>
            {phrases.map((p) => <PhraseCard key={p.id} item={p} showTopic />)}
          </div>
          {words.length > 0 && (
            <div className="card list">
              {words.map((w) => <WordRow key={w.id} item={w} />)}
            </div>
          )}
        </>
      )}
    </>
  );
}

// ---------- Hands-free listen & repeat ----------
export function ListenRepeat({ deck }) {
  const { progress, settings, recordPractice } = useStore();
  const items = deckItems(deck, progress.favs || {}, progress.custom || []).filter((i) => !i.de.includes('…'));
  const [running, setRunning] = useState(false);
  const [idx, setIdx] = useState(0);
  const [phase, setPhase] = useState('');
  const [withMeaning, setWithMeaning] = useState(true);
  const [gap, setGap] = useState(1.5);
  const stopRef = useRef(false);
  const title = deck === 'all' ? 'All topics' : deck === 'top' ? '🔥 Must-know' : deck === 'favs' ? '⭐ Saved' : deck === 'mine' ? '✍️ My phrases' : `${scenarioById[deck]?.emoji} ${scenarioById[deck]?.en}`;

  useEffect(() => () => { stopRef.current = true; stopSpeaking(); }, []);

  const run = async (from) => {
    stopRef.current = false;
    setRunning(true);
    const opts = { voiceName: settings.voice };
    for (let i = from; i < items.length; i++) {
      if (stopRef.current) break;
      const it = items[i];
      setIdx(i);
      if (withMeaning && settings.lang !== 'ml') {
        setPhase('meaning');
        await speak(it.en, { lang: 'en-US', rate: 1 });
        await wait(500);
      }
      if (stopRef.current) break;
      setPhase('listen');
      await speak(it.de, { ...opts, rate: Math.max(0.5, settings.rate * 0.75) });
      if (stopRef.current) break;
      setPhase('repeat');
      await wait(gap * 1000 + it.de.length * 70);
      if (stopRef.current) break;
      setPhase('again');
      await speak(it.de, { ...opts, rate: settings.rate });
      if (stopRef.current) break;
      setPhase('repeat');
      await wait(gap * 1000 + it.de.length * 70);
      recordPractice();
    }
    setRunning(false);
    setPhase('');
  };
  const stop = () => {
    stopRef.current = true;
    stopSpeaking();
    setRunning(false);
    setPhase('');
  };

  const it = items[idx];
  return (
    <>
      <a className="back" href="#/practice">← Practice</a>
      <h1>🎧 Listen & repeat <small lang="ml">കേട്ട് ആവർത്തിക്കൂ</small></h1>
      <Trans
        className="small muted"
        en="Hands-free practice for the train or your break. Listen, then say it out loud in the pause. Keep the screen on."
        ml="ട്രെയിനിലോ ബ്രേക്കിലോ കൈ ഉപയോഗിക്കാതെ പരിശീലിക്കാം. കേൾക്കൂ, ഇടവേളയിൽ ഉറക്കെ പറയൂ. സ്ക്രീൻ ഓണാക്കി വയ്ക്കുക."
      />
      <div className="fc-top" style={{ marginTop: 10 }}>
        <span className="small muted">{title}</span>
        <span className="small muted">{items.length ? idx + 1 : 0} / {items.length}</span>
      </div>
      {!ttsSupported || !items.length ? (
        <div className="card center muted">{!items.length ? 'Nothing here yet.' : 'Audio is not supported in this browser.'}</div>
      ) : (
        <>
          <div className={`card listen-card ${phase}`}>
            <div className="phase">
              {phase === 'repeat' ? '🗣️ Your turn — say it! · ഇനി നിങ്ങൾ പറയൂ!' : phase === 'listen' || phase === 'again' ? '👂 Listen · കേൾക്കൂ' : phase === 'meaning' ? '💭 Meaning · അർത്ഥം' : 'Ready · തയ്യാർ'}
            </div>
            <div className="de big" lang="de">{it.de}</div>
            {settings.pron && it.pron && <div className="pron" lang="ml">🗣️ {it.pron}</div>}
            <Trans en={it.en} ml={it.ml} />
          </div>
          <div className="cta-row">
            {running ? (
              <button className="btn" onClick={stop}>■ Stop</button>
            ) : (
              <>
                <button className="btn primary" onClick={() => run(idx >= items.length - 1 ? 0 : idx)}>▶ {idx ? 'Continue' : 'Start'}</button>
                {idx > 0 && <button className="btn" onClick={() => { setIdx(0); run(0); }}>↺ From start</button>}
              </>
            )}
          </div>
          <div className="card">
            <label className="switch">
              <input type="checkbox" checked={withMeaning} onChange={(e) => setWithMeaning(e.target.checked)} disabled={running} />
              <span>Say the English meaning first · ആദ്യം ഇംഗ്ലീഷ് അർത്ഥം പറയുക</span>
            </label>
            <label className="field">
              <span>Pause to repeat: {gap.toFixed(1)} s</span>
              <input type="range" min="0.5" max="4" step="0.5" value={gap} onChange={(e) => setGap(Number(e.target.value))} disabled={running} />
            </label>
          </div>
        </>
      )}
    </>
  );
}

// ---------- Memory guide ----------
const TIPS = [
  ['🔁', 'Review just before you forget', 'Your brain forgets fast: most of a new word is gone in 1–2 days. Reviewing after 1, 3, 7, 14 and 30 days moves it to long-term memory. The flashcards do this for you — just clear your due cards every day.', 'പുതിയ വാക്ക് 1–2 ദിവസത്തിനുള്ളിൽ മറക്കും. 1, 3, 7, 14, 30 ദിവസങ്ങൾക്ക് ശേഷം ആവർത്തിച്ചാൽ ദീർഘകാല ഓർമ്മയിലേക്ക് പോകും. ഫ്ലാഷ്‌കാർഡുകൾ ഇത് തനിയെ ചെയ്യും — ദിവസവും due കാർഡുകൾ തീർക്കൂ.'],
  ['🗣️', 'Say it out loud (shadowing)', 'Listen, then copy the exact sound and melody straight away. Your mouth remembers what your eyes forget. Use 🎧 Listen & repeat on the train.', 'കേട്ട ഉടനെ അതേ ശബ്ദത്തിലും താളത്തിലും ഉറക്കെ ആവർത്തിക്കൂ. കണ്ണ് മറക്കുന്നത് വായ ഓർക്കും. ട്രെയിനിൽ 🎧 Listen & repeat ഉപയോഗിക്കൂ.'],
  ['🧩', 'Learn whole phrases, not single words', '“Ich schaue mir das an” is one block = “I’ll take a look”. Phrases come out faster when you need them at work.', '“Ich schaue mir das an” ഒറ്റ കഷണമായി പഠിക്കൂ = “ഞാൻ നോക്കാം”. ജോലിസ്ഥലത്ത് വേഗം പറയാൻ കഴിയും.'],
  ['🧠', 'Make a funny picture or sound-alike', 'Link the sound to the meaning: “kaputt” → it went “put!” and broke. The sillier the picture, the better it sticks. Look for 🧠 Memory trick under words.', 'ശബ്ദത്തെ അർത്ഥവുമായി ബന്ധിപ്പിക്കൂ: “kaputt” → “പുട്ട്!” എന്ന് കേടായി. ചിത്രം എത്ര തമാശയാണോ അത്രയും ഓർമ്മയിൽ നിൽക്കും. വാക്കുകൾക്ക് താഴെ 🧠 നോക്കൂ.'],
  ['🎨', 'Give each gender a colour', 'Always learn the word WITH der/die/das. Picture der-words in blue, die-words in red, das-words in green: a blue Zug, a red Maschine, a green Bett.', 'വാക്ക് എപ്പോഴും der/die/das-നൊപ്പം പഠിക്കൂ. der = നീല, die = ചുവപ്പ്, das = പച്ച: നീല Zug, ചുവന്ന Maschine, പച്ച Bett.'],
  ['🎯', 'Use 3 phrases at work today', 'Real use beats any app. Pick the 3 phrases on the home screen and say them to a colleague. Even one try makes a strong memory.', 'ഏത് ആപ്പിനേക്കാളും നല്ലത് യഥാർത്ഥ ഉപയോഗമാണ്. ഹോം സ്ക്രീനിലെ 3 വാക്യങ്ങൾ ഇന്ന് ഒരു സഹപ്രവർത്തകനോട് പറയൂ.'],
  ['📍', 'Connect phrases to places', 'Learn train phrases on the train, machine phrases near the machine. Your brain links the words to the place and recalls them there.', 'ട്രെയിൻ വാക്യങ്ങൾ ട്രെയിനിലും മെഷീൻ വാക്യങ്ങൾ മെഷീന്റെ അടുത്തും പഠിക്കൂ. സ്ഥലം കാണുമ്പോൾ വാക്കുകൾ ഓർമ്മ വരും.'],
  ['😴', 'Review before sleep', 'Your brain saves memories while you sleep. A quick 5-minute review in the evening + a check in the morning works very well.', 'ഉറങ്ങുമ്പോഴാണ് തലച്ചോർ ഓർമ്മകൾ സേവ് ചെയ്യുന്നത്. രാത്രി 5 മിനിറ്റ് ആവർത്തനം + രാവിലെ ഒരു ചെക്ക് വളരെ നല്ലതാണ്.'],
  ['👫', 'Teach someone', 'Share a phrase on WhatsApp and explain it to a friend. Explaining is one of the best ways to remember.', 'ഒരു വാക്യം WhatsApp-ൽ ഷെയർ ചെയ്ത് സുഹൃത്തിന് വിശദീകരിക്കൂ. പഠിപ്പിക്കുന്നതാണ് ഓർക്കാനുള്ള നല്ല വഴി.'],
  ['🏰', 'Memory palace', 'Put each new phrase at a spot on your daily route (bed, door, bus stop, factory gate, locker…) and imagine a crazy picture there. To recall, walk the route in your head. Try it: Games → Memory palace.', 'ഓരോ പുതിയ വാക്യവും ദിവസേനയുള്ള വഴിയിലെ ഒരു സ്ഥലത്ത് (കട്ടിൽ, വാതിൽ, ബസ് സ്റ്റോപ്പ്, ഗേറ്റ്, ലോക്കർ…) വച്ച് ഒരു വിചിത്ര ചിത്രം സങ്കൽപ്പിക്കൂ. ഓർക്കാൻ മനസ്സിൽ ആ വഴിയിലൂടെ നടക്കൂ. Games → Memory palace.'],
  ['✋', 'Test yourself — don’t just re-read', 'Trying to remember, even if you fail, builds memory much more than reading again. That’s why every game asks first and shows the answer after.', 'വീണ്ടും വായിക്കുന്നതിനേക്കാൾ ഓർമ്മിച്ചെടുക്കാൻ ശ്രമിക്കുന്നതാണ് (തെറ്റിയാലും) ഓർമ്മ ശക്തിപ്പെടുത്തുന്നത്. അതുകൊണ്ടാണ് കളികൾ ആദ്യം ചോദിക്കുന്നത്.'],
  ['🔀', 'Mix topics', 'Practising different topics mixed together is harder, but you remember much longer. Use “Must-know” or “All topics” in the games.', 'വിഷയങ്ങൾ കലർത്തി പരിശീലിക്കുന്നത് പ്രയാസമാണ്, പക്ഷേ ഏറെക്കാലം ഓർമ്മയിൽ നിൽക്കും. കളികളിൽ “Must-know” അല്ലെങ്കിൽ “All topics” ഉപയോഗിക്കൂ.'],
  ['🔤', 'Use word families', 'Learn one root and get many words: fahren (drive) → Fahrer (driver), Fahrkarte (ticket), abfahren (depart), Abfahrt (departure).', 'ഒരു മൂലവാക്ക് പഠിച്ചാൽ പല വാക്കുകൾ കിട്ടും: fahren (ഓടിക്കുക) → Fahrer (ഡ്രൈവർ), Fahrkarte (ടിക്കറ്റ്), abfahren (പുറപ്പെടുക), Abfahrt (പുറപ്പെടൽ).'],
  ['⏱️', 'Little and often', '10 minutes every day is better than 2 hours on Sunday. Keep your 🔥 streak alive.', 'ഞായറാഴ്ച 2 മണിക്കൂറിനേക്കാൾ നല്ലത് ദിവസവും 10 മിനിറ്റാണ്. നിങ്ങളുടെ 🔥 സ്ട്രീക്ക് നിലനിർത്തൂ.'],
];

export function MemoryGuide() {
  return (
    <>
      <a className="back" href="#/">← Home</a>
      <h1>🧠 How to never forget <small lang="ml">ഒരിക്കലും മറക്കാതിരിക്കാൻ</small></h1>
      <div className="stack">
        {TIPS.map(([emoji, en, enBody, mlBody]) => (
          <div key={en} className="card tip-card">
            <div className="tip-emoji">{emoji}</div>
            <div className="grow">
              <h3>{en}</h3>
              <Trans en={enBody} ml={mlBody} className="small" />
            </div>
          </div>
        ))}
      </div>
      <h2 className="section-title">der / die / das — easy rules <small lang="ml">എളുപ്പ നിയമങ്ങൾ</small></h2>
      <div className="card">
        {GENDER_RULES.map((r) => (
          <div key={r.en} className="rule">
            <Trans en={r.en} ml={r.ml} className="small" />
          </div>
        ))}
      </div>
      <div className="cta-row">
        <a className="btn primary" href="#/cards/all">🃏 Start flashcards</a>
        <a className="btn" href="#/listen/all">🎧 Listen & repeat</a>
        <a className="btn" href="#/games">🎮 Memory games</a>
        <a className="btn" href="#/tricks">💡 10 easy tricks</a>
        <a className="btn" href="#/palace/top">🏰 Memory palace</a>
      </div>
    </>
  );
}
