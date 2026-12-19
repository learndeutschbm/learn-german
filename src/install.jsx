import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
const isIOS = /iphone|ipad|ipod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const isAndroid = /android/i.test(ua);

function isStandalone() {
  return window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true;
}

export function useInstall() {
  const [prompt, setPrompt] = useState(() => window.__installPrompt || null);
  const [installed, setInstalled] = useState(isStandalone);
  useEffect(() => {
    const ready = () => setPrompt(window.__installPrompt);
    const done = () => {
      setPrompt(null);
      setInstalled(true);
    };
    window.addEventListener('installprompt-ready', ready);
    window.addEventListener('installprompt-done', done);
    return () => {
      window.removeEventListener('installprompt-ready', ready);
      window.removeEventListener('installprompt-done', done);
    };
  }, []);

  const install = async () => {
    if (!prompt) return false;
    prompt.prompt();
    const choice = await prompt.userChoice.catch(() => null);
    window.__installPrompt = null;
    setPrompt(null);
    if (choice?.outcome === 'accepted') setInstalled(true);
    return true;
  };
  return { installed, canPrompt: !!prompt, install };
}

function Steps({ onClose }) {
  return createPortal(
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="How to install">
        <h3>📲 Install Deutsch Daily</h3>
        {isIOS ? (
          <ol>
            <li>
              Tap the <b>Share</b> button <span className="kbd">⬆︎</span> at the bottom of Safari.
              <div lang="ml" className="muted small">Safari-യിലെ Share ബട്ടൺ അമർത്തുക.</div>
            </li>
            <li>
              Scroll down and tap <b>“Add to Home Screen”</b>.
              <div lang="ml" className="muted small">“Add to Home Screen” തിരഞ്ഞെടുക്കുക.</div>
            </li>
            <li>
              Tap <b>Add</b>. The app appears on your home screen.
              <div lang="ml" className="muted small">Add അമർത്തുക. ആപ്പ് ഹോം സ്ക്രീനിൽ വരും.</div>
            </li>
          </ol>
        ) : (
          <ol>
            <li>
              Open the browser menu <span className="kbd">⋮</span> {isAndroid ? '(top right in Chrome)' : 'or look for the install icon in the address bar'}.
              <div lang="ml" className="muted small">ബ്രൗസർ മെനു <span className="kbd">⋮</span> തുറക്കുക.</div>
            </li>
            <li>
              Tap <b>“Install app”</b> or <b>“Add to Home screen”</b>.
              <div lang="ml" className="muted small">“Install app” / “Add to Home screen” തിരഞ്ഞെടുക്കുക.</div>
            </li>
          </ol>
        )}
        {isIOS && <p className="small muted">On iPhone this only works in Safari. · iPhone-ൽ Safari-യിൽ മാത്രം.</p>}
        <button className="btn primary full" onClick={onClose}>OK, got it</button>
      </div>
    </div>,
    document.body
  );
}

// Big card for the home / settings screens
export function InstallCard() {
  const { installed, canPrompt, install } = useInstall();
  const [showSteps, setShowSteps] = useState(false);
  if (installed) return null;
  const onClick = async () => {
    if (!(await install())) setShowSteps(true);
  };
  return (
    <>
      <div className="card install-card">
        <img src="/icon-192.png" alt="" width="52" height="52" />
        <div className="grow">
          <b>Install the app</b>
          <div className="small muted">Works offline, opens from your home screen.</div>
          <div className="small muted" lang="ml">ഫോണിൽ ആപ്പായി ഇൻസ്റ്റാൾ ചെയ്യൂ.</div>
        </div>
        <button className="btn primary" onClick={onClick}>{canPrompt ? 'Install' : 'How?'}</button>
      </div>
      {showSteps && <Steps onClose={() => setShowSteps(false)} />}
    </>
  );
}

// Small button for the top bar
export function InstallButton() {
  const { installed, canPrompt, install } = useInstall();
  const [showSteps, setShowSteps] = useState(false);
  if (installed) return null;
  const onClick = async () => {
    if (!(await install())) setShowSteps(true);
  };
  return (
    <>
      <button className={`install-btn ${canPrompt ? 'ready' : ''}`} onClick={onClick}>
        ⬇ Install
      </button>
      {showSteps && <Steps onClose={() => setShowSteps(false)} />}
    </>
  );
}
