import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import { applyTheme } from './theme.js';
import { load, save, todayStr, addDays, nextReview, speak } from './lib.js';

const SETTINGS_KEY = 'dd.settings.v1';
const PROGRESS_KEY = 'dd.progress.v1';

const defaultSettings = { lang: 'both', pron: true, rate: 0.9, voice: '', goal: 10, name: '', job: '', topics: [], onboarded: false, last: '', theme: 'auto', accent: 'red', remind: '19:00' };
const defaultProgress = {
  learned: {},
  favs: {},
  srs: {},
  units: {},
  tests: {},
  custom: [],
  sessions: {},
  streak: { last: '', count: 0, best: 0 },
  daily: { date: '', count: 0 },
  xp: 0,
};

const Ctx = createContext(null);

export function StoreProvider({ children }) {
  const [settings, setSettingsState] = useState(() => load(SETTINGS_KEY, defaultSettings));
  const [progress, setProgress] = useState(() => load(PROGRESS_KEY, defaultProgress));

  useEffect(() => save(SETTINGS_KEY, settings), [settings]);
  useEffect(() => {
    applyTheme(settings);
    if (settings.theme !== 'auto') return;
    const mq = window.matchMedia?.('(prefers-color-scheme: dark)');
    const on = () => applyTheme(settings);
    mq?.addEventListener?.('change', on);
    return () => mq?.removeEventListener?.('change', on);
  }, [settings.theme, settings.accent]);
  useEffect(() => save(PROGRESS_KEY, progress), [progress]);

  const setSettings = useCallback((patch) => setSettingsState((s) => ({ ...s, ...patch })), []);

  // Count one unit of activity toward today's goal and the streak.
  const bumpActivity = (p) => {
    const today = todayStr();
    const daily = p.daily.date === today ? { date: today, count: p.daily.count + 1 } : { date: today, count: 1 };
    let streak = p.streak;
    if (streak.last !== today) {
      const count = streak.last === addDays(today, -1) ? streak.count + 1 : 1;
      streak = { last: today, count, best: Math.max(streak.best || 0, count) };
    }
    return { ...p, daily, streak, xp: (p.xp || 0) + 1 };
  };

  const toggleLearned = useCallback((id) => {
    setProgress((p) => {
      const learned = { ...p.learned };
      if (learned[id]) {
        delete learned[id];
        return { ...p, learned };
      }
      learned[id] = true;
      return bumpActivity({ ...p, learned });
    });
  }, []);

  const review = useCallback((id, grade) => {
    setProgress((p) => {
      const srs = { ...p.srs, [id]: nextReview(p.srs[id], grade) };
      const learned = grade === 'again' ? p.learned : { ...p.learned, [id]: true };
      return bumpActivity({ ...p, srs, learned });
    });
  }, []);

  const toggleFav = useCallback((id) => {
    setProgress((p) => {
      const favs = { ...(p.favs || {}) };
      if (favs[id]) delete favs[id];
      else favs[id] = true;
      return { ...p, favs };
    });
  }, []);

  const setUnitScore = useCallback((id, score) => {
    setProgress((p) => {
      const units = { ...(p.units || {}) };
      units[id] = Math.max(units[id] || 0, score);
      return bumpActivity({ ...p, units });
    });
  }, []);

  const setTestScore = useCallback((level, pct) => {
    setProgress((p) => ({ ...p, tests: { ...(p.tests || {}), [level]: Math.max((p.tests || {})[level] || 0, pct) } }));
  }, []);

  const addCustom = useCallback((item) => {
    setProgress((p) => bumpActivity({ ...p, custom: [{ ...item, id: `mine-${Date.now()}`, kind: 'phrase', scenario: 'mine' }, ...(p.custom || [])] }));
  }, []);

  const removeCustom = useCallback((id) => {
    setProgress((p) => ({ ...p, custom: (p.custom || []).filter((c) => c.id !== id) }));
  }, []);

  const finishSession = useCallback(() => {
    setProgress((p) => ({ ...p, sessions: { ...(p.sessions || {}), [todayStr()]: true } }));
  }, []);

  const recordPractice = useCallback(() => setProgress((p) => bumpActivity(p)), []);

  const resetProgress = useCallback(() => setProgress((p) => ({ ...defaultProgress, favs: p.favs || {}, custom: p.custom || [] })), []);

  const say = useCallback(
    (text, opts = {}) => speak(text, { rate: settings.rate, voiceName: settings.voice, ...opts }),
    [settings.rate, settings.voice]
  );

  const value = useMemo(
    () => ({ settings, setSettings, progress, toggleLearned, toggleFav, review, recordPractice, resetProgress, say, setUnitScore, setTestScore, addCustom, removeCustom, finishSession }),
    [settings, setSettings, progress, toggleLearned, toggleFav, review, recordPractice, resetProgress, say, setUnitScore, setTestScore, addCustom, removeCustom, finishSession]
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  return useContext(Ctx);
}

// Shows English, Malayalam or both, depending on settings.
export function Trans({ en, ml, className = '' }) {
  const { settings } = useStore();
  return (
    <div className={`trans ${className}`}>
      {settings.lang !== 'ml' && en && <div className="en">{en}</div>}
      {settings.lang !== 'en' && ml && <div className="ml" lang="ml">{ml}</div>}
    </div>
  );
}
