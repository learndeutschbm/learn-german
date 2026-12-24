import { useEffect, useMemo, useRef, useState } from 'react';
import { useStore, Trans } from './store.jsx';
import { allItems, allPhrases, deckItems, scenarioById } from './data.js';
import { sample, shuffle, todayStr, load, save } from './lib.js';
import { share } from './share.jsx';
import { myTopicIds } from './extras.jsx';
import { ProgressBar } from './components.jsx';

const BEST_KEY = 'dd.games.v1';

function deckTitle(deck) {
  if (deck === 'all') return 'All topics';
  if (deck === 'favs') return '⭐ Saved';
  if (deck === 'boost') return '⚡ Fading words';
  if (deck === 'top') return '🔥 Must-know';
  if (deck === 'mine') return '✍️ My phrases';
  const s = scenarioById[deck];
  return s ? `${s.emoji} ${s.en}` : 'All topics';
}

// Words/phrases the learner has seen that are closest to being forgotten.
export function fadingItems(progress, n = 6) {
  const today = todayStr();
  const seen = allItems.filter((i) => progress.srs[i.id]);
  const scored = seen
    .map((i) => {
      const c = progress.srs[i.id];
      const overdue = c.due <= today ? 0 : 1;
      return { i, key: `${overdue}-${c.box}-${c.due}` };
    })
    .sort((a, b) => (a.key < b.key ? -1 : 1))
    .map((x) => x.i);
  return scored.slice(0, n);
}

export function fadingCount(progress) {
  const today = todayStr();
  return allItems.filter((i) => {
    const c = progress.srs[i.id];
    return c && (c.due <= today || c.box <= 1);
  }).length;
}

function pickPool(deck, progress, settings) {
  if (deck === 'boost') {
    const f = fadingItems(progress, 6);
    if (f.length >= 4) return f;
    const ids = myTopicIds(settings);
    const extra = (ids.length ? ids.flatMap((id) => [...scenarioById[id].phrases, ...scenarioById[id].words]) : allItems).filter(
      (i) => !f.includes(i)
    );
    return [...f, ...extra.slice(0, 6 - f.length)];
  }
  return deckItems(deck, progress.favs || {}, progress.custom || []);
}

// ---------- Match the pairs ----------
export function MatchGame({ deck }) {
  const { progress, settings, say, recordPractice, review } = useStore();
  const pool = useMemo(
    () => pickPool(deck, progress, settings).filter((i) => i.de.length <= 42 && !i.de.includes('…')),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [deck]
  );
  const newRound = () => {
    const items = deck === 'boost' ? pool.slice(0, 6) : sample(pool, Math.min(6, pool.length));
    return { items, left: shuffle(items), right: shuffle(items), start: Date.now() };
  };
  const [round, setRound] = useState(newRound);
  const [selL, setSelL] = useState(null);
  const [selR, setSelR] = useState(null);
  const [matched, setMatched] = useState({});
  const [missed, setMissed] = useState({});
  const [wrong, setWrong] = useState(null);
  const [mistakes, setMistakes] = useState(0);
  const [doneAt, setDoneAt] = useState(null);
  const [best, setBest] = useState(() => load(BEST_KEY, {}).match || null);

  useEffect(() => {
    if (!selL || !selR) return;
    if (selL === selR) {
      const it = round.items.find((i) => i.id === selL);
      say(it.de);
      recordPractice();
      if (deck === 'boost') review(it.id, missed[it.id] ? 'again' : 'good');
      const m = { ...matched, [selL]: true };
      setMatched(m);
      setSelL(null);
      setSelR(null);
      if (Object.keys(m).length === round.items.length) {
        const secs = Math.round((Date.now() - round.start) / 1000);
        setDoneAt(secs);
        const store = load(BEST_KEY, {});
        if (!store.match || secs < store.match) {
          save(BEST_KEY, { ...store, match: secs });
          setBest(secs);
        }
      }
    } else {
      setMistakes((x) => x + 1);
      setMissed((x) => ({ ...x, [selL]: true, [selR]: true }));
      setWrong([selL, selR]);
      const t = setTimeout(() => {
        setWrong(null);
        setSelL(null);
        setSelR(null);
      }, 650);
      return () => clearTimeout(t);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selL, selR]);

  const restart = () => {
    setRound(newRound());
    setMatched({});
    setMissed({});
    setMistakes(0);
    setDoneAt(null);
  };

  if (round.items.length < 3) {
    return (
      <>
        <a className="back" href="#/practice">← Practice</a>
        <div className="card center muted">Not enough items here yet. Learn a few cards first. · ആദ്യം കുറച്ച് കാർഡുകൾ പഠിക്കൂ.</div>
      </>
    );
  }

  const cls = (side, id) => {
    if (matched[id]) return 'tile-m done';
    if (wrong && ((side === 'L' && wrong[0] === id) || (side === 'R' && wrong[1] === id))) return 'tile-m bad';
    if ((side === 'L' && selL === id) || (side === 'R' && selR === id)) return 'tile-m sel';
    return 'tile-m';
  };

  return (
    <>
      <a className="back" href="#/practice">← Practice</a>
      <h1>{deck === 'boost' ? '⚡ Memory boost' : '🧩 Match the pairs'} <small lang="ml">{deck === 'boost' ? 'മറന്നുതുടങ്ങിയവ വീണ്ടും ഉറപ്പിക്കാം' : 'ജോഡി ചേർക്കൂ'}</small></h1>
      <div className="fc-top">
        <span className="small muted">{deckTitle(deck)}</span>
        <span className="small muted">❌ {mistakes} {best ? `· 🏆 best ${best}s` : ''}</span>
      </div>
      <ProgressBar value={Object.keys(matched).length} max={round.items.length} />

      {doneAt ? (
        <div className="card center done">
          <div className="big-emoji">{mistakes === 0 ? '🏆' : '🎉'}</div>
          <h2>{doneAt} seconds</h2>
          <Trans
            en={mistakes === 0 ? 'Perfect — no mistakes!' : `${mistakes} mistake${mistakes === 1 ? '' : 's'}. Play again to beat it!`}
            ml={mistakes === 0 ? 'ഒരു തെറ്റുമില്ല — മികച്ചത്!' : `${mistakes} തെറ്റ്. വീണ്ടും കളിച്ച് മെച്ചപ്പെടുത്തൂ!`}
          />
          {deck === 'boost' && <Trans className="small muted" en="Those words are now refreshed in your flashcards." ml="ഈ വാക്കുകൾ ഫ്ലാഷ്‌കാർഡുകളിൽ പുതുക്കി." />}
          <div className="cta-row">
            <button className="btn primary" onClick={restart}>↺ Play again</button>
            <a className="btn" href={`#/gap/${deck === 'boost' ? 'all' : deck}`}>✍️ Fill the gap</a>
            <button className="btn" onClick={() => share({ text: `I matched ${round.items.length} German pairs in ${doneAt}s on Deutsch Daily 🇩🇪 Beat my time! ⏱️` })}>↗ Share</button>
          </div>
        </div>
      ) : (
        <>
          <p className="small muted center">Tap a German card, then its meaning · ജർമ്മൻ കാർഡും അതിന്റെ അർത്ഥവും ടാപ്പ് ചെയ്യൂ</p>
          <div className="match">
            <div className="match-col">
              {round.left.map((it) => (
                <button key={it.id} className={cls('L', it.id)} disabled={!!matched[it.id]} onClick={() => !wrong && setSelL(it.id)} lang="de">
                  {it.de}
                </button>
              ))}
            </div>
            <div className="match-col">
              {round.right.map((it) => (
                <button key={it.id} className={cls('R', it.id)} disabled={!!matched[it.id]} onClick={() => !wrong && setSelR(it.id)}>
                  {settings.lang !== 'ml' && <span>{it.en}</span>}
                  {settings.lang !== 'en' && <span className="ml" lang="ml">{it.ml}</span>}
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </>
  );
}

// ---------- Fill the gap ----------
const clean = (w) => w.replace(/[.,!?;:“”"()…]/g, '');

function makeGapQuestions(items, n = 8) {
  const phrases = items.filter((i) => i.kind === 'phrase' && i.de.split(' ').length >= 3 && !i.de.includes('/'));
  const source = phrases.length >= 4 ? phrases : allPhrases;
  const wordPool = [...new Set(allPhrases.flatMap((p) => p.de.split(' ').map(clean)).filter((w) => w.length >= 3))];
  return sample(source, Math.min(n, source.length)).map((p) => {
    const words = p.de.split(' ');
    let best = 0;
    words.forEach((w, i) => {
      if (clean(w).length > clean(words[best]).length) best = i;
    });
    const answer = clean(words[best]);
    const near = wordPool.filter((w) => w.toLowerCase() !== answer.toLowerCase() && Math.abs(w.length - answer.length) <= 4);
    const options = shuffle([answer, ...sample(near.length >= 3 ? near : wordPool, 3)]);
    const before = words.slice(0, best).join(' ');
    const after = words.slice(best + 1).join(' ');
    const trail = words[best].slice(answer.length + words[best].indexOf(answer));
    const lead = words[best].slice(0, words[best].indexOf(answer));
    return { p, answer, options, before, after, lead, trail };
  });
}

export function GapGame({ deck }) {
  const { progress, settings, say, recordPractice } = useStore();
  const items = useMemo(() => pickPool(deck, progress, settings), [deck]); // eslint-disable-line react-hooks/exhaustive-deps
  const [qs, setQs] = useState(() => makeGapQuestions(items));
  const [n, setN] = useState(0);
  const [picked, setPicked] = useState(null);
  const [score, setScore] = useState(0);
  const q = qs[n];

  if (!q) {
    return (
      <>
        <a className="back" href="#/practice">← Practice</a>
        <div className="card center done">
          <div className="big-emoji">{score >= qs.length * 0.8 ? '🌟' : '💪'}</div>
          <h2>{score} / {qs.length}</h2>
          <Trans en="Filling gaps trains your brain to build real sentences." ml="വിട്ടുപോയ വാക്ക് പൂരിപ്പിക്കുന്നത് വാക്യങ്ങൾ ഉണ്ടാക്കാൻ തലച്ചോറിനെ പരിശീലിപ്പിക്കും." />
          <div className="cta-row">
            <button className="btn primary" onClick={() => { setQs(makeGapQuestions(items)); setN(0); setScore(0); setPicked(null); }}>↺ Again</button>
            <a className="btn" href={`#/match/${deck}`}>🧩 Match pairs</a>
          </div>
        </div>
      </>
    );
  }

  const choose = (o) => {
    if (picked) return;
    setPicked(o);
    if (o === q.answer) setScore((s) => s + 1);
    recordPractice();
    say(q.p.de);
  };

  return (
    <>
      <a className="back" href="#/practice">← Practice</a>
      <h1>✍️ Fill the gap <small lang="ml">വിട്ടുപോയ വാക്ക്</small></h1>
      <div className="fc-top">
        <span className="small muted">{deckTitle(deck)} · {n + 1} / {qs.length}</span>
        <span className="small muted">Score: {score}</span>
      </div>
      <ProgressBar value={n} max={qs.length} />
      <div className="card quiz-q">
        <div className="de big gap-sentence" lang="de">
          {q.before} {q.lead}
          <span className={`gap ${picked ? (picked === q.answer ? 'ok' : 'no') : ''}`}>{picked ? q.answer : '_____'}</span>
          {q.trail} {q.after}
        </div>
        <Trans en={q.p.en} ml={q.p.ml} />
      </div>
      <div className="options two">
        {q.options.map((o) => {
          const st = !picked ? '' : o === q.answer ? 'correct' : o === picked ? 'wrong' : 'dim';
          return (
            <button key={o} className={`option ${st}`} onClick={() => choose(o)} lang="de">
              <span className="de">{o}</span>
            </button>
          );
        })}
      </div>
      {picked && (
        <div className="center">
          <p className={picked === q.answer ? 'good-text' : 'bad-text'}>{picked === q.answer ? 'Richtig! ✅ ശരി!' : `❌ → ${q.answer}`}</p>
          <button className="btn primary" onClick={() => { setPicked(null); setN((x) => x + 1); }}>{n + 1 < qs.length ? 'Next →' : 'See result'}</button>
        </div>
      )}
    </>
  );
}
