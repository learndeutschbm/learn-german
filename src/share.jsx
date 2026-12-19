import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

export function appUrl(path = '') {
  return `${window.location.origin}/${path ? `#${path}` : ''}`;
}

// Try the phone's own share sheet first; fall back to our own sheet.
export async function share({ title = 'Deutsch Daily', text, url = appUrl() }) {
  if (navigator.share) {
    try {
      await navigator.share({ title, text, url });
      return;
    } catch (e) {
      if (e && e.name === 'AbortError') return; // user closed it
    }
  }
  window.dispatchEvent(new CustomEvent('open-share', { detail: { title, text, url } }));
}

export function sharePhrase(item) {
  return share({
    text: `🇩🇪 ${item.de}${item.en ? `\n🇬🇧 ${item.en}` : ''}${item.ml ? `\n🇮🇳 ${item.ml}` : ''}\n\nLearn everyday German with English & Malayalam 👇`,
    url: item.scenario === 'mine' ? appUrl() : appUrl(`/lesson/${item.scenario}`),
  });
}

export function shareApp() {
  return share({
    text: 'I’m learning everyday German with Deutsch Daily 🇩🇪 — work, train, doctor, shopping and more, with English & Malayalam. Free, try it 👇\nദിവസേന ജർമ്മൻ പഠിക്കാൻ ഈ ആപ്പ് നോക്കൂ!',
  });
}

export function ShareHost() {
  const [data, setData] = useState(null);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    const open = (e) => {
      setCopied(false);
      setData(e.detail);
    };
    window.addEventListener('open-share', open);
    return () => window.removeEventListener('open-share', open);
  }, []);
  if (!data) return null;
  const full = `${data.text}\n${data.url}`;
  const enc = encodeURIComponent;
  const close = () => setData(null);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(full);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = full;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    setCopied(true);
  };
  return createPortal(
    <div className="sheet-backdrop" onClick={close}>
      <div className="sheet" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Share">
        <h3>↗ Share · ഷെയർ ചെയ്യൂ</h3>
        <pre className="share-preview">{full}</pre>
        <div className="share-grid">
          <a className="share-opt wa" href={`https://wa.me/?text=${enc(full)}`} target="_blank" rel="noopener noreferrer">
            <span>💬</span>WhatsApp
          </a>
          <a className="share-opt tg" href={`https://t.me/share/url?url=${enc(data.url)}&text=${enc(data.text)}`} target="_blank" rel="noopener noreferrer">
            <span>✈️</span>Telegram
          </a>
          <a className="share-opt" href={`mailto:?subject=${enc(data.title)}&body=${enc(full)}`}>
            <span>✉️</span>Email
          </a>
          <button className="share-opt" onClick={copy}>
            <span>{copied ? '✅' : '📋'}</span>
            {copied ? 'Copied!' : 'Copy'}
          </button>
        </div>
        <button className="btn full" onClick={close}>Close</button>
      </div>
    </div>,
    document.body
  );
}
