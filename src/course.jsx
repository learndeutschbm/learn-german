import { useMemo, useState } from 'react';
import { useStore, Trans } from './store.jsx';
import { UNITS, LEVELS_ORDER, LEVEL_INFO, unitById, unitsOf } from './course.js';
import { PlayButtons, ProgressBar } from './components.jsx';
import { shuffle, sample } from './lib.js';
import { share } from './share.jsx';

const PASS = 3; // of 4 exercises
const TEST_PASS = 75;

export function courseStats(progress) {
  const units = progress.units || {};
  const done = UNITS.filter((u) => (units[u.id] || 0) >= PASS).length;
  const next = UNITS.find((u) => (units[u.id] || 0) < PASS);
  const tests = progress.tests || {};
  const current = LEVELS_ORDER.find((l) => (tests[l] || 0) < TEST_PASS) || 'B2';
  return { done, total: UNITS.length, next, current };
}

export function CourseCard() {
  const { progress } = useStore();
  const { done, total, next } = courseStats(progress);
  const tests = progress.tests || {};
  return (
    <a className="card course-card" href={next ? `#/unit/${next.id}` : '#/course'}>
      <div className="eyebrow">🎓 Your path to B2 · B2 വരെയുള്ള വഴി</div>
      <div className="path">
        {LEVELS_ORDER.map((l, i) => (
          <span key={l} className={`path-step ${(tests[l] || 0) >= TEST_PASS ? 'passed' : ''}`}>
            {l}
            {i < LEVELS_ORDER.length - 1 && <i>›</i>}
          </span>
        ))}
      </div>
      <ProgressBar value={done} max={total} />
      <div className="row-between">
        <span className="small muted">{done}/{total} grammar units</span>
        <b className="small accent">{next ? `Next: ${next.emoji} ${next.title.en} →` : 'All done — take the tests! →'}</b>
      </div>
    </a>
  );
}

export function Course() {
  const { progress } = useStore();
  const units = progress.units || {};
  const tests = progress.tests || {};
  const { done, total } = courseStats(progress);
  return (
    <>
      <h1>🎓 Path to B2 <small lang="ml">B2 വരെയുള്ള പഠന വഴി</small></h1>
      <Trans
        className="small muted"
        en="Grammar step by step, explained in English and Malayalam, with examples from work. Pass each unit (3 of 4 right) and the level test (75%) to move on."
        ml="ഇംഗ്ലീഷിലും മലയാളത്തിലും വിശദീകരിച്ച ഗ്രാമർ, ജോലിയിൽ നിന്നുള്ള ഉദാഹരണങ്ങളോടെ. ഓരോ യൂണിറ്റും (4-ൽ 3 ശരി) ലെവൽ ടെസ്റ്റും (75%) പാസായി മുന്നോട്ട് പോകൂ."
      />
      <ProgressBar value={done} max={total} />
      <p className="small muted">{done}/{total} units done</p>

      {LEVELS_ORDER.map((l) => {
        const info = LEVEL_INFO[l];
        const list = unitsOf(l);
        const passed = list.filter((u) => (units[u.id] || 0) >= PASS).length;
        const test = tests[l] || 0;
        return (
          <section key={l} className="card level-card">
            <div className="level-head">
              <div className={`level-badge ${test >= TEST_PASS ? 'passed' : ''}`}>{l}</div>
              <div className="grow">
                <h3>{info.emoji} {info.en} <span className="muted small" lang="ml">· {info.ml}</span></h3>
                <Trans en={info.about.en} ml={info.about.ml} className="small muted" />
              </div>
            </div>
            <ProgressBar value={passed} max={list.length} />
            <div className="unit-list">
              {list.map((u) => {
                const sc = units[u.id];
                return (
                  <a key={u.id} className="unit-row" href={`#/unit/${u.id}`}>
                    <span className="unit-emoji">{u.emoji}</span>
                    <span className="grow">
                      <b lang="de">{u.title.de}</b>
                      <span className="small muted"> · {u.title.en}</span>
                    </span>
                    <span className={`unit-score ${sc >= PASS ? 'ok' : sc ? 'try' : ''}`}>{sc >= PASS ? '✓' : sc ? `${sc}/4` : '›'}</span>
                  </a>
                );
              })}
            </div>
            <a className={`btn ${passed === list.length ? 'primary' : ''} full`} href={`#/test/${l}`}>
              {test >= TEST_PASS ? `🏅 ${l} passed (${test}%) — retake` : `📝 ${l} level test${test ? ` · best ${test}%` : ''}`}
            </a>
          </section>
        );
      })}

      <div className="card small muted">
        <b>Honest tip:</b> this course covers the main grammar up to B2, but B2 needs far more words than this app has. Also read, listen and speak outside the app: talk with colleagues every day, and write one short message in German daily.
        <div lang="ml">ഈ കോഴ്സ് B2 വരെയുള്ള പ്രധാന ഗ്രാമർ പഠിപ്പിക്കും, പക്ഷേ B2-ന് ഈ ആപ്പിലുള്ളതിനേക്കാൾ വളരെയധികം വാക്കുകൾ വേണം. ദിവസവും സഹപ്രവർത്തകരോട് സംസാരിക്കുകയും ജർമ്മനിൽ ഒരു ചെറിയ മെസേജ് എഴുതുകയും ചെയ്യൂ.</div>
      </div>
    </>
  );
}

export function Exercise({ q, opts, en, onAnswer, answered, index }) {
  const { say } = useStore();
  const options = useMemo(() => shuffle(opts), [opts]);
  const [picked, setPicked] = useState(null);
  const correct = opts[0];
  const choose = (o) => {
    if (picked) return;
    setPicked(o);
    onAnswer(o === correct);
    if (q.includes('___')) say(q.replace(/\s*\(.*?\)\s*$/, '').replace('___', correct));
  };
  return (
    <div className="card ex">
      <div className="ex-q" lang="de">
        <span className="ex-n">{index + 1}</span>
        {q.split('___').map((part, i, arr) => (
          <span key={i}>
            {part}
            {i < arr.length - 1 && <span className={`gap ${picked ? (picked === correct ? 'ok' : 'no') : ''}`}>{picked ? correct : '___'}</span>}
          </span>
        ))}
      </div>
      <div className="small muted">💬 {en}</div>
      <div className="options compact">
        {options.map((o) => {
          const st = !picked ? '' : o === correct ? 'correct' : o === picked ? 'wrong' : 'dim';
          return (
            <button key={o} className={`option ${st}`} onClick={() => choose(o)} disabled={!!answered && !picked}>
              <span className="de" lang="de">{o}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function Unit({ id }) {
  const { progress, setUnitScore } = useStore();
  const u = unitById[id];
  const [answers, setAnswers] = useState({});
  const [round, setRound] = useState(0);
  if (!u) return <div className="card">Unit not found.</div>;
  const idx = UNITS.indexOf(u);
  const next = UNITS[idx + 1];
  const prev = UNITS[idx - 1];
  const score = Object.values(answers).filter(Boolean).length;
  const finished = Object.keys(answers).length === u.ex.length;
  const best = (progress.units || {})[u.id] || 0;

  const answer = (i, ok) => {
    setAnswers((a) => {
      const n = { ...a, [i]: ok };
      if (Object.keys(n).length === u.ex.length) setUnitScore(u.id, Object.values(n).filter(Boolean).length);
      return n;
    });
  };

  return (
    <>
      <a className="back" href="#/course">← Path to B2</a>
      <div className="unit-head">
        <span className="level-badge small">{u.level}</span>
        <span className="unit-big-emoji">{u.emoji}</span>
      </div>
      <h1 lang="de">{u.title.de} <small>{u.title.en} · <span lang="ml">{u.title.ml}</span></small></h1>

      <div className="card explain">
        <div className="eyebrow">📖 How it works · എങ്ങനെ</div>
        <Trans en={u.explain.en} ml={u.explain.ml} />
        {u.table && (
          <div className="table-wrap">
            <table className="gtable">
              <thead>
                <tr>{u.table.head.map((h, i) => <th key={i}>{h}</th>)}</tr>
              </thead>
              <tbody>
                {u.table.rows.map((r, i) => (
                  <tr key={i}>{r.map((c, j) => <td key={j} lang={j ? 'de' : undefined}>{c}</td>)}</tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {u.trainer && <a className="btn primary full" style={{ marginTop: 12 }} href={u.trainer}>🔢 Open numbers & clock trainer</a>}
      </div>

      <h2 className="section-title">Examples <small lang="ml">ഉദാഹരണങ്ങൾ</small></h2>
      <div className="card list">
        {u.examples.map(([de, en, ml]) => (
          <div key={de} className="word-row">
            <div className="grow">
              <div className="de" lang="de">{de}</div>
              <Trans en={en} ml={ml} className="small" />
            </div>
            <PlayButtons text={de} />
          </div>
        ))}
      </div>

      <h2 className="section-title">Practice <small lang="ml">പരിശീലനം</small> {best >= PASS && <span className="badge">✓ passed</span>}</h2>
      <div key={round}>
        {u.ex.map(([q, opts, en], i) => (
          <Exercise key={i} index={i} q={q} opts={opts} en={en} answered={answers[i] !== undefined} onAnswer={(ok) => answer(i, ok)} />
        ))}
      </div>

      {finished && (
        <div className={`card center unit-result ${score >= PASS ? 'pass' : ''}`}>
          <div className="big-emoji">{score === 4 ? '🌟' : score >= PASS ? '✅' : '🔁'}</div>
          <h2>{score} / {u.ex.length}</h2>
          <Trans
            en={score >= PASS ? 'Unit passed! On to the next one.' : 'Read the explanation again and retry — you need 3 of 4.'}
            ml={score >= PASS ? 'യൂണിറ്റ് പാസായി! അടുത്തതിലേക്ക്.' : 'വിശദീകരണം വീണ്ടും വായിച്ച് ശ്രമിക്കൂ — 4-ൽ 3 വേണം.'}
          />
          <div className="cta-row">
            {score < PASS && <button className="btn primary" onClick={() => { setAnswers({}); setRound((r) => r + 1); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>↺ Try again</button>}
            {next && <a className={`btn ${score >= PASS ? 'primary' : ''}`} href={`#/unit/${next.id}`}>Next: {next.emoji} {next.title.en} →</a>}
            {!next && <a className="btn primary" href="#/test/B2">📝 B2 test</a>}
          </div>
        </div>
      )}

      <div className="row-between unit-nav">
        {prev ? <a className="link" href={`#/unit/${prev.id}`}>← {prev.title.en}</a> : <span />}
        {next ? <a className="link" href={`#/unit/${next.id}`}>{next.title.en} →</a> : <span />}
      </div>
    </>
  );
}

export function LevelTest({ level }) {
  const { setTestScore, recordPractice } = useStore();
  const make = () => sample(unitsOf(level).flatMap((u) => u.ex.map((e) => ({ e, u }))), 12);
  const [qs, setQs] = useState(make);
  const [n, setN] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState(null);
  const q = qs[n];
  const options = useMemo(() => (q ? shuffle(q.e[1]) : []), [q]);

  if (!LEVEL_INFO[level]) return <div className="card">Unknown level.</div>;

  if (!q) {
    const pct = Math.round((score / qs.length) * 100);
    const passed = pct >= TEST_PASS;
    const nextLevel = LEVELS_ORDER[LEVELS_ORDER.indexOf(level) + 1];
    return (
      <>
        <a className="back" href="#/course">← Path to B2</a>
        <div className={`card center done ${passed ? 'cert' : ''}`}>
          <div className="big-emoji">{passed ? '🏅' : '💪'}</div>
          <h2>{level}: {pct}%</h2>
          <Trans
            en={passed ? `Congratulations! You passed the ${level} test.` : `You need ${TEST_PASS}%. Review the units with mistakes and try again.`}
            ml={passed ? `അഭിനന്ദനങ്ങൾ! നിങ്ങൾ ${level} ടെസ്റ്റ് പാസായി.` : `${TEST_PASS}% വേണം. തെറ്റിയ യൂണിറ്റുകൾ വീണ്ടും പഠിച്ച് ശ്രമിക്കൂ.`}
          />
          <div className="cta-row">
            {passed && nextLevel && <a className="btn primary" href={`#/unit/${unitsOf(nextLevel)[0].id}`}>Start {nextLevel} →</a>}
            {!passed && <button className="btn primary" onClick={() => { setQs(make()); setN(0); setScore(0); setPicked(null); }}>↺ Retake</button>}
            {passed && <button className="btn" onClick={() => share({ text: `🏅 I passed the ${level} German test on Deutsch Daily with ${pct}%! 🇩🇪 Next stop: B2!` })}>↗ Share</button>}
            <a className="btn" href="#/course">Course</a>
          </div>
        </div>
      </>
    );
  }

  const [qq, , en] = q.e;
  const correct = q.e[1][0];
  const choose = (o) => {
    if (picked) return;
    setPicked(o);
    const ok = o === correct;
    if (ok) setScore((s) => s + 1);
    recordPractice();
    if (n + 1 === qs.length) setTestScore(level, Math.round(((score + (ok ? 1 : 0)) / qs.length) * 100));
  };

  return (
    <>
      <a className="back" href="#/course">← Path to B2</a>
      <h1>📝 {level} level test <small lang="ml">ലെവൽ ടെസ്റ്റ്</small></h1>
      <div className="fc-top">
        <span className="small muted">Question {n + 1} / {qs.length}</span>
        <span className="small muted">Score: {score}</span>
      </div>
      <ProgressBar value={n} max={qs.length} />
      <div className="card ex">
        <div className="ex-q" lang="de">
          {qq.split('___').map((part, i, arr) => (
            <span key={i}>
              {part}
              {i < arr.length - 1 && <span className={`gap ${picked ? (picked === correct ? 'ok' : 'no') : ''}`}>{picked ? correct : '___'}</span>}
            </span>
          ))}
        </div>
        <div className="small muted">💬 {en}</div>
        <div className="options compact">
          {options.map((o) => {
            const st = !picked ? '' : o === correct ? 'correct' : o === picked ? 'wrong' : 'dim';
            return (
              <button key={o} className={`option ${st}`} onClick={() => choose(o)}>
                <span className="de" lang="de">{o}</span>
              </button>
            );
          })}
        </div>
        {picked && picked !== correct && (
          <a className="link small" href={`#/unit/${q.u.id}`}>📖 Review: {q.u.title.en}</a>
        )}
      </div>
      {picked && (
        <div className="center">
          <button className="btn primary" onClick={() => { setPicked(null); setN((x) => x + 1); }}>{n + 1 < qs.length ? 'Next →' : 'See result'}</button>
        </div>
      )}
    </>
  );
}
