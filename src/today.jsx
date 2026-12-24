import { useEffect, useMemo, useState } from 'react';
import { useStore, Trans } from './store.jsx';
import { allItems, allPhrases, scenarioById } from './data.js';
import { PlayButtons, ProgressBar, Recorder, MicResult, useMic, GermanWord } from './components.jsx';
import { srSupported, todayStr, shuffle } from './lib.js';
import { myTopicIds } from './extras.jsx';
import { fadingItems } from './games.jsx';
import { courseStats, Exercise } from './course.jsx';
import { share } from './share.jsx';

const STEP_INFO = {
  review: { emoji: '🔁', en: 'Quick review', ml: 'വേഗത്തിലുള്ള ആവർത്തനം' },
  learn: { emoji: '✨', en: 'New phrases', ml: 'പുതിയ വാക്യങ്ങൾ' },
  grammar: { emoji: '📖', en: 'Mini grammar', ml: 'ചെറിയ ഗ്രാമർ' },
  speak: { emoji: '🗣️', en: 'Speak it', ml: 'പറഞ്ഞു നോക്കൂ' },
};

export function buildPlan(progress, settings) {
  const today = todayStr();
  const srs = progress.srs || {};
  const due = allItems.filter((i) => srs[i.id] && srs[i.id].due <= today);
  const review = [...new Set([...due, ...fadingItems(progress, 6)])].slice(0, 6);
  const ids = myTopicIds(settings);
  const pool = (ids.length ? ids.flatMap((id) => scenarioById[id].phrases) : allPhrases).concat(allPhrases);
  const fresh = [...new Set(pool)].filter((p) => !srs[p.id] && !progress.learned[p.id] && !p.de.includes('…')).slice(0, 5);
  const { next } = courseStats(progress);
  const steps = [];
  if (review.length) steps.push({ type: 'review', items: review });
  if (fresh.length) steps.push({ type: 'learn', items: fresh });
  if (next) steps.push({ type: 'grammar', unit: next });
  if (fresh.length) steps.push({ type: 'speak', items: shuffle(fresh) });
  const minutes = Math.max(5, Math.round(review.length * 0.4 + fresh.length * 1.2 + (next ? 3 : 0) + fresh.length * 0.6));
  return { steps, minutes };
}

export function TodayButton() {
  const { progress, settings } = useStore();
  const done = (progress.sessions || {})[todayStr()];
  const { minutes } = useMemo(() => buildPlan(progress, settings), []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <a className={`today-btn ${done ? 'done' : ''}`} href="#/today">
      <span className="today-play">{done ? '✓' : '▶'}</span>
      <span className="grow">
        <b>{done ? 'Today’s lesson done!' : 'Start today’s lesson'}</b>
        <small>{done ? 'Do another round for extra XP · വീണ്ടും ചെയ്യാം' : `≈ ${minutes} min · review, new phrases, grammar, speaking`}</small>
        <small lang="ml">{done ? '' : 'ഇന്നത്തെ പാഠം — ഒറ്റ ബട്ടൺ, എല്ലാം ക്രമത്തിൽ'}</small>
      </span>
    </a>
  );
}

function StepHeader({ steps, idx, sub }) {
  const info = STEP_INFO[steps[idx].type];
  return (
    <>
      <div className="steps">
        {steps.map((s, i) => (
          <span key={i} className={`step-dot ${i < idx ? 'done' : i === idx ? 'on' : ''}`}>{STEP_INFO[s.type].emoji}</span>
        ))}
      </div>
      <h2 className="step-title">
        {info.emoji} {info.en} <small lang="ml">{info.ml}</small>
      </h2>
      {sub && <p className="small muted">{sub}</p>}
    </>
  );
}

function ReviewStep({ items, onDone }) {
  const { review, say, settings } = useStore();
  const [i, setI] = useState(0);
  const [shown, setShown] = useState(false);
  const it = items[i];
  useEffect(() => { say(it.de); }, [i]); // eslint-disable-line react-hooks/exhaustive-deps
  const grade = (g) => {
    review(it.id, g);
    setShown(false);
    if (i + 1 >= items.length) onDone();
    else setI(i + 1);
  };
  return (
    <>
      <ProgressBar value={i} max={items.length} />
      <div className="card flashcard" onClick={() => setShown(true)}>
        <div className="row center-row">
          <div className="de big" lang="de">{it.kind === 'word' ? <GermanWord text={it.de} /> : it.de}</div>
          <PlayButtons text={it.de} />
        </div>
        {shown ? (
          <>
            <Trans en={it.en} ml={it.ml} />
            {settings.pron && it.pron && <div className="pron" lang="ml">🗣️ {it.pron}</div>}
          </>
        ) : (
          <div className="tap muted">Do you remember? Tap to check · ഓർമ്മയുണ്ടോ? ടാപ്പ് ചെയ്യൂ</div>
        )}
      </div>
      {shown && (
        <div className="grades two">
          <button className="btn again" onClick={() => grade('again')}>🔁 Not yet<small>ഇനിയും വേണം</small></button>
          <button className="btn easy" onClick={() => grade('good')}>✅ I knew it<small>എനിക്കറിയാം</small></button>
        </div>
      )}
    </>
  );
}

function LearnStep({ items, onDone }) {
  const { review, say, settings } = useStore();
  const [i, setI] = useState(0);
  const it = items[i];
  const mic = useMic(it.de);
  useEffect(() => { say(it.de); mic.reset(); }, [i]); // eslint-disable-line react-hooks/exhaustive-deps
  const next = () => {
    review(it.id, 'good');
    if (i + 1 >= items.length) onDone();
    else setI(i + 1);
  };
  return (
    <>
      <ProgressBar value={i} max={items.length} />
      <div className="card learn-card">
        <div className="small muted">{scenarioById[it.scenario]?.emoji} {scenarioById[it.scenario]?.en} · {i + 1}/{items.length}</div>
        <div className="row">
          <div className="grow">
            <div className="de big" lang="de">{it.de}</div>
            {settings.pron && it.pron && <div className="pron" lang="ml">🗣️ {it.pron}</div>}
          </div>
          <PlayButtons text={it.de} />
        </div>
        <Trans en={it.en} ml={it.ml} />
        <div className="learn-howto small muted">
          1️⃣ Listen 🔊 · 2️⃣ Say it out loud 3× · 3️⃣ Record and compare
          <div lang="ml">കേൾക്കൂ · 3 തവണ ഉറക്കെ പറയൂ · റെക്കോർഡ് ചെയ്ത് താരതമ്യം ചെയ്യൂ</div>
        </div>
        <Recorder text={it.de} />
        {srSupported && (
          <div className="actions">
            <button className={`chip ${mic.state === 'listening' ? 'chip-rec' : ''}`} onClick={mic.start}>
              {mic.state === 'listening' ? '● Listening…' : '🎤 Check my pronunciation'}
            </button>
          </div>
        )}
        <MicResult mic={mic} />
      </div>
      <button className="btn primary full" onClick={next}>{i + 1 < items.length ? 'Got it — next →' : 'Done — continue →'}</button>
    </>
  );
}

function GrammarStep({ unit, onDone }) {
  const [answered, setAnswered] = useState(0);
  const ex = unit.ex.slice(0, 2);
  return (
    <>
      <div className="card explain">
        <div className="eyebrow">{unit.level} · {unit.emoji} <span lang="de">{unit.title.de}</span> — {unit.title.en}</div>
        <Trans en={unit.explain.en} ml={unit.explain.ml} />
        <div className="list" style={{ marginTop: 10 }}>
          {unit.examples.slice(0, 2).map(([de, en, ml]) => (
            <div key={de} className="word-row">
              <div className="grow">
                <div className="de" lang="de">{de}</div>
                <Trans en={en} ml={ml} className="small" />
              </div>
              <PlayButtons text={de} small />
            </div>
          ))}
        </div>
      </div>
      {ex.map(([q, opts, en], i) => (
        <Exercise key={i} index={i} q={q} opts={opts} en={en} onAnswer={() => setAnswered((a) => a + 1)} />
      ))}
      <div className="cta-row">
        <a className="btn" href={`#/unit/${unit.id}`}>📖 Full unit</a>
        <button className="btn primary" onClick={onDone} disabled={answered < ex.length}>Continue →</button>
      </div>
    </>
  );
}

function SpeakStep({ items, onDone }) {
  const { say, recordPractice } = useStore();
  const [i, setI] = useState(0);
  const [shown, setShown] = useState(false);
  const it = items[i];
  const mic = useMic(it.de);
  useEffect(() => { mic.reset(); setShown(false); }, [i]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (mic.state === 'result') setShown(true);
  }, [mic.state]);
  const next = () => {
    recordPractice();
    if (i + 1 >= items.length) onDone();
    else setI(i + 1);
  };
  return (
    <>
      <ProgressBar value={i} max={items.length} />
      <div className="card flashcard">
        <div className="eyebrow">Say this in German · ഇത് ജർമ്മനിൽ പറയൂ</div>
        <Trans en={it.en} ml={it.ml} className="big-trans" />
        {shown && (
          <div className="row center-row">
            <div className="de big" lang="de">{it.de}</div>
            <PlayButtons text={it.de} small />
          </div>
        )}
      </div>
      <div className="cta-row">
        {srSupported && (
          <button className={`btn ${mic.state === 'listening' ? 'primary' : ''}`} onClick={mic.start}>
            {mic.state === 'listening' ? '● Listening…' : '🎤 Speak'}
          </button>
        )}
        {!shown && <button className="btn" onClick={() => { setShown(true); say(it.de); }}>👀 Show answer</button>}
      </div>
      <MicResult mic={mic} />
      {shown && <button className="btn primary full" style={{ marginTop: 12 }} onClick={next}>{i + 1 < items.length ? 'Next →' : 'Finish →'}</button>}
    </>
  );
}

export function TodayLesson() {
  const { progress, settings, finishSession } = useStore();
  const [plan] = useState(() => buildPlan(progress, settings));
  const [idx, setIdx] = useState(0);
  const steps = plan.steps;
  const done = idx >= steps.length;
  useEffect(() => {
    if (done) finishSession();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [idx]); // eslint-disable-line react-hooks/exhaustive-deps
  const next = () => setIdx((x) => x + 1);

  if (!steps.length || done) {
    return (
      <>
        <a className="back" href="#/">← Home</a>
        <div className="card center done cert">
          <div className="big-emoji">🎉</div>
          <h2>Super gemacht{settings.name ? `, ${settings.name}` : ''}!</h2>
          <Trans
            en="Today’s lesson is done. The new phrases come back tomorrow in your review — that’s how they stay in memory."
            ml="ഇന്നത്തെ പാഠം കഴിഞ്ഞു. പുതിയ വാക്യങ്ങൾ നാളെ ആവർത്തനത്തിൽ വീണ്ടും വരും — അങ്ങനെയാണ് അവ ഓർമ്മയിൽ നിൽക്കുന്നത്."
          />
          <p className="small muted">🎯 Now use 1 new phrase with a colleague today! · ഇന്ന് ഒരു പുതിയ വാക്യം സഹപ്രവർത്തകനോട് പറയൂ!</p>
          <div className="cta-row">
            <a className="btn primary" href="#/">Home</a>
            <button className="btn" onClick={() => share({ text: `✅ I finished today’s German lesson on Deutsch Daily 🇩🇪 🔥 ${progress.streak.count}-day streak!` })}>↗ Share</button>
          </div>
        </div>
      </>
    );
  }

  const s = steps[idx];
  return (
    <>
      <a className="back" href="#/">← Home</a>
      <div className="fc-top">
        <span className="small muted">▶ Today’s lesson · ഇന്നത്തെ പാഠം</span>
        <span className="small muted">Step {idx + 1}/{steps.length}</span>
      </div>
      {s.type === 'review' && (
        <>
          <StepHeader steps={steps} idx={idx} sub="Words you learned before — say the meaning in your head, then tap." />
          <ReviewStep key={idx} items={s.items} onDone={next} />
        </>
      )}
      {s.type === 'learn' && (
        <>
          <StepHeader steps={steps} idx={idx} sub="5 phrases from your topics. Listen, repeat, record." />
          <LearnStep key={idx} items={s.items} onDone={next} />
        </>
      )}
      {s.type === 'grammar' && (
        <>
          <StepHeader steps={steps} idx={idx} sub="One small grammar step from your Path to B2." />
          <GrammarStep key={idx} unit={s.unit} onDone={next} />
        </>
      )}
      {s.type === 'speak' && (
        <>
          <StepHeader steps={steps} idx={idx} sub="Now without help: see the meaning, say the German." />
          <SpeakStep key={idx} items={s.items} onDone={next} />
        </>
      )}
    </>
  );
}
