import { useMemo, useState } from 'react';
import { useStore, Trans } from './store.jsx';
import { allPhrases, deckItems } from './data.js';
import { PlayButtons, ProgressBar } from './components.jsx';
import { sample } from './lib.js';
import { DeckPicker } from './games2.jsx';

// Places along a typical day — the "route" of the memory palace.
const PLACES = [
  { emoji: '🛏️', en: 'Your bed', ml: 'നിങ്ങളുടെ കട്ടിൽ', scene: { en: 'You wake up and the phrase is written in huge letters on your ceiling.', ml: 'ഉണരുമ്പോൾ വാക്യം മേൽക്കൂരയിൽ വലിയ അക്ഷരങ്ങളിൽ എഴുതിയിരിക്കുന്നു.' } },
  { emoji: '🚪', en: 'Your front door', ml: 'വീടിന്റെ വാതിൽ', scene: { en: 'Your door shouts the phrase at you when you open it.', ml: 'തുറക്കുമ്പോൾ വാതിൽ നിങ്ങളോട് ഈ വാക്യം ഉറക്കെ വിളിച്ചുപറയുന്നു.' } },
  { emoji: '🚌', en: 'The bus stop', ml: 'ബസ് സ്റ്റോപ്പ്', scene: { en: 'A giant elephant at the bus stop is singing the phrase.', ml: 'ബസ് സ്റ്റോപ്പിൽ ഒരു വലിയ ആന ഈ വാക്യം പാടുന്നു.' } },
  { emoji: '🏭', en: 'The factory gate', ml: 'ഫാക്ടറി ഗേറ്റ്', scene: { en: 'The security guard only lets you in if you say the phrase.', ml: 'ഈ വാക്യം പറഞ്ഞാൽ മാത്രമേ സെക്യൂരിറ്റി നിങ്ങളെ അകത്ത് കയറ്റൂ.' } },
  { emoji: '🗄️', en: 'Your locker', ml: 'നിങ്ങളുടെ ലോക്കർ', scene: { en: 'Your locker is full of colourful balloons, each showing the phrase.', ml: 'ലോക്കർ നിറയെ ബലൂണുകൾ, ഓരോന്നിലും ഈ വാക്യം.' } },
  { emoji: '⚙️', en: 'Your machine', ml: 'നിങ്ങളുടെ മെഷീൻ', scene: { en: 'The machine stops and its screen flashes the phrase in red.', ml: 'മെഷീൻ നിൽക്കുന്നു, സ്ക്രീനിൽ ഈ വാക്യം ചുവപ്പിൽ മിന്നുന്നു.' } },
  { emoji: '🍽️', en: 'The canteen', ml: 'കാന്റീൻ', scene: { en: 'Your lunch plate has the phrase written in curry sauce.', ml: 'ഉച്ചഭക്ഷണ പ്ലേറ്റിൽ കറി കൊണ്ട് ഈ വാക്യം എഴുതിയിരിക്കുന്നു.' } },
];

export function MemoryPalace({ deck }) {
  const { progress, settings, say, review, recordPractice } = useStore();
  const items = useMemo(() => {
    const list = deckItems(deck, progress.favs || {}, progress.custom || []).filter((i) => i.kind === 'phrase' && !i.de.includes('…'));
    const fresh = list.filter((i) => !progress.srs[i.id]);
    return sample(fresh.length >= PLACES.length ? fresh : list.length >= PLACES.length ? list : allPhrases, PLACES.length);
  }, [deck]); // eslint-disable-line react-hooks/exhaustive-deps
  const [phase, setPhase] = useState('intro'); // intro | build | walk | done
  const [i, setI] = useState(0);
  const [shown, setShown] = useState(false);
  const [knew, setKnew] = useState(0);

  const place = PLACES[i];
  const it = items[i];

  if (phase === 'intro') {
    return (
      <>
        <a className="back" href="#/games">← Games</a>
        <h1>🏰 Memory palace <small lang="ml">ഓർമ്മ കൊട്ടാരം</small></h1>
        <DeckPicker deck={deck} base="#/palace" />
        <div className="card">
          <Trans
            en="Memory champions use this method. Your brain remembers PLACES very well. You put each new phrase at a place on your daily route — bed, door, bus stop, factory gate, locker, machine, canteen — and imagine a crazy picture. Later, you just walk the route in your head and the phrases come back."
            ml="ഓർമ്മ ചാമ്പ്യന്മാർ ഉപയോഗിക്കുന്ന രീതി. തലച്ചോർ സ്ഥലങ്ങൾ വളരെ നന്നായി ഓർക്കും. ദിവസേനയുള്ള വഴിയിലെ ഓരോ സ്ഥലത്തും — കട്ടിൽ, വാതിൽ, ബസ് സ്റ്റോപ്പ്, ഫാക്ടറി ഗേറ്റ്, ലോക്കർ, മെഷീൻ, കാന്റീൻ — ഒരു പുതിയ വാക്യം വയ്ക്കൂ, ഒരു വിചിത്ര ചിത്രം സങ്കൽപ്പിക്കൂ. പിന്നീട് മനസ്സിൽ ആ വഴിയിലൂടെ നടന്നാൽ വാക്യങ്ങൾ ഓർമ്മ വരും."
          />
          <div className="route">
            {PLACES.map((p, k) => (
              <span key={k} className="route-step">{p.emoji}{k < PLACES.length - 1 && <i>→</i>}</span>
            ))}
          </div>
          <button className="btn primary full" onClick={() => { setPhase('build'); setI(0); say(items[0].de); }}>▶ Build my palace (7 phrases)</button>
        </div>
      </>
    );
  }

  if (phase === 'build') {
    return (
      <>
        <a className="back" href="#/games">← Games</a>
        <div className="fc-top"><span className="small muted">🏗️ Step 1: place the phrases · വാക്യങ്ങൾ വയ്ക്കൂ</span><span className="small muted">{i + 1}/{PLACES.length}</span></div>
        <ProgressBar value={i} max={PLACES.length} />
        <div className="card palace-card">
          <div className="palace-place">{place.emoji} {place.en} <span className="small muted" lang="ml">· {place.ml}</span></div>
          <div className="row">
            <div className="grow">
              <div className="de big" lang="de">{it.de}</div>
              {settings.pron && it.pron && <div className="pron" lang="ml">🗣️ {it.pron}</div>}
            </div>
            <PlayButtons text={it.de} />
          </div>
          <Trans en={it.en} ml={it.ml} />
          <div className="imagine">
            <b>🎬 Imagine · സങ്കൽപ്പിക്കൂ:</b>
            <Trans en={place.scene.en} ml={place.scene.ml} className="small" />
            <div className="small muted">Close your eyes for 5 seconds. Make it big, loud and funny. · 5 സെക്കൻഡ് കണ്ണടയ്ക്കൂ. വലുതും ഉച്ചത്തിലും തമാശയുമായി സങ്കൽപ്പിക്കൂ.</div>
          </div>
        </div>
        <button
          className="btn primary full"
          onClick={() => {
            if (i + 1 < PLACES.length) { setI(i + 1); say(items[i + 1].de); }
            else { setPhase('walk'); setI(0); setShown(false); }
          }}
        >
          {i + 1 < PLACES.length ? `Next place: ${PLACES[i + 1].emoji} ${PLACES[i + 1].en} →` : '🚶 Now walk the route →'}
        </button>
      </>
    );
  }

  if (phase === 'walk') {
    const grade = (ok) => {
      review(it.id, ok ? 'good' : 'again');
      if (ok) setKnew((k) => k + 1);
      recordPractice();
      if (i + 1 < PLACES.length) { setI(i + 1); setShown(false); }
      else setPhase('done');
    };
    return (
      <>
        <a className="back" href="#/games">← Games</a>
        <div className="fc-top"><span className="small muted">🚶 Step 2: walk and remember · നടന്ന് ഓർക്കൂ</span><span className="small muted">{i + 1}/{PLACES.length}</span></div>
        <ProgressBar value={i} max={PLACES.length} />
        <div className="card palace-card center">
          <div className="palace-big">{place.emoji}</div>
          <div className="palace-place">{place.en} <span className="small muted" lang="ml">· {place.ml}</span></div>
          {!shown ? (
            <>
              <p className="small muted">What phrase did you put here? Say it out loud. · ഇവിടെ ഏത് വാക്യമാണ് വച്ചത്? ഉറക്കെ പറയൂ.</p>
              <button className="btn primary" onClick={() => { setShown(true); say(it.de); }}>👀 Show</button>
            </>
          ) : (
            <>
              <div className="de big" lang="de">{it.de}</div>
              <Trans en={it.en} ml={it.ml} />
            </>
          )}
        </div>
        {shown && (
          <div className="grades two">
            <button className="btn again" onClick={() => grade(false)}>🔁 Forgot<small>മറന്നു</small></button>
            <button className="btn easy" onClick={() => grade(true)}>✅ Remembered<small>ഓർത്തു</small></button>
          </div>
        )}
      </>
    );
  }

  return (
    <>
      <a className="back" href="#/games">← Games</a>
      <div className="card center done cert">
        <div className="big-emoji">🏰</div>
        <h2>{knew} / {PLACES.length} remembered</h2>
        <Trans
          en="Tomorrow on your way to work, walk the route in your head again: bed → door → bus stop → gate → locker → machine → canteen."
          ml="നാളെ ജോലിക്ക് പോകുമ്പോൾ മനസ്സിൽ വീണ്ടും ഈ വഴിയിലൂടെ നടക്കൂ: കട്ടിൽ → വാതിൽ → ബസ് സ്റ്റോപ്പ് → ഗേറ്റ് → ലോക്കർ → മെഷീൻ → കാന്റീൻ."
        />
        <div className="cta-row">
          <button className="btn primary" onClick={() => { setPhase('walk'); setI(0); setShown(false); setKnew(0); }}>🚶 Walk again</button>
          <a className="btn" href="#/games">Games</a>
        </div>
      </div>
    </>
  );
}
