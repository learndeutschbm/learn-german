// ---------- dates ----------
export function todayStr(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}
export function addDays(dateStr, n) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + n);
  return todayStr(dt);
}
export function dayIndex(d = new Date()) {
  return Math.floor(new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() / 86400000);
}

// ---------- storage ----------
export function load(key, fallback) {
  try {
    const s = localStorage.getItem(key);
    return s ? { ...fallback, ...JSON.parse(s) } : fallback;
  } catch {
    return fallback;
  }
}
export function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage may be unavailable (private mode) */
  }
}

// ---------- helpers ----------
export function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export function sample(arr, n) {
  return shuffle(arr).slice(0, n);
}

// ---------- spaced repetition (Leitner boxes) ----------
export const INTERVALS = [0, 1, 3, 7, 14, 30, 60];
export function nextReview(card, grade) {
  // grade: 'again' | 'good' | 'easy'
  const box = card?.box ?? 0;
  let nb = grade === 'again' ? 0 : grade === 'easy' ? Math.min(box + 2, INTERVALS.length - 1) : Math.min(box + 1, INTERVALS.length - 1);
  const due = addDays(todayStr(), grade === 'again' ? 0 : INTERVALS[nb]);
  return { box: nb, due, seen: (card?.seen ?? 0) + 1 };
}

// ---------- text to speech ----------
export const ttsSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;
let voices = [];
function refreshVoices() {
  voices = ttsSupported ? window.speechSynthesis.getVoices() : [];
}
if (ttsSupported) {
  refreshVoices();
  window.speechSynthesis.addEventListener?.('voiceschanged', refreshVoices);
}
export function germanVoices() {
  refreshVoices();
  const de = voices.filter((v) => v.lang && v.lang.toLowerCase().replace('_', '-').startsWith('de'));
  const score = (v) =>
    (v.lang.toLowerCase().includes('de-de') ? 4 : 0) +
    (/google|premium|enhanced|natural|neural/i.test(v.name) ? 2 : 0) +
    (v.localService ? 0 : 1);
  return de.sort((a, b) => score(b) - score(a));
}

function cleanForSpeech(text) {
  return text.replace(/…|\.\.\./g, ' ').replace(/\s*\/\s*/g, '. ').replace(/\(.*?\)/g, '');
}

export function speak(text, { rate = 0.95, voiceName = '', alt = false, lang = 'de-DE' } = {}) {
  return new Promise((resolve) => {
    if (!ttsSupported) return resolve();
    const synth = window.speechSynthesis;
    if (synth.speaking || synth.pending) synth.cancel();
    const u = new SpeechSynthesisUtterance(cleanForSpeech(text));
    u.lang = lang;
    u.rate = rate;
    if (!lang.startsWith('de')) {
      refreshVoices();
      const v = voices.find((x) => x.lang && x.lang.toLowerCase().startsWith(lang.slice(0, 2)));
      if (v) u.voice = v;
      u.onend = () => resolve();
      u.onerror = () => resolve();
      setTimeout(() => synth.speak(u), 30);
      return;
    }
    const list = germanVoices();
    let v = list.find((x) => x.name === voiceName) || list[0];
    if (alt && list.length > 1) v = list.find((x) => x !== v) || v;
    if (v) u.voice = v;
    if (alt && !(list.length > 1)) u.pitch = 0.8;
    u.onend = () => resolve();
    u.onerror = () => resolve();
    // Small delay helps Chrome after cancel()
    setTimeout(() => synth.speak(u), 30);
  });
}
export function stopSpeaking() {
  if (ttsSupported) window.speechSynthesis.cancel();
}

// ---------- speech recognition ----------
const SR = typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition);
export const srSupported = !!SR;
export function listenGerman() {
  return new Promise((resolve, reject) => {
    if (!SR) return reject(new Error('unsupported'));
    const r = new SR();
    r.lang = 'de-DE';
    r.interimResults = false;
    r.maxAlternatives = 3;
    let done = false;
    r.onresult = (e) => {
      done = true;
      resolve([...e.results[0]].map((a) => a.transcript));
    };
    r.onerror = (e) => {
      if (!done) {
        done = true;
        reject(new Error(e.error || 'error'));
      }
    };
    r.onend = () => {
      if (!done) resolve([]);
    };
    r.start();
  });
}

function norm(s) {
  return s
    .toLowerCase()
    .replace(/ß/g, 'ss')
    .replace(/[’'`´]/g, '')
    .replace(/\(.*?\)/g, ' ')
    .replace(/[^a-zäöü0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
}
// Share of target words that were heard (0..1)
export function matchScore(target, heard) {
  const t = norm(target.split('/')[0]);
  if (!t.length) return 0;
  const h = new Set(norm(heard));
  const hit = t.filter((w) => h.has(w)).length;
  return hit / t.length;
}

// Per-word result for colouring: [{ w: 'Ich', ok: true }, …]
export function wordDiff(target, heard) {
  const h = new Set(norm(heard || ''));
  return target
    .split('/')[0]
    .replace(/\(.*?\)/g, '')
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => {
      const n = norm(w);
      return { w, ok: n.length === 0 || n.every((x) => h.has(x)) };
    });
}

// ---------- article colours ----------
export function articleOf(de) {
  const m = /^(der|die|das)\s/i.exec(de);
  return m ? m[1].toLowerCase() : null;
}

export function greeting() {
  const h = new Date().getHours();
  if (h < 11) return { de: 'Guten Morgen!', en: 'Good morning!', ml: 'സുപ്രഭാതം!' };
  if (h < 18) return { de: 'Guten Tag!', en: 'Good afternoon!', ml: 'നമസ്കാരം!' };
  return { de: 'Guten Abend!', en: 'Good evening!', ml: 'ശുഭസായാഹ്നം!' };
}
