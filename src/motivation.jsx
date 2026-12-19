import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useStore, Trans } from './store.jsx';
import { allItems } from './data.js';
import { todayStr } from './lib.js';
import { ACCENTS, isDark } from './theme.js';
import { appUrl } from './share.jsx';

// ---------- Levels ----------
export const LEVELS = [
  { xp: 0, emoji: '🌱', de: 'Anfänger', en: 'Beginner', ml: 'തുടക്കക്കാരൻ' },
  { xp: 50, emoji: '📗', de: 'Lernender', en: 'Learner', ml: 'പഠിതാവ്' },
  { xp: 150, emoji: '🧭', de: 'Entdecker', en: 'Explorer', ml: 'അന്വേഷകൻ' },
  { xp: 400, emoji: '🚀', de: 'Fortgeschritten', en: 'Advanced', ml: 'മുന്നേറിയവൻ' },
  { xp: 800, emoji: '🏆', de: 'Profi', en: 'Pro', ml: 'വിദഗ്ധൻ' },
  { xp: 1500, emoji: '👑', de: 'Meister', en: 'Master', ml: 'മാസ്റ്റർ' },
];
export function levelOf(xp = 0) {
  let i = 0;
  while (i + 1 < LEVELS.length && xp >= LEVELS[i + 1].xp) i++;
  return { ...LEVELS[i], index: i, next: LEVELS[i + 1] };
}

export function LevelBar() {
  const { progress } = useStore();
  const xp = progress.xp || 0;
  const lv = levelOf(xp);
  const from = lv.xp;
  const to = lv.next ? lv.next.xp : lv.xp;
  const pct = lv.next ? Math.round(((xp - from) / (to - from)) * 100) : 100;
  return (
    <div className="level">
      <div className="level-row">
        <span className="level-name">
          {lv.emoji} <b lang="de">{lv.de}</b> <span className="muted">· {lv.en} · <span lang="ml">{lv.ml}</span></span>
        </span>
        <span className="small muted">{xp} XP</span>
      </div>
      <div className="bar thin"><div style={{ width: `${pct}%` }} /></div>
      {lv.next && <div className="tiny muted">{to - xp} XP to {lv.next.emoji} {lv.next.de}</div>}
    </div>
  );
}

// ---------- Streak warning ----------
export function StreakWarning() {
  const { progress } = useStore();
  const today = todayStr();
  const doneToday = progress.daily.date === today && progress.daily.count > 0;
  const hour = new Date().getHours();
  const y = new Date();
  y.setDate(y.getDate() - 1);
  const alive = progress.streak.last === todayStr(y);
  if (doneToday || !alive || progress.streak.count < 1 || hour < 15) return null;
  return (
    <a className="card streak-warn" href="#/boost">
      <span className="big-emoji-sm">🔥</span>
      <div className="grow">
        <b>Your {progress.streak.count}-day streak ends at midnight!</b>
        <div className="small">Do one quick boost to keep it. · സ്ട്രീക്ക് നഷ്ടപ്പെടാതിരിക്കാൻ ഒരു ചെറിയ പരിശീലനം ചെയ്യൂ.</div>
      </div>
      <span>→</span>
    </a>
  );
}

// ---------- Celebration when the daily goal / a level is reached ----------
export function Celebration() {
  const { progress, settings } = useStore();
  const [show, setShow] = useState(null);
  const prev = useRef({ count: progress.daily.count, xp: progress.xp || 0, date: progress.daily.date });
  useEffect(() => {
    const p = prev.current;
    const xp = progress.xp || 0;
    const count = progress.daily.date === todayStr() ? progress.daily.count : 0;
    const prevCount = p.date === todayStr() ? p.count : 0;
    let msg = null;
    if (levelOf(xp).index > levelOf(p.xp).index) {
      const lv = levelOf(xp);
      msg = { emoji: lv.emoji, title: `Level up: ${lv.de}!`, sub: `${lv.en} · ${lv.ml}` };
    } else if (prevCount < settings.goal && count >= settings.goal) {
      msg = { emoji: '🎯', title: 'Tagesziel erreicht!', sub: 'Daily goal reached · ഇന്നത്തെ ലക്ഷ്യം പൂർത്തിയായി!' };
    }
    prev.current = { count: progress.daily.count, xp, date: progress.daily.date };
    if (msg) {
      setShow(msg);
      try { navigator.vibrate?.([30, 40, 30]); } catch { /* ignore */ }
      const t = setTimeout(() => setShow(null), 2600);
      return () => clearTimeout(t);
    }
  }, [progress.daily.count, progress.xp, settings.goal]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!show) return null;
  const bits = ['🎉', '⭐', '🇩🇪', '✨', '🎊', '💪', '🔥', '🥳'];
  return createPortal(
    <div className="celebrate" onClick={() => setShow(null)}>
      {Array.from({ length: 22 }).map((_, i) => (
        <span key={i} className="confetti" style={{ left: `${(i * 47) % 100}%`, animationDelay: `${(i % 7) * 0.08}s` }}>
          {bits[i % bits.length]}
        </span>
      ))}
      <div className="celebrate-card">
        <div className="big-emoji">{show.emoji}</div>
        <h2>{show.title}</h2>
        <div className="small" lang="ml">{show.sub}</div>
      </div>
    </div>,
    document.body
  );
}

// ---------- App icon badge with due cards (installed app) ----------
export function useAppBadge() {
  const { progress } = useStore();
  useEffect(() => {
    if (!('setAppBadge' in navigator)) return;
    const today = todayStr();
    const due = allItems.filter((i) => progress.srs[i.id] && progress.srs[i.id].due <= today).length;
    (due ? navigator.setAppBadge(due) : navigator.clearAppBadge()).catch?.(() => {});
  }, [progress.srs]);
}

// ---------- Daily reminder (calendar) ----------
function pad(n) {
  return String(n).padStart(2, '0');
}
function firstStart(time) {
  const [h, m] = time.split(':').map(Number);
  const d = new Date();
  d.setHours(h, m, 0, 0);
  if (d < new Date()) d.setDate(d.getDate() + 1);
  return d;
}
function fmtLocal(d) {
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}00`;
}

export function ReminderCard() {
  const { settings, setSettings } = useStore();
  const [added, setAdded] = useState('');
  const time = settings.remind || '19:00';
  const title = '🇩🇪 German time – 10 min (Deutsch Daily)';
  const details = `Keep your streak! Open the app: ${appUrl()}\nജർമ്മൻ പഠിക്കാൻ സമയമായി!`;

  const downloadIcs = () => {
    const start = firstStart(time);
    const end = new Date(start.getTime() + 10 * 60000);
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Deutsch Daily//EN',
      'CALSCALE:GREGORIAN',
      'BEGIN:VEVENT',
      `UID:deutsch-daily-${Date.now()}@learn-german`,
      `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').split('.')[0]}Z`,
      `DTSTART:${fmtLocal(start)}`,
      `DTEND:${fmtLocal(end)}`,
      'RRULE:FREQ=DAILY',
      `SUMMARY:${title}`,
      `DESCRIPTION:${details.replace(/\n/g, '\\n')}`,
      `URL:${appUrl()}`,
      'BEGIN:VALARM',
      'TRIGGER:PT0M',
      'ACTION:DISPLAY',
      'DESCRIPTION:Time for German! 🇩🇪',
      'END:VALARM',
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');
    const blob = new Blob([ics], { type: 'text/calendar' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'deutsch-daily-reminder.ics';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setAdded('ics');
    setSettings({ reminded: true });
  };

  const start = firstStart(time);
  const end = new Date(start.getTime() + 10 * 60000);
  const gUrl =
    'https://calendar.google.com/calendar/render?action=TEMPLATE' +
    `&text=${encodeURIComponent(title)}` +
    `&dates=${fmtLocal(start)}/${fmtLocal(end)}` +
    `&recur=${encodeURIComponent('RRULE:FREQ=DAILY')}` +
    `&details=${encodeURIComponent(details)}`;

  return (
    <div className="card reminder">
      <h3>⏰ Daily reminder · ദിവസേന ഓർമ്മപ്പെടുത്തൽ</h3>
      <Trans
        className="small muted"
        en="Add a daily alarm to your phone calendar so the app calls you back every day — even when it’s closed."
        ml="ഫോണിലെ കലണ്ടറിൽ ദിവസേന അലാറം ചേർക്കൂ — ആപ്പ് അടച്ചിരുന്നാലും എല്ലാ ദിവസവും ഓർമ്മിപ്പിക്കും."
      />
      <label className="field inline-field">
        <span>Time · സമയം</span>
        <input className="input time" type="time" value={time} onChange={(e) => setSettings({ remind: e.target.value })} />
      </label>
      <div className="cta-row left">
        <button className="btn primary" onClick={downloadIcs}>📅 iPhone / Outlook</button>
        <a className="btn" href={gUrl} target="_blank" rel="noopener noreferrer" onClick={() => { setAdded('g'); setSettings({ reminded: true }); }}>📆 Google Calendar</a>
      </div>
      {added && (
        <p className="small good-text">
          {added === 'ics' ? 'Open the downloaded file and tap “Add”. · ഫയൽ തുറന്ന് “Add” അമർത്തൂ.' : 'Tap “Save” in Google Calendar. · “Save” അമർത്തൂ.'}
        </p>
      )}
    </div>
  );
}

// ---------- Appearance ----------
export function ThemeToggle() {
  const { settings, setSettings } = useStore();
  const dark = isDark(settings.theme);
  return (
    <button className="theme-btn" onClick={() => setSettings({ theme: dark ? 'light' : 'dark' })} aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'} title="Day / night mode">
      {dark ? '☀️' : '🌙'}
    </button>
  );
}

export function AppearanceCard() {
  const { settings, setSettings } = useStore();
  return (
    <div className="card">
      <h3>🎨 Appearance · രൂപം</h3>
      <div className="seg">
        {[
          ['light', '☀️ Light'],
          ['dark', '🌙 Night'],
          ['auto', '📱 Auto'],
        ].map(([v, l]) => (
          <button key={v} className={settings.theme === v ? 'on' : ''} onClick={() => setSettings({ theme: v })}>
            {l}
          </button>
        ))}
      </div>
      <p className="small muted">Auto follows your phone’s day/night setting. · ഫോണിന്റെ സെറ്റിംഗ് അനുസരിച്ച് മാറും.</p>
      <div className="swatches">
        {ACCENTS.map((a) => (
          <button
            key={a.id}
            className={`swatch ${settings.accent === a.id ? 'on' : ''}`}
            style={{ '--sw': a.color }}
            onClick={() => setSettings({ accent: a.id })}
            aria-label={a.name}
          >
            <i />
            <span>{a.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
