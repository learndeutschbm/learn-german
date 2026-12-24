import { useEffect, useMemo, useRef, useState } from 'react';
import { useStore, Trans } from './store.jsx';
import { allItems, allPhrases, allWords, deckItems, scenarios, scenarioById } from './data.js';
import { GENDER_RULES } from './data.js';
import { ProgressBar, GermanWord } from './components.jsx';
import { sample, shuffle, load, save, articleOf } from './lib.js';
import { share } from './share.jsx';

const BEST_KEY = 'dd.games2.v1';
const getBest = (k) => load(BEST_KEY, {})[k] || 0;
const setBest = (k, v, lower = false) => {
  const all = load(BEST_KEY, {});
  const old = all[k];
  if (old === undefined || (lower ? v < old : v > old)) {
    save(BEST_KEY, { ...all, [k]: v });
    return true;
  }
  return false;
};

function useDeck(deck) {
  const { progress } = useStore();
  return useMemo(() => {
    const list = deckItems(deck, progress.favs || {}, progress.custom || []);
    return list.length >= 4 ? list : allItems;
  }, [deck]); // eslint-disable-line react-hooks/exhaustive-deps
}

export function DeckPicker({ deck, base }) {
  const { progress } = useStore();
  return (
    <label className="field">
      <span>Topic · വിഷയം</span>
      <select value={deck} onChange={(e) => (window.location.hash = `${base}/${e.target.value}`)}>
        <option value="top">🔥 Must-know (top 100)</option>
        <option value="all">All topics</option>
        <option value="favs">⭐ My saved ({Object.keys(progress.favs || {}).length})</option>
        {scenarios.map((s) => (
          <option key={s.id} value={s.id}>{s.emoji} {s.en}</option>
        ))}
      </select>
    </label>
  );
}

const Back = () => <a className="back" href="#/games">← Games</a>;

// ---------- Games hub ----------
const GAMES = [
  ['⚡', 'Memory boost', 'Locks in the words you’re forgetting.', 'മറന്നുതുടങ്ങിയ വാക്കുകൾ ഉറപ്പിക്കും.', () => '#/boost'],
  ['🧱', 'Sentence builder', 'Put the words in the right order.', 'വാക്കുകൾ ശരിയായ ക്രമത്തിൽ വയ്ക്കൂ.', (d) => `#/build/${d}`],
  ['⏱️', '60-second blitz', 'Right or wrong? As many as you can!', 'ശരിയോ തെറ്റോ? കഴിയുന്നത്ര വേഗം!', (d) => `#/blitz/${d}`],
  ['🎨', 'der · die · das', 'Pick the right article — the colour game.', 'ശരിയായ ആർട്ടിക്കിൾ തിരഞ്ഞെടുക്കൂ.', () => '#/artikel'],
  ['🃏', 'Memory cards', 'Flip cards and find the pairs.', 'കാർഡുകൾ മറിച്ച് ജോഡി കണ്ടെത്തൂ.', (d) => `#/flip/${d}`],
  ['🧩', 'Match the pairs', 'Race the clock.', 'സമയത്തിനെതിരെ ജോഡി ചേർക്കൂ.', (d) => `#/match/${d}`],
  ['✍️', 'Fill the gap', 'Find the missing word.', 'വിട്ടുപോയ വാക്ക് കണ്ടെത്തൂ.', (d) => `#/gap/${d}`],
  ['🏰', 'Memory palace', 'The champions’ method: place phrases along your daily route.', 'ഓർമ്മ ചാമ്പ്യന്മാരുടെ രീതി: ദിവസേനയുള്ള വഴിയിൽ വാക്യങ്ങൾ വയ്ക്കൂ.', (d) => `#/palace/${d}`],
];

export function GamesHub() {
  const [deck, setDeck] = useState('top');
  const { progress } = useStore();
  return (
    <>
      <a className="back" href="#/practice">← Practice</a>
      <h1>🎮 Memory games <small lang="ml">ഓർമ്മ കളികൾ</small></h1>
      <Trans
        className="small muted"
        en="Games make your brain work harder to recall — that’s exactly what makes memories last. Start with Must-know."
        ml="കളികൾ ഓർമ്മിച്ചെടുക്കാൻ തലച്ചോറിനെ കൂടുതൽ പ്രവർത്തിപ്പിക്കും — അതാണ് ഓർമ്മ ദീർഘകാലം നിലനിർത്തുന്നത്. Must-know-ൽ തുടങ്ങൂ."
      />
      <label className="field">
        <span>Topic · വിഷയം</span>
        <select value={deck} onChange={(e) => setDeck(e.target.value)}>
          <option value="top">🔥 Must-know (top 100)</option>
          <option value="all">All topics</option>
          <option value="favs">⭐ My saved ({Object.keys(progress.favs || {}).length})</option>
          {scenarios.map((s) => (
            <option key={s.id} value={s.id}>{s.emoji} {s.en}</option>
          ))}
        </select>
      </label>
      <div className="game-grid">
        {GAMES.map(([emoji, en, enD, mlD, href]) => (
          <a key={en} className="card game-tile" href={href(deck)}>
            <div className="game-emoji">{emoji}</div>
            <b>{en}</b>
            <div className="small muted">{enD}</div>
            <div className="tiny muted" lang="ml">{mlD}</div>
          </a>
        ))}
      </div>
    </>
  );
}

// ---------- Sentence builder ----------
const strip = (w) => w.replace(/[.,!?;:“”"…]/g, '');
function makeBuild(items) {
  const pool = items.filter((i) => i.kind === 'phrase' && !i.de.includes('/') && !i.de.includes('…'));
  const ok = pool.filter((p) => { const n = p.de.split(' ').length; return n >= 3 && n <= 9; });
  const src = ok.length >= 4 ? ok : allPhrases.filter((p) => { const n = p.de.split(' ').length; return n >= 3 && n <= 9 && !p.de.includes('/'); });
  return sample(src, Math.min(8, src.length)).map((p) => {
    const words = p.de.replace(/[.!?]$/, '').split(' ');
    let tiles = shuffle(words.map((w, i) => ({ w, i })));
    if (tiles.every((t, k) => t.i === k)) tiles = [...tiles.slice(1), tiles[0]];
    return { p, words, tiles, end: (p.de.match(/[.!?]$/) || [''])[0] };
  });
}

export function SentenceBuilder({ deck }) {
  const { say, recordPractice, settings } = useStore();
  const items = useDeck(deck);
  const [qs, setQs] = useState(() => makeBuild(items));
  const [n, setN] = useState(0);
  const [picked, setPicked] = useState([]);
  const [result, setResult] = useState(null);
  const [score, setScore] = useState(0);
  const q = qs[n];

  if (!q) {
    return (
      <>
        <Back />
        <div className="card center done">
          <div className="big-emoji">{score >= qs.length - 1 ? '🏆' : '🧱'}</div>
          <h2>{score} / {qs.length}</h2>
          <Trans en="Building sentences trains German word order — the key to speaking fluently." ml="വാക്യങ്ങൾ ഉണ്ടാക്കുന്നത് ജർമ്മൻ വാക്ക് ക്രമം പഠിപ്പിക്കും — ഒഴുക്കോടെ സംസാരിക്കാനുള്ള താക്കോൽ." />
          <div className="cta-row">
            <button className="btn primary" onClick={() => { setQs(makeBuild(items)); setN(0); setScore(0); setPicked([]); setResult(null); }}>↺ Again</button>
            <a className="btn" href="#/games">Games</a>
          </div>
        </div>
      </>
    );
  }

  const tap = (t) => {
    if (result) return;
    setPicked((p) => (p.includes(t) ? p.filter((x) => x !== t) : [...p, t]));
  };
  const check = () => {
    const built = picked.map((t) => strip(t.w).toLowerCase()).join(' ');
    const target = q.words.map((w) => strip(w).toLowerCase()).join(' ');
    const ok = built === target;
    setResult(ok ? 'ok' : 'no');
    if (ok) setScore((s) => s + 1);
    recordPractice();
    say(q.p.de);
  };
  const next = () => { setN((x) => x + 1); setPicked([]); setResult(null); };

  return (
    <>
      <Back />
      <h1>🧱 Sentence builder <small lang="ml">വാക്യം ഉണ്ടാക്കൂ</small></h1>
      <DeckPicker deck={deck} base="#/build" />
      <div className="fc-top"><span className="small muted">{n + 1} / {qs.length}</span><span className="small muted">Score: {score}</span></div>
      <ProgressBar value={n} max={qs.length} />
      <div className="card">
        <div className="eyebrow">Build this sentence · ഈ വാക്യം ഉണ്ടാക്കൂ</div>
        <Trans en={q.p.en} ml={q.p.ml} className="big-trans" />
        <div className={`build-line ${result || ''}`} lang="de">
          {picked.length ? picked.map((t) => <button key={t.i} className="tile-w on" onClick={() => tap(t)}>{t.w}</button>) : <span className="muted small">Tap the words below · താഴെയുള്ള വാക്കുകൾ ടാപ്പ് ചെയ്യൂ</span>}
          {picked.length === q.words.length && <span className="build-end">{q.end}</span>}
        </div>
        <div className="tiles" lang="de">
          {q.tiles.map((t) => (
            <button key={t.i} className={`tile-w ${picked.includes(t) ? 'used' : ''}`} onClick={() => tap(t)} disabled={picked.includes(t) || !!result}>
              {t.w}
            </button>
          ))}
        </div>
        {result && (
          <div className={`mic-result ${result === 'ok' ? 'good' : 'bad'}`}>
            <b>{result === 'ok' ? 'Richtig! ✅' : 'Not quite ❌'}</b>
            <div className="de" lang="de">{q.p.de}</div>
            {settings.pron && q.p.pron && <div className="pron" lang="ml">🗣️ {q.p.pron}</div>}
          </div>
        )}
      </div>
      <div className="cta-row">
        {!result ? (
          <>
            <button className="btn" onClick={() => setPicked([])} disabled={!picked.length}>↺ Clear</button>
            <button className="btn primary" onClick={check} disabled={picked.length !== q.words.length}>Check</button>
          </>
        ) : (
          <button className="btn primary" onClick={next}>{n + 1 < qs.length ? 'Next →' : 'See result'}</button>
        )}
      </div>
    </>
  );
}

// ---------- 60-second blitz ----------
function makeBlitzQ(items) {
  const it = items[Math.floor(Math.random() * items.length)];
  const truth = Math.random() < 0.5;
  let shown = it;
  if (!truth) {
    const others = items.filter((x) => x.id !== it.id && x.kind === it.kind && x.en !== it.en);
    const pool2 = others.length ? others : allItems.filter((x) => x.id !== it.id && x.en !== it.en);
    shown = pool2[Math.floor(Math.random() * pool2.length)];
  }
  return { it, shown, truth: shown.id === it.id || shown.en === it.en };
}

export function Blitz({ deck }) {
  const { recordPractice, settings } = useStore();
  const items = useDeck(deck);
  const [state, setState] = useState('ready'); // ready | run | end
  const [left, setLeft] = useState(60);
  const [q, setQ] = useState(() => makeBlitzQ(items));
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [flash, setFlash] = useState(null);
  const [best, setBestState] = useState(() => getBest(`blitz-${deck}`));
  const [newBest, setNewBest] = useState(false);
  const timer = useRef(null);

  useEffect(() => () => clearInterval(timer.current), []);
  const start = () => {
    setScore(0); setCombo(0); setLeft(60); setQ(makeBlitzQ(items)); setState('run'); setNewBest(false);
    clearInterval(timer.current);
    timer.current = setInterval(() => setLeft((l) => {
      if (l <= 1) { clearInterval(timer.current); setState('end'); return 0; }
      return l - 1;
    }), 1000);
  };
  useEffect(() => {
    if (state === 'end') {
      if (setBest(`blitz-${deck}`, score)) { setNewBest(true); setBestState(score); }
      recordPractice();
    }
  }, [state]); // eslint-disable-line react-hooks/exhaustive-deps

  const answer = (yes) => {
    if (state !== 'run') return;
    const ok = yes === q.truth;
    setFlash(ok ? 'ok' : 'no');
    setTimeout(() => setFlash(null), 250);
    if (ok) { setScore((s) => s + 1 + (combo >= 4 ? 1 : 0)); setCombo((c) => c + 1); }
    else { setCombo(0); setLeft((l) => Math.max(0, l - 3)); }
    setQ(makeBlitzQ(items));
  };

  return (
    <>
      <Back />
      <h1>⏱️ 60-second blitz <small lang="ml">60 സെക്കൻഡ് ചലഞ്ച്</small></h1>
      {state !== 'run' && <DeckPicker deck={deck} base="#/blitz" />}
      {state === 'ready' && (
        <div className="card center">
          <Trans en="Is the meaning right or wrong? Answer fast! A streak of 5 gives double points. Wrong answers cost 3 seconds." ml="അർത്ഥം ശരിയോ തെറ്റോ? വേഗം ഉത്തരം നൽകൂ! തുടർച്ചയായി 5 ശരി = ഇരട്ടി പോയിന്റ്. തെറ്റിയാൽ 3 സെക്കൻഡ് കുറയും." />
          {best > 0 && <p className="small muted">🏆 Best: {best}</p>}
          <button className="btn primary" onClick={start}>▶ Start</button>
        </div>
      )}
      {state === 'run' && (
        <>
          <div className="blitz-top">
            <span className={`blitz-time ${left <= 10 ? 'low' : ''}`}>⏱ {left}s</span>
            <span className="blitz-score">⭐ {score}{combo >= 5 && <small> 🔥×2</small>}</span>
          </div>
          <div className={`card blitz-card ${flash || ''}`}>
            <div className="de big" lang="de">{q.it.kind === 'word' ? <GermanWord text={q.it.de} /> : q.it.de}</div>
            <div className="blitz-eq">=</div>
            <Trans en={q.shown.en} ml={settings.lang === 'en' ? '' : q.shown.ml} className="big-trans" />
          </div>
          <div className="grades two">
            <button className="btn again big-btn" onClick={() => answer(false)}>✗ Wrong<small>തെറ്റ്</small></button>
            <button className="btn easy big-btn" onClick={() => answer(true)}>✓ Right<small>ശരി</small></button>
          </div>
        </>
      )}
      {state === 'end' && (
        <div className="card center done">
          <div className="big-emoji">{newBest ? '🏆' : '⏱️'}</div>
          <h2>{score} points</h2>
          {newBest ? <p className="good-text">New best! · പുതിയ റെക്കോർഡ്!</p> : <p className="small muted">Best: {best}</p>}
          <div className="cta-row">
            <button className="btn primary" onClick={start}>↺ Play again</button>
            <button className="btn" onClick={() => share({ text: `⏱️ I scored ${score} in the 60-second German blitz on Deutsch Daily 🇩🇪 Can you beat me?` })}>↗ Challenge a friend</button>
          </div>
        </div>
      )}
    </>
  );
}

// ---------- der / die / das ----------
const EXTRA_NOUNS = [
  ['der Tisch', 'table', 'മേശ'], ['die Tür', 'door', 'വാതിൽ'], ['das Fenster', 'window', 'ജനൽ'], ['der Stuhl', 'chair', 'കസേര'],
  ['die Lampe', 'lamp', 'വിളക്ക്'], ['das Auto', 'car', 'കാർ'], ['der Bus', 'bus', 'ബസ്'], ['die Stadt', 'city', 'നഗരം'],
  ['das Haus', 'house', 'വീട്'], ['der Kühlschrank', 'fridge', 'ഫ്രിഡ്ജ്'], ['die Küche', 'kitchen', 'അടുക്കള'], ['das Wasser', 'water', 'വെള്ളം'],
  ['der Tee', 'tea', 'ചായ'], ['die Milch', 'milk', 'പാൽ'], ['das Brot', 'bread', 'റൊട്ടി'], ['der Reis', 'rice', 'അരി'],
  ['die Zeitung', 'newspaper', 'പത്രം'], ['das Handy', 'mobile phone', 'മൊബൈൽ ഫോൺ'], ['der Computer', 'computer', 'കമ്പ്യൂട്ടർ'], ['die Information', 'information', 'വിവരം'],
  ['das Mädchen', 'girl', 'പെൺകുട്ടി'], ['der Arbeitsplatz', 'workplace', 'ജോലിസ്ഥലം'], ['die Freiheit', 'freedom', 'സ്വാതന്ത്ര്യം'], ['das Brötchen', 'bread roll', 'ബൺ'],
];
function nounPool() {
  const fromApp = allWords.filter((w) => !w.de.includes('/') && /^(der|die|das) [A-ZÄÖÜ]/.test(w.de) && !/^die .*(Handschuhe|Kinder|Eltern|Unterlagen|Schmerzen|Überstunden|Sicherheitsschuhe)/.test(w.de));
  const extra = EXTRA_NOUNS.map(([de, en, ml], i) => ({ id: `xn-${i}`, de, en, ml, kind: 'word' }));
  return [...fromApp, ...extra];
}
function ruleFor(noun) {
  const n = noun.toLowerCase();
  if (/(ung|heit|keit|ion|schaft)$/.test(n)) return GENDER_RULES[0];
  if (/(chen|lein)$/.test(n)) return GENDER_RULES[1];
  if (/(tag|woch|monat)$/.test(n) || /^(montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag)$/.test(n)) return GENDER_RULES[2];
  return null;
}

export function ArtikelGame() {
  const { say, recordPractice } = useStore();
  const pool = useMemo(nounPool, []);
  const make = () => sample(pool, 15);
  const [qs, setQs] = useState(make);
  const [n, setN] = useState(0);
  const [picked, setPicked] = useState(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const q = qs[n];

  if (!q) {
    const isBest = setBest('artikel', score);
    return (
      <>
        <Back />
        <div className="card center done">
          <div className="big-emoji">{score >= 13 ? '🏆' : score >= 10 ? '🎨' : '💪'}</div>
          <h2>{score} / {qs.length}</h2>
          {isBest && <p className="good-text">New best! · പുതിയ റെക്കോർഡ്!</p>}
          <Trans en="Tip: always picture der-words blue, die-words red, das-words green." ml="ടിപ്പ്: der = നീല, die = ചുവപ്പ്, das = പച്ച — എപ്പോഴും നിറത്തിൽ സങ്കൽപ്പിക്കൂ." />
          <div className="cta-row">
            <button className="btn primary" onClick={() => { setQs(make()); setN(0); setScore(0); setPicked(null); setStreak(0); }}>↺ Again</button>
            <a className="btn" href="#/memory">📏 Gender rules</a>
          </div>
        </div>
      </>
    );
  }
  const art = articleOf(q.de);
  const noun = q.de.replace(/^(der|die|das)\s/, '');
  const rule = ruleFor(noun);
  const choose = (a) => {
    if (picked) return;
    setPicked(a);
    const ok = a === art;
    if (ok) { setScore((s) => s + 1); setStreak((s) => s + 1); } else setStreak(0);
    recordPractice();
    say(q.de);
  };
  return (
    <>
      <Back />
      <h1>🎨 der · die · das <small lang="ml">ആർട്ടിക്കിൾ കളി</small></h1>
      <div className="fc-top"><span className="small muted">{n + 1} / {qs.length}</span><span className="small muted">Score: {score} {streak >= 3 && `🔥${streak}`}</span></div>
      <ProgressBar value={n} max={qs.length} />
      <div className={`card artikel-card ${picked ? `art-bg-${art}` : ''}`}>
        <div className="artikel-noun" lang="de">{picked ? <><span className={`art art-${art}`}>{art}</span> {noun}</> : noun}</div>
        <Trans en={q.en} ml={q.ml} />
      </div>
      <div className="artikel-btns">
        {['der', 'die', 'das'].map((a) => (
          <button key={a} className={`art-btn art-btn-${a} ${picked ? (a === art ? 'correct' : a === picked ? 'wrong' : 'dim') : ''}`} onClick={() => choose(a)}>
            {a}
          </button>
        ))}
      </div>
      {picked && (
        <div className="center">
          <p className={picked === art ? 'good-text' : 'bad-text'}>{picked === art ? 'Richtig! ✅' : `❌ ${art} ${noun}`}</p>
          {rule && <div className="trick"><span className="tip-icon">📏</span><Trans en={rule.en} ml={rule.ml} /></div>}
          {q.trick && <div className="trick"><span className="tip-icon">🧠</span><Trans en={q.trick.en} ml={q.trick.ml} /></div>}
          <button className="btn primary" style={{ marginTop: 10 }} onClick={() => { setPicked(null); setN((x) => x + 1); }}>Next →</button>
        </div>
      )}
    </>
  );
}

// ---------- Memory flip cards ----------
export function MemoryFlip({ deck }) {
  const { say, recordPractice, settings } = useStore();
  const items = useDeck(deck);
  const make = () => {
    const pick = sample(items.filter((i) => i.de.length <= 34 && !i.de.includes('…')), 6);
    return shuffle(pick.flatMap((it) => [{ key: `${it.id}-de`, it, side: 'de' }, { key: `${it.id}-tr`, it, side: 'tr' }]));
  };
  const [cards, setCards] = useState(make);
  const [open, setOpen] = useState([]);
  const [done, setDone] = useState({});
  const [moves, setMoves] = useState(0);
  const [best, setBestState] = useState(() => getBest('flip'));
  const pairs = cards.length / 2;
  const finished = Object.keys(done).length === pairs;

  useEffect(() => {
    if (open.length !== 2) return;
    const [a, b] = open;
    setMoves((m) => m + 1);
    if (a.it.id === b.it.id) {
      say(a.it.de);
      setDone((d) => ({ ...d, [a.it.id]: true }));
      setOpen([]);
    } else {
      const t = setTimeout(() => setOpen([]), 900);
      return () => clearTimeout(t);
    }
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (finished) {
      recordPractice();
      if (setBest('flip', moves, true)) setBestState(moves);
    }
  }, [finished]); // eslint-disable-line react-hooks/exhaustive-deps

  const flip = (c) => {
    if (open.length === 2 || done[c.it.id] || open.includes(c)) return;
    if (c.side === 'de') say(c.it.de);
    setOpen((o) => [...o, c]);
  };
  const restart = () => { setCards(make()); setOpen([]); setDone({}); setMoves(0); };

  return (
    <>
      <Back />
      <h1>🃏 Memory cards <small lang="ml">ഓർമ്മ കാർഡുകൾ</small></h1>
      <DeckPicker deck={deck} base="#/flip" />
      <div className="fc-top"><span className="small muted">Moves: {moves}</span><span className="small muted">{best ? `🏆 best ${best} moves` : 'Find all 6 pairs'}</span></div>
      <div className="flip-grid">
        {cards.map((c) => {
          const shown = open.includes(c) || done[c.it.id];
          return (
            <button key={c.key} className={`flip-card ${shown ? 'shown' : ''} ${done[c.it.id] ? 'done' : ''}`} onClick={() => flip(c)}>
              {shown ? (
                c.side === 'de' ? <span className="de" lang="de">{c.it.de}</span> : <span>{settings.lang === 'ml' ? c.it.ml : c.it.en}</span>
              ) : (
                <span className="flip-back">{c.side === 'de' ? '🇩🇪' : settings.lang === 'ml' ? '🇮🇳' : '🇬🇧'}</span>
              )}
            </button>
          );
        })}
      </div>
      {finished && (
        <div className="card center done">
          <div className="big-emoji">🎉</div>
          <h2>{moves} moves</h2>
          <Trans en={moves <= 8 ? 'Amazing memory!' : 'Well done! Try again with fewer moves.'} ml={moves <= 8 ? 'അതിശയകരമായ ഓർമ്മ!' : 'നന്നായി! കുറച്ച് നീക്കങ്ങളിൽ വീണ്ടും ശ്രമിക്കൂ.'} />
          <div className="cta-row"><button className="btn primary" onClick={restart}>↺ New cards</button></div>
        </div>
      )}
    </>
  );
}

export { scenarioById };
