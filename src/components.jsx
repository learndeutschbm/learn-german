import { useEffect, useRef, useState } from 'react';
import { useStore, Trans } from './store.jsx';
import { sharePhrase } from './share.jsx';
import { ttsSupported, srSupported, listenGerman, matchScore, stopSpeaking, articleOf, wordDiff } from './lib.js';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

export function PlayButtons({ text, alt = false, small = false }) {
  const { say, settings } = useStore();
  const [playing, setPlaying] = useState(null);
  if (!ttsSupported) return null;
  const play = async (slow, e) => {
    e?.stopPropagation();
    setPlaying(slow ? 'slow' : 'normal');
    await say(text, slow ? { rate: Math.max(0.45, settings.rate * 0.65), alt } : { alt });
    setPlaying(null);
  };
  return (
    <div className={`play ${small ? 'small' : ''}`}>
      <button className={`icon-btn ${playing === 'normal' ? 'on' : ''}`} onClick={(e) => play(false, e)} aria-label="Listen" title="Listen">
        🔊
      </button>
      {!small && (
        <button className={`icon-btn ${playing === 'slow' ? 'on' : ''}`} onClick={(e) => play(true, e)} aria-label="Listen slowly" title="Slow">
          🐢
        </button>
      )}
    </div>
  );
}

export function useMic(target) {
  const { recordPractice } = useStore();
  const [state, setState] = useState('idle');
  const [heard, setHeard] = useState('');
  const [score, setScore] = useState(0);
  const start = async () => {
    if (state === 'listening') return;
    stopSpeaking();
    setState('listening');
    try {
      const alts = await listenGerman();
      if (!alts.length) {
        setHeard('');
        setState('nothing');
        return;
      }
      let best = alts[0];
      let bs = -1;
      for (const a of alts) {
        const s = matchScore(target, a);
        if (s > bs) {
          bs = s;
          best = a;
        }
      }
      setHeard(best);
      setScore(bs);
      setState('result');
      recordPractice();
    } catch (e) {
      setState(e.message === 'not-allowed' ? 'denied' : 'nothing');
    }
  };
  return { start, state, heard, score, target, reset: () => setState('idle') };
}

export function MicResult({ mic }) {
  if (mic.state === 'idle' || mic.state === 'listening') return null;
  if (mic.state === 'denied')
    return <div className="mic-result bad"><Trans en="Microphone access is blocked. Allow it in your browser settings." ml="മൈക്രോഫോൺ അനുമതി ഇല്ല. ബ്രൗസർ സെറ്റിംഗ്സിൽ അനുവദിക്കുക." /></div>;
  if (mic.state === 'nothing')
    return <div className="mic-result bad"><Trans en="I didn’t hear anything. Tap 🎤 and speak clearly." ml="ഒന്നും കേട്ടില്ല. 🎤 അമർത്തി വ്യക്തമായി പറയൂ." /></div>;
  const good = mic.score >= 0.85;
  const ok = mic.score >= 0.5;
  return (
    <div className={`mic-result ${good ? 'good' : ok ? 'ok' : 'bad'}`}>
      <div className="word-check" lang="de">
        {wordDiff(mic.target, mic.heard).map((x, i) => (
          <span key={i} className={x.ok ? 'w-ok' : 'w-miss'}>{x.w}</span>
        ))}
      </div>
      <div className="heard small">
        <span className="muted">You said / നിങ്ങൾ പറഞ്ഞത്:</span> “{mic.heard}”
      </div>
      <strong>{good ? 'Sehr gut! 🎉' : ok ? 'Fast! Almost there 💪' : 'Noch einmal! Try again 🔁'}</strong>
      <Trans
        className="small"
        en={good ? 'Perfect pronunciation.' : ok ? 'Most words were right. Listen again and repeat.' : 'Listen with 🐢 and try once more.'}
        ml={good ? 'ഉച്ചാരണം മികച്ചതാണ്.' : ok ? 'മിക്ക വാക്കുകളും ശരിയാണ്. വീണ്ടും കേട്ട് ആവർത്തിക്കൂ.' : '🐢 ഉപയോഗിച്ച് കേട്ട് വീണ്ടും ശ്രമിക്കൂ.'}
      />
      {!good && <div className="small muted">🟥 Red words = practise these · ചുവന്ന വാക്കുകൾ വീണ്ടും പരിശീലിക്കൂ</div>}
    </div>
  );
}

// ---------- Record yourself & compare with the German voice ----------
export const recSupported = typeof window !== 'undefined' && !!window.MediaRecorder && !!navigator.mediaDevices?.getUserMedia;

export function Recorder({ text, compact = false }) {
  const { say } = useStore();
  const [state, setState] = useState('idle'); // idle | rec | ready | denied
  const [url, setUrl] = useState(null);
  const recRef = useRef(null);
  const timerRef = useRef(null);
  const audioRef = useRef(null);

  useEffect(() => () => {
    clearTimeout(timerRef.current);
    try { recRef.current?.stream?.getTracks().forEach((t) => t.stop()); } catch { /* ignore */ }
  }, []);
  useEffect(() => () => url && URL.revokeObjectURL(url), [url]);
  if (!recSupported) return null;

  const start = async () => {
    stopSpeaking();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      const chunks = [];
      mr.ondataavailable = (e) => e.data.size && chunks.push(e.data);
      mr.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunks, { type: mr.mimeType || 'audio/webm' });
        setUrl((old) => {
          if (old) URL.revokeObjectURL(old);
          return URL.createObjectURL(blob);
        });
        setState('ready');
      };
      recRef.current = mr;
      mr.start();
      setState('rec');
      timerRef.current = setTimeout(() => mr.state === 'recording' && mr.stop(), 4000 + text.length * 80);
    } catch {
      setState('denied');
    }
  };
  const stop = () => {
    clearTimeout(timerRef.current);
    if (recRef.current?.state === 'recording') recRef.current.stop();
  };
  const playMine = () =>
    new Promise((resolve) => {
      if (!url) return resolve();
      const a = audioRef.current || new Audio();
      audioRef.current = a;
      a.src = url;
      a.onended = resolve;
      a.onerror = resolve;
      a.play().catch(resolve);
    });
  const compare = async () => {
    await say(text);
    await new Promise((r) => setTimeout(r, 300));
    await playMine();
  };

  return (
    <div className={`recorder ${compact ? 'compact' : ''}`}>
      {state === 'rec' ? (
        <button className="chip chip-rec" onClick={stop}>■ Stop recording</button>
      ) : (
        <button className="chip" onClick={start}>⏺ {state === 'ready' ? 'Record again' : 'Record me'}</button>
      )}
      {state === 'ready' && (
        <>
          <button className="chip" onClick={playMine}>▶ My voice</button>
          <button className="chip chip-on" onClick={compare}>🔁 Compare</button>
        </>
      )}
      {state === 'denied' && <span className="small bad-text">Allow the microphone to record. · മൈക്ക് അനുവദിക്കൂ.</span>}
    </div>
  );
}

export function Trick({ trick }) {
  const [open, setOpen] = useState(false);
  return open ? (
    <div className="trick" onClick={() => setOpen(false)}>
      <span className="tip-icon">🧠</span>
      <Trans en={trick.en} ml={trick.ml} />
    </div>
  ) : (
    <button className="trick-btn" onClick={() => setOpen(true)}>🧠 Memory trick · ഓർമ്മ സൂത്രം</button>
  );
}

export function Tip({ tip }) {
  return (
    <div className="tip">
      <span className="tip-icon">💡</span>
      <Trans en={tip.en} ml={tip.ml} />
    </div>
  );
}

export function PhraseCard({ item, showTopic = false }) {
  const { settings, progress, toggleLearned, toggleFav } = useStore();
  const fav = !!progress.favs?.[item.id];
  const mic = useMic(item.de);
  const learned = !!progress.learned[item.id];
  return (
    <div className={`card phrase ${learned ? 'learned' : ''}`}>
      <div className="row">
        <div className="grow">
          <div className="de" lang="de">{item.de}</div>
          {settings.pron && item.pron && <div className="pron" lang="ml">🗣️ {item.pron}</div>}
        </div>
        <PlayButtons text={item.de} />
      </div>
      <Trans en={item.en} ml={item.ml} />
      {item.tip && <Tip tip={item.tip} />}
      <div className="actions">
        {srSupported && (
          <button className={`chip ${mic.state === 'listening' ? 'chip-rec' : ''}`} onClick={mic.start}>
            {mic.state === 'listening' ? '● Listening…' : '🎤 Say it'}
          </button>
        )}
        <button className={`chip ${learned ? 'chip-on' : ''}`} onClick={() => toggleLearned(item.id)}>
          {learned ? '✓ Learned' : 'Mark as learned'}
        </button>
        <button className={`chip ${fav ? 'chip-fav' : ''}`} onClick={() => toggleFav(item.id)} aria-label="Save phrase">
          {fav ? '★ Saved' : '☆ Save'}
        </button>
        <button className="chip" onClick={() => sharePhrase(item)} aria-label="Share phrase">↗ Share</button>
      </div>
      <Recorder text={item.de} />
      {showTopic && <a className="link small" href={item.scenario === 'mine' ? '#/mine' : `#/lesson/${item.scenario}`}>Open topic →</a>}
      <MicResult mic={mic} />
    </div>
  );
}

export function GermanWord({ text }) {
  const art = articleOf(text);
  if (!art) return <span>{text}</span>;
  // colour every article in "der Kollege / die Kollegin"
  const parts = text.split(/(\bder\b|\bdie\b|\bdas\b)/);
  return (
    <span>
      {parts.map((p, i) =>
        /^(der|die|das)$/.test(p) ? (
          <span key={i} className={`art art-${p}`}>{p}</span>
        ) : (
          <span key={i}>{p}</span>
        )
      )}
    </span>
  );
}

export function WordRow({ item }) {
  const { progress, toggleLearned, toggleFav } = useStore();
  const learned = !!progress.learned[item.id];
  const fav = !!progress.favs?.[item.id];
  return (
    <div className={`word-row ${learned ? 'learned' : ''}`}>
      <div className="grow">
        <div className="de word" lang="de"><GermanWord text={item.de} /></div>
        <Trans en={item.en} ml={item.ml} className="inline" />
        {item.trick && <Trick trick={item.trick} />}
      </div>
      <PlayButtons text={item.de} small />
      <button className={`star ${fav ? 'on' : ''}`} onClick={() => toggleFav(item.id)} aria-label="Save word">
        {fav ? '★' : '☆'}
      </button>
      <button className={`check ${learned ? 'on' : ''}`} onClick={() => toggleLearned(item.id)} aria-label="Mark as learned">
        ✓
      </button>
    </div>
  );
}

export function DialogueView({ dialogue }) {
  const { say, recordPractice, settings } = useStore();
  const whoName = (who) => (who === 'me' && settings.name ? `You (${settings.name})` : dialogue.people[who]);
  const [roleplay, setRoleplay] = useState(false);
  const [revealed, setRevealed] = useState({});
  const [active, setActive] = useState(-1);
  const [running, setRunning] = useState(false);
  const stopRef = useRef(false);
  const lines = dialogue.lines;

  useEffect(
    () => () => {
      stopRef.current = true;
      stopSpeaking();
    },
    []
  );

  const playAll = async () => {
    stopRef.current = false;
    setRunning(true);
    for (let i = 0; i < lines.length; i++) {
      if (stopRef.current) break;
      const l = lines[i];
      setActive(i);
      document.getElementById(`line-${i}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      if (roleplay && l.who === 'me') {
        await wait(1800 + l.de.length * 90); // your turn to speak
        setRevealed((r) => ({ ...r, [i]: true }));
        await wait(300);
        continue;
      }
      await say(l.de, { alt: l.who === 'me' });
      await wait(350);
    }
    setActive(-1);
    setRunning(false);
    if (!stopRef.current) recordPractice();
  };
  const stop = () => {
    stopRef.current = true;
    stopSpeaking();
    setActive(-1);
    setRunning(false);
  };

  return (
    <div className="dialogue">
      <div className="card dialogue-head">
        <h3>
          <Trans en={dialogue.title.en} ml={dialogue.title.ml} />
        </h3>
        <div className="toolbar">
          {ttsSupported &&
            (running ? (
              <button className="btn" onClick={stop}>■ Stop</button>
            ) : (
              <button className="btn primary" onClick={playAll}>▶ Play conversation</button>
            ))}
          <label className="switch">
            <input
              type="checkbox"
              checked={roleplay}
              onChange={(e) => {
                setRoleplay(e.target.checked);
                setRevealed({});
              }}
            />
            <span>🎭 Role-play</span>
          </label>
        </div>
        {roleplay && (
          <Trans
            className="small muted"
            en="Your German lines are hidden. Say them out loud when it’s your turn, then tap to check."
            ml="നിങ്ങളുടെ ജർമ്മൻ വാക്യങ്ങൾ മറച്ചിരിക്കുന്നു. നിങ്ങളുടെ ഊഴത്തിൽ ഉറക്കെ പറയൂ, പിന്നെ ടാപ്പ് ചെയ്ത് പരിശോധിക്കൂ."
          />
        )}
      </div>

      {lines.map((l, i) => {
        const me = l.who === 'me';
        const hidden = roleplay && me && !revealed[i];
        return (
          <div key={i} id={`line-${i}`} className={`bubble-row ${me ? 'me' : ''}`}>
            <div
              className={`bubble ${me ? 'me' : ''} ${active === i ? 'active' : ''}`}
              onClick={() => (hidden ? setRevealed((r) => ({ ...r, [i]: true })) : say(l.de, { alt: me }))}
            >
              <div className="who">{whoName(l.who)}</div>
              {hidden ? (
                <div className="de hidden-line">{active === i ? '🎤 Your turn! / നിങ്ങളുടെ ഊഴം!' : 'Tap to reveal / കാണാൻ ടാപ്പ് ചെയ്യൂ'}</div>
              ) : (
                <div className="de" lang="de">{l.de}</div>
              )}
              <Trans en={l.en} ml={l.ml} className="small" />
            </div>
          </div>
        );
      })}
      {dialogue.tip && <Tip tip={dialogue.tip} />}
      <p className="hint muted">Tap any bubble to hear it again · കേൾക്കാൻ ഏത് വാക്യത്തിലും ടാപ്പ് ചെയ്യൂ</p>
    </div>
  );
}

export function ProgressBar({ value, max }) {
  const pct = max ? Math.round((value / max) * 100) : 0;
  return (
    <div className="bar" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
      <div style={{ width: `${Math.min(100, pct)}%` }} />
    </div>
  );
}
