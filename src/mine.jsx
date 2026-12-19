import { useState } from 'react';
import { useStore, Trans } from './store.jsx';
import { PhraseCard } from './components.jsx';

export function MyPhrases() {
  const { progress, addCustom, removeCustom } = useStore();
  const list = progress.custom || [];
  const [de, setDe] = useState('');
  const [en, setEn] = useState('');
  const [ml, setMl] = useState('');
  const [saved, setSaved] = useState(false);

  const submit = (e) => {
    e.preventDefault();
    if (!de.trim() || (!en.trim() && !ml.trim())) return;
    addCustom({ de: de.trim(), en: en.trim(), ml: ml.trim() });
    setDe('');
    setEn('');
    setMl('');
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  };
  const tr = de.trim() ? `https://translate.google.com/?sl=de&tl=ml&text=${encodeURIComponent(de.trim())}&op=translate` : null;

  return (
    <>
      <a className="back" href="#/practice">← Practice</a>
      <h1>✍️ My phrases <small lang="ml">എന്റെ വാക്യങ്ങൾ</small></h1>
      <Trans
        className="small muted"
        en="Heard something at work? Add it here. It gets audio, flashcards, quiz and listening practice like all other phrases."
        ml="ജോലിസ്ഥലത്ത് എന്തെങ്കിലും കേട്ടോ? ഇവിടെ ചേർക്കൂ. മറ്റ് വാക്യങ്ങളെപ്പോലെ ഓഡിയോ, ഫ്ലാഷ്‌കാർഡ്, ക്വിസ് എല്ലാം കിട്ടും."
      />
      <form className="card add-form" onSubmit={submit}>
        <label className="field">
          <span>🇩🇪 German · ജർമ്മൻ</span>
          <input className="input" value={de} onChange={(e) => setDe(e.target.value)} placeholder="z. B. Die Schraube ist locker." lang="de" />
        </label>
        <label className="field">
          <span>🇬🇧 English</span>
          <input className="input" value={en} onChange={(e) => setEn(e.target.value)} placeholder="e.g. The screw is loose." />
        </label>
        <label className="field">
          <span>🇮🇳 മലയാളം</span>
          <input className="input" value={ml} onChange={(e) => setMl(e.target.value)} placeholder="ഉദാ. സ്ക്രൂ ലൂസാണ്." lang="ml" />
        </label>
        <div className="cta-row left">
          <button className="btn primary" type="submit" disabled={!de.trim() || (!en.trim() && !ml.trim())}>➕ Add phrase</button>
          {tr && <a className="btn" href={tr} target="_blank" rel="noopener noreferrer">🌐 Translate help</a>}
        </div>
        {saved && <p className="small good-text">Saved! · സേവ് ചെയ്തു!</p>}
      </form>

      {list.length > 0 && (
        <>
          <div className="cta-row">
            <a className="btn primary" href="#/cards/mine">🃏 Flashcards</a>
            <a className="btn" href="#/listen/mine">🎧 Listen</a>
            <a className="btn" href="#/quiz/mine">❓ Quiz</a>
          </div>
          <div className="stack" style={{ marginTop: 12 }}>
            {list.map((p) => (
              <div key={p.id} className="mine-item">
                <PhraseCard item={p} />
                <button className="link small danger-link" onClick={() => window.confirm('Delete this phrase?') && removeCustom(p.id)}>🗑 Delete</button>
              </div>
            ))}
          </div>
        </>
      )}
    </>
  );
}
