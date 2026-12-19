import { useEffect, useMemo, useState } from 'react';
import { useStore, Trans } from './store.jsx';
import { shuffle } from './lib.js';

const ONES = ['null', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zwölf', 'dreizehn', 'vierzehn', 'fünfzehn', 'sechzehn', 'siebzehn', 'achtzehn', 'neunzehn'];
const TENS = ['', '', 'zwanzig', 'dreißig', 'vierzig', 'fünfzig', 'sechzig', 'siebzig', 'achtzig', 'neunzig'];

function under100(n) {
  if (n < 20) return ONES[n];
  const t = Math.floor(n / 10);
  const o = n % 10;
  return o ? `${o === 1 ? 'ein' : ONES[o]}und${TENS[t]}` : TENS[t];
}
function under1000(n) {
  const h = Math.floor(n / 100);
  const r = n % 100;
  return `${h ? `${h === 1 ? 'ein' : ONES[h]}hundert` : ''}${r ? under100(r) : ''}`;
}
export function numToDe(n) {
  if (n === 0) return 'null';
  const th = Math.floor(n / 1000);
  const r = n % 1000;
  return `${th ? `${th === 1 ? 'ein' : under100(th)}tausend` : ''}${r ? under1000(r) : ''}`;
}

const hourWord = (h) => ONES[h];
export function informalTime(h, m) {
  const H = h % 12 || 12;
  const N = (h + 1) % 12 || 12;
  switch (m) {
    case 0: return `${H === 1 ? 'ein' : hourWord(H)} Uhr`;
    case 5: case 10: case 20: return `${ONES[m] || under100(m)} nach ${hourWord(H)}`;
    case 15: return `Viertel nach ${hourWord(H)}`;
    case 25: return `fünf vor halb ${hourWord(N)}`;
    case 30: return `halb ${hourWord(N)}`;
    case 35: return `fünf nach halb ${hourWord(N)}`;
    case 40: return `zwanzig vor ${hourWord(N)}`;
    case 45: return `Viertel vor ${hourWord(N)}`;
    case 50: return `zehn vor ${hourWord(N)}`;
    case 55: return `fünf vor ${hourWord(N)}`;
    default: return '';
  }
}
export function officialTime(h, m) {
  return `${h === 1 ? 'ein' : numToDe(h)} Uhr${m ? ` ${numToDe(m)}` : ''}`;
}

const RANGES = [
  { id: 'r20', label: '0–20', min: 0, max: 20 },
  { id: 'r100', label: '21–99', min: 21, max: 99 },
  { id: 'r1000', label: '100–999', min: 100, max: 999 },
  { id: 'r9999', label: '1000–9999', min: 1000, max: 9999 },
];
const MINS = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pad = (n) => String(n).padStart(2, '0');

function NumberDrill() {
  const { say, recordPractice } = useStore();
  const [range, setRange] = useState(RANGES[1]);
  const [num, setNum] = useState(() => rnd(21, 99));
  const [val, setVal] = useState('');
  const [result, setResult] = useState(null);
  const [streak, setStreak] = useState(0);

  useEffect(() => {
    say(String(num));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [num]);

  const next = (r = range) => {
    setResult(null);
    setVal('');
    setNum(rnd(r.min, r.max));
  };
  const check = (e) => {
    e?.preventDefault();
    if (result || !val) return;
    const ok = Number(val) === num;
    setResult(ok ? 'ok' : 'no');
    setStreak((s) => (ok ? s + 1 : 0));
    recordPractice();
  };

  return (
    <div className="card center">
      <div className="seg small-seg">
        {RANGES.map((r) => (
          <button key={r.id} className={range.id === r.id ? 'on' : ''} onClick={() => { setRange(r); next(r); }}>
            {r.label}
          </button>
        ))}
      </div>
      <p className="small muted">Listen and type the number · കേട്ട് നമ്പർ ടൈപ്പ് ചെയ്യൂ {streak > 1 && <b className="good-text">🔥 {streak}</b>}</p>
      <div className="cta-row">
        <button className="btn primary" onClick={() => say(String(num))}>🔊 Play</button>
        <button className="btn" onClick={() => say(String(num), { rate: 0.55 })}>🐢 Slow</button>
      </div>
      <form onSubmit={check} className="num-form">
        <input className="input num-input" inputMode="numeric" pattern="[0-9]*" value={val} onChange={(e) => setVal(e.target.value.replace(/\D/g, ''))} placeholder="?" autoFocus />
        {!result && <button className="btn primary" type="submit">Check</button>}
      </form>
      {result && (
        <div className={`mic-result ${result === 'ok' ? 'good' : 'bad'}`}>
          <b>{result === 'ok' ? 'Richtig! ✅' : `❌ It was ${num}`}</b>
          <div lang="de">{num} = {numToDe(num)}</div>
        </div>
      )}
      {result && <button className="btn primary" style={{ marginTop: 10 }} onClick={() => next()}>Next →</button>}
    </div>
  );
}

function ClockDrill() {
  const { say, recordPractice } = useStore();
  const make = () => {
    const h = rnd(5, 22);
    const m = MINS[rnd(0, MINS.length - 1)];
    const right = informalTime(h, m);
    const alts = new Set();
    const tries = [[h, (m + 30) % 60], [h + 1, m], [h - 1, m], [h, (m + 15) % 60], [h, (m + 45) % 60], [h + 1, (m + 30) % 60]];
    for (const [hh, mm] of shuffle(tries)) {
      const t = informalTime(((hh % 24) + 24) % 24, mm);
      if (t && t !== right) alts.add(t);
      if (alts.size === 3) break;
    }
    return { h, m, right, options: shuffle([right, ...alts]) };
  };
  const [q, setQ] = useState(make);
  const [picked, setPicked] = useState(null);
  const [score, setScore] = useState(0);
  const choose = (o) => {
    if (picked) return;
    setPicked(o);
    if (o === q.right) setScore((s) => s + 1);
    recordPractice();
    say(q.right);
  };
  const angleM = q.m * 6;
  const angleH = ((q.h % 12) + q.m / 60) * 30;
  return (
    <div className="card center">
      <p className="small muted">How do Germans say this time? · ഈ സമയം ജർമ്മനിൽ എങ്ങനെ പറയും? · Score {score}</p>
      <div className="clock-wrap">
        <svg viewBox="0 0 100 100" className="clock" aria-hidden="true">
          <circle cx="50" cy="50" r="46" className="clock-face" />
          {Array.from({ length: 12 }).map((_, i) => (
            <line key={i} x1="50" y1="8" x2="50" y2={i % 3 ? 12 : 15} className="clock-tick" transform={`rotate(${i * 30} 50 50)`} />
          ))}
          <line x1="50" y1="50" x2="50" y2="28" className="clock-h" transform={`rotate(${angleH} 50 50)`} />
          <line x1="50" y1="50" x2="50" y2="16" className="clock-m" transform={`rotate(${angleM} 50 50)`} />
          <circle cx="50" cy="50" r="3" className="clock-dot" />
        </svg>
        <div className="digital">{pad(q.h)}:{pad(q.m)}</div>
      </div>
      <div className="options compact">
        {q.options.map((o) => {
          const st = !picked ? '' : o === q.right ? 'correct' : o === picked ? 'wrong' : 'dim';
          return (
            <button key={o} className={`option ${st}`} onClick={() => choose(o)} lang="de">
              <span className="de">{o}</span>
            </button>
          );
        })}
      </div>
      {picked && (
        <>
          <p className="small muted" lang="de">Official / at work: <b>{officialTime(q.h, q.m)}</b></p>
          <button className="btn primary" onClick={() => { setQ(make()); setPicked(null); }}>Next →</button>
        </>
      )}
    </div>
  );
}

export function NumbersTrainer() {
  const [tab, setTab] = useState('num');
  const rules = useMemo(
    () => [
      ['21 = einundzwanzig', 'Say the ones first: “one-and-twenty”.', 'ഒറ്റയക്കം ആദ്യം: “ഒന്നും ഇരുപതും”.'],
      ['halb acht = 7:30', '“halb” means half TO the next hour.', '“halb” = അടുത്ത മണിക്കൂറിലേക്ക് പകുതി.'],
      ['Viertel nach / vor', 'quarter past / quarter to', 'കാൽ കഴിഞ്ഞ് / കാൽ മുമ്പ്'],
      ['14:00 = vierzehn Uhr', 'At work and on trains, the 24-hour clock is used.', 'ജോലിസ്ഥലത്തും ട്രെയിനിലും 24 മണിക്കൂർ സമയം.'],
    ],
    []
  );
  return (
    <>
      <a className="back" href="#/course">← Path to B2</a>
      <h1>🔢 Numbers & clock <small lang="ml">നമ്പറുകളും സമയവും</small></h1>
      <div className="card list">
        {rules.map(([de, en, ml]) => (
          <div key={de} className="rule">
            <b lang="de">{de}</b>
            <Trans en={en} ml={ml} className="small" />
          </div>
        ))}
      </div>
      <div className="tabs" role="tablist">
        <button className={tab === 'num' ? 'on' : ''} onClick={() => setTab('num')}>🔊 Numbers<small lang="ml">നമ്പറുകൾ</small></button>
        <button className={tab === 'clock' ? 'on' : ''} onClick={() => setTab('clock')}>🕐 Clock<small lang="ml">സമയം</small></button>
      </div>
      {tab === 'num' ? <NumberDrill /> : <ClockDrill />}
    </>
  );
}
