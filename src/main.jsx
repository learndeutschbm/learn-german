import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles.css';
import { applyTheme } from './theme.js';

// Apply the saved theme before the first paint (no white flash at night).
try {
  applyTheme(JSON.parse(localStorage.getItem('dd.settings.v1') || '{}'));
} catch {
  applyTheme();
}

// Catch the browser's install prompt as early as possible so the
// in-app "Install app" button can show it later.
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  window.__installPrompt = e;
  window.dispatchEvent(new Event('installprompt-ready'));
});
window.addEventListener('appinstalled', () => {
  window.__installPrompt = null;
  window.dispatchEvent(new Event('installprompt-done'));
});

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
}
