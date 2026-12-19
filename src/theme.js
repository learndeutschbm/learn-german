export const ACCENTS = [
  { id: 'red', name: 'Deutschland', color: '#d72b2b' },
  { id: 'green', name: 'Kerala green', color: '#0e9f6e' },
  { id: 'blue', name: 'Ocean', color: '#2563eb' },
  { id: 'purple', name: 'Purple', color: '#7c3aed' },
  { id: 'orange', name: 'Sunset', color: '#ea580c' },
  { id: 'pink', name: 'Rose', color: '#db2777' },
];

export function isDark(theme) {
  if (theme === 'dark') return true;
  if (theme === 'light') return false;
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches;
}

export function applyTheme({ theme = 'auto', accent = 'red' } = {}) {
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.dataset.accent = accent;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', isDark(theme) ? '#0f1115' : ACCENTS.find((a) => a.id === accent)?.color || '#d72b2b');
}
