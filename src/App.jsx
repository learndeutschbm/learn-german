import { useEffect, useMemo, useState } from 'react';
import { StoreProvider, useStore, Trans } from './store.jsx';
import { scenarios, workTopics, lifeTopics, scenarioById, allPhrases, allItems, deckItems } from './data.js';
import { PhraseCard, WordRow, DialogueView, ProgressBar, PlayButtons, GermanWord, useMic, MicResult } from './components.jsx';
import { InstallButton, InstallCard } from './install.jsx';
import { ShareHost, share, appUrl } from './share.jsx';
import { Onboarding, ProfileEditor, SearchBox, SearchResults, TodayCard, ShareCard, Saved, ListenRepeat, MemoryGuide, myTopicIds } from './extras.jsx';
import { MatchGame, GapGame, fadingCount } from './games.jsx';
import { Course, Unit, LevelTest, CourseCard } from './course.jsx';
import { NumbersTrainer } from './numbers.jsx';
import { MyPhrases } from './mine.jsx';
import { TodayLesson, TodayButton } from './today.jsx';
import { GamesHub, SentenceBuilder, Blitz, ArtikelGame, MemoryFlip } from './games2.jsx';
import { MemoryPalace } from './palace.jsx';
import { EasyTricks } from './tricks.jsx';
import { LevelBar, StreakWarning, Celebration, useAppBadge, ReminderCard, ThemeToggle, AppearanceCard } from './motivation.jsx';
import { todayStr, dayIndex, shuffle, sample, greeting, stopSpeaking, germanVoices, ttsSupported, srSupported } from './lib.js';

// ---------- tiny hash router ----------
function useRoute() {
  const get = () => window.location.hash.replace(/^#/, '') || '/';
  const [route, setRoute] = useState(get);
  useEffect(() => {
    const onChange = () => {
      setRoute(get());
      stopSpeaking();
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return route;
}
const go = (path) => (window.location.hash = path);

export default function App() {
  return (
    <StoreProvider>
      <Shell />
    </StoreProvider>
  );
}

function Shell() {
  const route = useRoute();
  useAppBadge();
  const parts = route.split('/').filter(Boolean);
  let page;
  if (parts[0] === 'lesson' && scenarioById[parts[1]]) page = <Lesson s={scenarioById[parts[1]]} />;
  else if (parts[0] === 'practice') page = <Practice />;
  else if (parts[0] === 'cards') page = <Flashcards key={route} deck={parts[1] || 'all'} />;
  else if (parts[0] === 'quiz') page = <Quiz key={route} deck={parts[1] || 'all'} />;
  else if (parts[0] === 'settings') page = <Settings />;
  else if (parts[0] === 'listen') page = <ListenRepeat key={route} deck={parts[1] || 'all'} />;
  else if (parts[0] === 'saved') page = <Saved />;
  else if (parts[0] === 'memory') page = <MemoryGuide />;
  else if (parts[0] === 'match') page = <MatchGame key={route} deck={parts[1] || 'all'} />;
  else if (parts[0] === 'gap') page = <GapGame key={route} deck={parts[1] || 'all'} />;
  else if (parts[0] === 'boost') page = <MatchGame key={route} deck="boost" />;
  else if (parts[0] === 'course') page = <Course />;
  else if (parts[0] === 'unit') page = <Unit key={route} id={parts[1]} />;
  else if (parts[0] === 'test') page = <LevelTest key={route} level={parts[1]} />;
  else if (parts[0] === 'numbers') page = <NumbersTrainer />;
  else if (parts[0] === 'mine') page = <MyPhrases />;
  else if (parts[0] === 'today') page = <TodayLesson key={route} />;
  else if (parts[0] === 'games') page = <GamesHub />;
  else if (parts[0] === 'tricks') page = <EasyTricks />;
  else if (parts[0] === 'build') page = <SentenceBuilder key={route} deck={parts[1] || 'top'} />;
  else if (parts[0] === 'blitz') page = <Blitz key={route} deck={parts[1] || 'top'} />;
  else if (parts[0] === 'artikel') page = <ArtikelGame key={route} />;
  else if (parts[0] === 'flip') page = <MemoryFlip key={route} deck={parts[1] || 'top'} />;
  else if (parts[0] === 'palace') page = <MemoryPalace key={route} deck={parts[1] || 'top'} />;
  else page = <Home />;

  const tab = ['practice', 'cards', 'quiz', 'listen', 'saved', 'match', 'gap', 'boost', 'mine', 'games', 'build', 'blitz', 'artikel', 'flip', 'palace'].includes(parts[0])
    ? 'practice'
    : ['course', 'unit', 'test', 'numbers'].includes(parts[0])
    ? 'course'
    : parts[0] === 'settings'
    ? 'settings'
    : 'learn';

  return (
    <div className="app">
      <header className="topbar">
        <a href="#/" className="brand">
          <span className="flag" aria-hidden="true"><i /><i /><i /></span>
          <span>
            Deutsch Daily
            <small>German for everyday life · ദിവസേന ജർമ്മൻ</small>
          </span>
        </a>
        <ThemeToggle />
        <InstallButton />
      </header>
      <main className="content">{page}</main>
      <Onboarding />
      <ShareHost />
      <Celebration />
      <nav className="tabbar">
        <a href="#/" className={tab === 'learn' ? 'on' : ''}>
          <span>📚</span>Learn<small>പഠിക്കാം</small>
        </a>
        <a href="#/course" className={tab === 'course' ? 'on' : ''}>
          <span>🎓</span>Course<small>കോഴ്സ്</small>
        </a>
        <a href="#/practice" className={tab === 'practice' ? 'on' : ''}>
          <span>🧠</span>Practice<small>പരിശീലനം</small>
        </a>
        <a href="#/settings" className={tab === 'settings' ? 'on' : ''}>
          <span>⚙️</span>Settings<small>ക്രമീകരണം</small>
        </a>
      </nav>
    </div>
  );
}

// ---------- Home ----------
function Home() {
  const { progress, settings } = useStore();
  const [query, setQuery] = useState('');
  const g = greeting();
  const mine = myTopicIds(settings);
  const rest = (list) => list.filter((s) => !mine.includes(s.id));
  const last = scenarioById[settings.last];
  const fading = fadingCount(progress);
  const today = todayStr();
  const done = progress.daily.date === today ? progress.daily.count : 0;
  const daily = allPhrases[dayIndex() % allPhrases.length];
  const dueCount = allItems.filter((i) => progress.srs[i.id] && progress.srs[i.id].due <= today).length;
  const streakAlive = progress.streak.last === today || progress.streak.last === shiftDay(today, -1);
  const streak = streakAlive ? progress.streak.count : 0;

  return (
    <>
      <section className="hero card">
        <div className="hero-top">
          <div>
            <h1 lang="de">{settings.name ? `${g.de.replace('!', '')}, ${settings.name}!` : g.de}</h1>
            <Trans en={g.en} ml={g.ml} className="small" />
          </div>
          <div className="streak" title="Day streak">
            <span>🔥</span>
            <b>{streak}</b>
            <small>day{streak === 1 ? '' : 's'}</small>
          </div>
        </div>
        <div className="goal">
          <div className="goal-label">
            <span>Today’s goal · ഇന്നത്തെ ലക്ഷ്യം</span>
            <b>{Math.min(done, settings.goal)}/{settings.goal}</b>
          </div>
          <ProgressBar value={done} max={settings.goal} />
        </div>
        <LevelBar />
        <TodayButton />
        <div className="hero-actions">
          <a className="btn" href="#/cards/all">
            {dueCount ? `Review ${dueCount} card${dueCount === 1 ? '' : 's'}` : 'Start flashcards'}
          </a>
          <a className="btn" href="#/quiz/all">Quick quiz</a>
        </div>
        {last && (
          <a className="continue" href={`#/lesson/${last.id}`}>
            ▶ Continue: {last.emoji} {last.en} <span className="muted">· തുടരൂ</span>
          </a>
        )}
      </section>

      <SearchBox query={query} setQuery={setQuery} />
      {query ? (
        <SearchResults query={query} />
      ) : (
      <>
      <StreakWarning />
      <CourseCard />
      <a className="card boost-card" href="#/boost">
        <span className="boost-emoji">⚡</span>
        <div className="grow">
          <b>{fading ? `${fading} word${fading === 1 ? '' : 's'} fading from memory` : '2-minute memory boost'}</b>
          <div className="small">{fading ? 'Boost them now before you forget · മറക്കും മുമ്പ് ഉറപ്പിക്കൂ' : 'A quick game to lock words into memory · ഓർമ്മയിൽ ഉറപ്പിക്കാൻ ഒരു ചെറിയ കളി'}</div>
        </div>
        <span className="boost-go">Go</span>
      </a>
      <TodayCard />
      {!settings.reminded && <ReminderCard />}

      <section className="card daily">
        <div className="eyebrow">⭐ Phrase of the day · ഇന്നത്തെ വാക്യം</div>
        <div className="row">
          <div className="grow">
            <div className="de big" lang="de">{daily.de}</div>
            {settings.pron && daily.pron && <div className="pron" lang="ml">🗣️ {daily.pron}</div>}
          </div>
          <PlayButtons text={daily.de} />
        </div>
        <Trans en={daily.en} ml={daily.ml} />
        <div className="row-between">
          <a className="link" href={`#/lesson/${daily.scenario}`}>
            From: {scenarioById[daily.scenario].en} →
          </a>
          <button className="chip" onClick={() => share({ text: `🇩🇪 Phrase of the day: ${daily.de}\n🇬🇧 ${daily.en}\n🇮🇳 ${daily.ml}`, url: appUrl(`/lesson/${daily.scenario}`) })}>↗ Share</button>
        </div>
      </section>

      <div className="duo trio">
        <a className="card duo-card" href="#/tricks">
          <span className="mode-emoji">💡</span>
          <b>10 easy tricks</b>
          <span className="tiny muted" lang="ml">എളുപ്പ സൂത്രങ്ങൾ</span>
        </a>
        <a className="card duo-card" href="#/games">
          <span className="mode-emoji">🎮</span>
          <b>Memory games</b>
          <span className="tiny muted" lang="ml">ഓർമ്മ കളികൾ</span>
        </a>
        <a className="card duo-card" href="#/cards/top">
          <span className="mode-emoji">🔥</span>
          <b>Must-know 100</b>
          <span className="tiny muted" lang="ml">ഏറ്റവും പ്രധാനം</span>
        </a>
      </div>
      <a className="card memory-link" href="#/memory">
        <span className="mode-emoji">🧠</span>
        <div className="grow">
          <b>How to never forget</b>
          <div className="small muted">10 memory tricks + easy der/die/das rules</div>
          <div className="small muted" lang="ml">മറക്കാതിരിക്കാനുള്ള 10 സൂത്രങ്ങൾ</div>
        </div>
        <span className="muted">→</span>
      </a>

      {mine.length > 0 && (
        <>
          <h2 className="section-title">
            For you{settings.name ? `, ${settings.name}` : ''} <small lang="ml">നിങ്ങൾക്കായി</small>
          </h2>
          <TopicGrid list={mine.map((id) => scenarioById[id])} />
        </>
      )}

      <h2 className="section-title">
        🏠 Daily life <small lang="ml">ദൈനംദിന ജീവിതം</small>
      </h2>
      <TopicGrid list={rest(lifeTopics)} />

      {rest(workTopics).length > 0 && (
        <>
          <h2 className="section-title">
            💼 {mine.length ? 'More for work' : 'Work life'} <small lang="ml">ജോലി ജീവിതം</small>
          </h2>
          <TopicGrid list={rest(workTopics)} />
        </>
      )}

      <ShareCard />
      <InstallCard />
      </>
      )}
    </>
  );
}

function TopicGrid({ list }) {
  const { progress } = useStore();
  return (
      <div className="grid">
        {list.map((s) => {
          const items = [...s.phrases, ...s.words];
          const learned = items.filter((i) => progress.learned[i.id]).length;
          return (
            <a key={s.id} className="card tile" href={`#/lesson/${s.id}`}>
              <div className="tile-emoji">{s.emoji}{s.pack && <span className="badge">Job</span>}</div>
              <div className="tile-de" lang="de">{s.de}</div>
              <Trans en={s.en} ml={s.ml} className="small" />
              <ProgressBar value={learned} max={items.length} />
              <div className="tile-count muted">{learned}/{items.length} learned</div>
            </a>
          );
        })}
      </div>
  );
}

function shiftDay(d, n) {
  const [y, m, day] = d.split('-').map(Number);
  return todayStr(new Date(y, m - 1, day + n));
}

// ---------- Lesson ----------
function Lesson({ s }) {
  const [tab, setTab] = useState('phrases');
  const { progress, setSettings } = useStore();
  useEffect(() => setSettings({ last: s.id }), [s.id, setSettings]);
  const items = [...s.phrases, ...s.words];
  const learned = items.filter((i) => progress.learned[i.id]).length;
  return (
    <>
      <a className="back" href="#/">← All topics</a>
      <section className="lesson-head">
        <div className="lesson-emoji">{s.emoji}</div>
        <div className="grow">
          <h1 lang="de">{s.de}</h1>
          <Trans en={s.en} ml={s.ml} />
        </div>
      </section>
      <Trans en={s.about.en} ml={s.about.ml} className="small muted about" />
      <ProgressBar value={learned} max={items.length} />
      <a className="btn listen-cta" href={`#/listen/${s.id}`}>🎧 Listen & repeat (hands-free) · കേട്ട് ആവർത്തിക്കൂ</a>

      <div className="tabs" role="tablist">
        {[
          ['phrases', 'Phrases', 'വാക്യങ്ങൾ'],
          ['dialogue', 'Conversation', 'സംഭാഷണം'],
          ['words', 'Words', 'വാക്കുകൾ'],
        ].filter(([id]) => id !== 'dialogue' || s.dialogue).map(([id, en, ml]) => (
          <button key={id} role="tab" aria-selected={tab === id} className={tab === id ? 'on' : ''} onClick={() => setTab(id)}>
            {en}
            <small lang="ml">{ml}</small>
          </button>
        ))}
      </div>

      {tab === 'phrases' && (
        <div className="stack">
          {s.phrases.map((p) => (
            <PhraseCard key={p.id} item={p} />
          ))}
        </div>
      )}
      {tab === 'dialogue' && s.dialogue && <DialogueView dialogue={s.dialogue} />}
      {tab === 'words' && (
        <div className="card list">
          <div className="legend small">
            <span className="art art-der">der</span> masculine · <span className="art art-die">die</span> feminine ·{' '}
            <span className="art art-das">das</span> neuter
          </div>
          {s.words.map((w) => (
            <WordRow key={w.id} item={w} />
          ))}
        </div>
      )}

      <div className="cta-row">
        <a className="btn primary" href={`#/cards/${s.id}`}>🃏 Flashcards</a>
        <a className="btn" href={`#/quiz/${s.id}`}>❓ Quiz</a>
        <a className="btn" href={`#/listen/${s.id}`}>🎧 Listen</a>
      </div>
    </>
  );
}

// ---------- Practice hub ----------
function Practice() {
  const { progress } = useStore();
  const [deck, setDeck] = useState('all');
  const today = todayStr();
  const items = deckItems(deck, progress.favs || {}, progress.custom || []);
  const savedCount = Object.keys(progress.favs || {}).length;
  const due = items.filter((i) => progress.srs[i.id] && progress.srs[i.id].due <= today).length;
  const fresh = items.filter((i) => !progress.srs[i.id]).length;
  const learnedAll = allItems.filter((i) => progress.learned[i.id]).length;

  return (
    <>
      <h1>Practice <small lang="ml">പരിശീലനം</small></h1>
      <div className="card stats">
        <div><b>{learnedAll}</b><small>learned<br />പഠിച്ചത്</small></div>
        <div><b>{progress.streak.best || 0}</b><small>best streak<br />മികച്ച തുടർച്ച</small></div>
        <div><b>{allItems.length}</b><small>total items<br />ആകെ</small></div>
      </div>

      <label className="field">
        <span>Topic · വിഷയം</span>
        <select value={deck} onChange={(e) => setDeck(e.target.value)}>
          <option value="all">All topics</option>
          <option value="top">🔥 Must-know (top 100)</option>
          <option value="favs">⭐ My saved ({savedCount})</option>
          <option value="mine">✍️ My phrases ({(progress.custom || []).length})</option>
          {scenarios.map((s) => (
            <option key={s.id} value={s.id}>
              {s.emoji} {s.en} — {s.de}
            </option>
          ))}
        </select>
      </label>

      <a className="card mode games-cta" href="#/games">
        <div className="mode-emoji">🎮</div>
        <div className="grow">
          <h3>Memory games</h3>
          <Trans en="Sentence builder, 60-second blitz, der/die/das, memory cards, memory palace and more." ml="വാക്യം ഉണ്ടാക്കൽ, 60 സെക്കൻഡ് ചലഞ്ച്, der/die/das, ഓർമ്മ കാർഡുകൾ, ഓർമ്മ കൊട്ടാരം…" className="small" />
        </div>
      </a>
      <a className="card mode" href={`#/cards/${deck}`}>
        <div className="mode-emoji">🃏</div>
        <div className="grow">
          <h3>Flashcards</h3>
          <Trans en="Spaced repetition: cards come back just before you forget them." ml="മറക്കുന്നതിന് തൊട്ടുമുമ്പ് കാർഡുകൾ വീണ്ടും വരും." className="small" />
          <div className="small muted">{due} due · {fresh} new</div>
        </div>
      </a>
      <a className="card mode" href={`#/quiz/${deck}`}>
        <div className="mode-emoji">❓</div>
        <div className="grow">
          <h3>Quiz</h3>
          <Trans en="10 questions: pick the right German and test your listening." ml="10 ചോദ്യങ്ങൾ: ശരിയായ ജർമ്മൻ തിരഞ്ഞെടുക്കൂ, കേൾവി പരീക്ഷിക്കൂ." className="small" />
        </div>
      </a>
      <a className="card mode" href="#/boost">
        <div className="mode-emoji">⚡</div>
        <div className="grow">
          <h3>Memory boost</h3>
          <Trans en="Finds the words you are starting to forget and locks them in with a quick game." ml="മറന്നുതുടങ്ങുന്ന വാക്കുകൾ കണ്ടെത്തി ഒരു ചെറിയ കളിയിലൂടെ ഉറപ്പിക്കും." className="small" />
        </div>
      </a>
      <a className="card mode" href={`#/match/${deck}`}>
        <div className="mode-emoji">🧩</div>
        <div className="grow">
          <h3>Match the pairs</h3>
          <Trans en="Race the clock: connect German with its meaning." ml="സമയത്തിനെതിരെ: ജർമ്മനും അർത്ഥവും ചേർക്കൂ." className="small" />
        </div>
      </a>
      <a className="card mode" href={`#/gap/${deck}`}>
        <div className="mode-emoji">✍️</div>
        <div className="grow">
          <h3>Fill the gap</h3>
          <Trans en="Find the missing word in real sentences." ml="വാക്യത്തിലെ വിട്ടുപോയ വാക്ക് കണ്ടെത്തൂ." className="small" />
        </div>
      </a>
      <a className="card mode" href={`#/listen/${deck}`}>
        <div className="mode-emoji">🎧</div>
        <div className="grow">
          <h3>Listen & repeat</h3>
          <Trans en="Hands-free: great on the train or in your break." ml="കൈ ഉപയോഗിക്കാതെ: ട്രെയിനിലോ ബ്രേക്കിലോ പരിശീലിക്കാം." className="small" />
        </div>
      </a>
      <a className="card mode" href="#/mine">
        <div className="mode-emoji">✍️</div>
        <div className="grow">
          <h3>My phrases</h3>
          <Trans en="Add sentences you hear at work — they become flashcards too." ml="ജോലിസ്ഥലത്ത് കേൾക്കുന്ന വാക്യങ്ങൾ ചേർക്കൂ — അവയും ഫ്ലാഷ്‌കാർഡുകളാകും." className="small" />
        </div>
      </a>
      <a className="card mode" href="#/numbers">
        <div className="mode-emoji">🔢</div>
        <div className="grow">
          <h3>Numbers & clock</h3>
          <Trans en="Hear numbers and part numbers, learn German clock times." ml="നമ്പറുകൾ കേട്ട് മനസ്സിലാക്കാനും ജർമ്മൻ സമയം പറയാനും." className="small" />
        </div>
      </a>
      <a className="card mode" href="#/saved">
        <div className="mode-emoji">⭐</div>
        <div className="grow">
          <h3>My saved phrases</h3>
          <Trans en={`${savedCount} saved. Tap ☆ Save on any phrase to add it.`} ml={`${savedCount} എണ്ണം സേവ് ചെയ്തു.`} className="small" />
        </div>
      </a>
      <a className="card mode" href="#/memory">
        <div className="mode-emoji">🧠</div>
        <div className="grow">
          <h3>Memory tricks</h3>
          <Trans en="How to remember everything you learn." ml="പഠിച്ചതെല്ലാം എങ്ങനെ ഓർമ്മയിൽ നിർത്താം." className="small" />
        </div>
      </a>
      {srSupported && (
        <a className="card mode" href={`#/lesson/${scenarioById[deck] ? deck : 'basics'}`}>
          <div className="mode-emoji">🎤</div>
          <div className="grow">
            <h3>Speaking</h3>
            <Trans en="Open a topic and tap “Say it” on any phrase — the app checks your pronunciation." ml="ഏതെങ്കിലും വാക്യത്തിൽ “Say it” അമർത്തൂ — ആപ്പ് നിങ്ങളുടെ ഉച്ചാരണം പരിശോധിക്കും." className="small" />
          </div>
        </a>
      )}
    </>
  );
}

// ---------- Flashcards ----------
function buildQueue(items, srs) {
  const today = todayStr();
  const due = shuffle(items.filter((i) => srs[i.id] && srs[i.id].due <= today)).slice(0, 20);
  const fresh = items.filter((i) => !srs[i.id]).slice(0, 10);
  return [...due, ...fresh];
}

function Flashcards({ deck }) {
  const { progress, review, say, settings } = useStore();
  const mine = myTopicIds(settings);
  const items = useMemo(() => {
    const list = deckItems(deck, progress.favs || {}, progress.custom || []);
    if (deck !== 'all' || !mine.length) return list;
    const rank = (i) => (mine.includes(i.scenario) ? mine.indexOf(i.scenario) : 99);
    return [...list].sort((a, b) => rank(a) - rank(b));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deck]);
  const [queue, setQueue] = useState(() => buildQueue(items, progress.srs));
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [reverse, setReverse] = useState(false);
  const [doneCount, setDoneCount] = useState(0);
  const card = queue[idx];
  const mic = useMic(card?.de || '');

  useEffect(() => {
    if (card && !reverse && ttsSupported) say(card.de);
    mic.reset();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx, queue, reverse]);

  const title = deck === 'all' ? 'All topics' : deck === 'top' ? '🔥 Must-know' : deck === 'favs' ? '⭐ Saved' : deck === 'mine' ? '✍️ My phrases' : `${scenarioById[deck]?.emoji} ${scenarioById[deck]?.en}`;

  if (!card) {
    return (
      <>
        <a className="back" href="#/practice">← Practice</a>
        <div className="card center done">
          <div className="big-emoji">🎉</div>
          <h2>{doneCount ? 'Super gemacht!' : 'Alles erledigt!'}</h2>
          <Trans
            en={doneCount ? `You reviewed ${doneCount} cards. Come back tomorrow for more.` : 'No cards are due right now. Come back tomorrow, or practise anyway.'}
            ml={doneCount ? `നിങ്ങൾ ${doneCount} കാർഡുകൾ പഠിച്ചു. നാളെ വീണ്ടും വരൂ.` : 'ഇപ്പോൾ കാർഡുകളൊന്നും ബാക്കിയില്ല. നാളെ വരൂ, അല്ലെങ്കിൽ എന്തായാലും പരിശീലിക്കൂ.'}
          />
          <div className="cta-row">
            <button
              className="btn primary"
              onClick={() => {
                setQueue(sample(items, 10));
                setIdx(0);
                setFlipped(false);
              }}
            >
              Practise 10 more
            </button>
            <a className="btn" href="#/">Home</a>
          </div>
        </div>
      </>
    );
  }

  const grade = (g) => {
    review(card.id, g);
    setDoneCount((c) => c + 1);
    if (g === 'again') setQueue((q) => [...q, card]);
    setFlipped(false);
    setIdx((i) => i + 1);
  };

  const showFront = reverse ? 'meaning' : 'german';
  return (
    <>
      <a className="back" href="#/practice">← Practice</a>
      <div className="fc-top">
        <span className="small muted">{title}</span>
        <span className="small muted">{idx + 1} / {queue.length}</span>
      </div>
      <ProgressBar value={idx} max={queue.length} />
      <label className="switch small">
        <input type="checkbox" checked={reverse} onChange={(e) => { setReverse(e.target.checked); setFlipped(false); }} />
        <span>Reverse: see meaning, say the German · അർത്ഥം കണ്ട് ജർമ്മൻ പറയൂ</span>
      </label>

      <div className={`card flashcard ${flipped ? 'flipped' : ''}`} onClick={() => !flipped && setFlipped(true)}>
        {showFront === 'german' || flipped ? (
          <div className="row center-row">
            <div className="de big" lang="de">{card.kind === 'word' ? <GermanWord text={card.de} /> : card.de}</div>
            <PlayButtons text={card.de} />
          </div>
        ) : null}
        {(showFront === 'meaning' || flipped) && <Trans en={card.en} ml={card.ml} className={flipped ? '' : 'big-trans'} />}
        {flipped && settings.pron && card.pron && <div className="pron" lang="ml">🗣️ {card.pron}</div>}
        {flipped && card.trick && <div className="trick"><span className="tip-icon">🧠</span><Trans en={card.trick.en} ml={card.trick.ml} /></div>}
        {!flipped && <div className="tap muted">Tap to show answer · ഉത്തരം കാണാൻ ടാപ്പ് ചെയ്യൂ</div>}
      </div>

      {srSupported && (
        <div className="center">
          <button className={`chip ${mic.state === 'listening' ? 'chip-rec' : ''}`} onClick={mic.start}>
            {mic.state === 'listening' ? '● Listening…' : '🎤 Say it out loud'}
          </button>
          <MicResult mic={mic} />
        </div>
      )}

      {flipped && (
        <div className="grades">
          <button className="btn again" onClick={() => grade('again')}>Again<small>വീണ്ടും</small></button>
          <button className="btn good" onClick={() => grade('good')}>Good<small>ശരി</small></button>
          <button className="btn easy" onClick={() => grade('easy')}>Easy<small>എളുപ്പം</small></button>
        </div>
      )}
    </>
  );
}

// ---------- Quiz ----------
function makeQuestions(items) {
  const pick = sample(items, Math.min(10, items.length));
  return pick.map((it, i) => {
    const sameKind = (items.length >= 8 ? items : allItems).filter((x) => x.kind === it.kind && x.id !== it.id && x.de !== it.de);
    const options = shuffle([it, ...sample(sameKind, 3)]);
    return { it, type: i % 2 === 0 || !ttsSupported ? 'meaning' : 'listen', options };
  });
}

function Quiz({ deck }) {
  const { say, recordPractice, progress } = useStore();
  const items = deckItems(deck, progress.favs || {}, progress.custom || []);
  const [qs, setQs] = useState(() => makeQuestions(items));
  const [n, setN] = useState(0);
  const [picked, setPicked] = useState(null);
  const [score, setScore] = useState(0);
  const q = qs[n];

  useEffect(() => {
    if (q?.type === 'listen') say(q.it.de);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n, qs]);

  if (!qs.length) {
    return (
      <>
        <a className="back" href="#/practice">← Practice</a>
        <div className="card center muted">Nothing to quiz yet. Save some phrases first. · ആദ്യം കുറച്ച് വാക്യങ്ങൾ സേവ് ചെയ്യൂ.</div>
      </>
    );
  }
  if (!q) {
    const pct = Math.round((score / qs.length) * 100);
    return (
      <>
        <a className="back" href="#/practice">← Practice</a>
        <div className="card center done">
          <div className="big-emoji">{pct >= 80 ? '🏆' : pct >= 50 ? '👍' : '💪'}</div>
          <h2>{score} / {qs.length}</h2>
          <Trans
            en={pct >= 80 ? 'Excellent! Ausgezeichnet!' : pct >= 50 ? 'Good job! Keep going.' : 'Keep practising — you’ll get there!'}
            ml={pct >= 80 ? 'മികച്ചത്!' : pct >= 50 ? 'നന്നായി! തുടരൂ.' : 'പരിശീലനം തുടരൂ — നിങ്ങൾക്ക് കഴിയും!'}
          />
          <div className="cta-row">
            <button className="btn primary" onClick={() => { setQs(makeQuestions(items)); setN(0); setScore(0); setPicked(null); }}>
              New quiz
            </button>
            <button
              className="btn"
              onClick={() =>
                share({ text: `I scored ${score}/${qs.length} in my German quiz on Deutsch Daily 🇩🇪 Can you beat me? 💪\nജർമ്മൻ ക്വിസിൽ എനിക്ക് ${score}/${qs.length} കിട്ടി!` })
              }
            >
              ↗ Share score
            </button>
            <a className="btn" href="#/">Home</a>
          </div>
        </div>
      </>
    );
  }

  const choose = (o) => {
    if (picked) return;
    setPicked(o.id);
    if (o.id === q.it.id) setScore((s) => s + 1);
    recordPractice();
    if (q.type === 'meaning') say(q.it.de);
  };

  return (
    <>
      <a className="back" href="#/practice">← Practice</a>
      <div className="fc-top">
        <span className="small muted">Question {n + 1} / {qs.length}</span>
        <span className="small muted">Score: {score}</span>
      </div>
      <ProgressBar value={n} max={qs.length} />

      <div className="card quiz-q">
        {q.type === 'meaning' ? (
          <>
            <div className="eyebrow">Which is the German for… · ഇതിന്റെ ജർമ്മൻ ഏത്?</div>
            <Trans en={q.it.en} ml={q.it.ml} className="big-trans" />
          </>
        ) : (
          <>
            <div className="eyebrow">Listen. What does it mean? · കേട്ട് അർത്ഥം തിരഞ്ഞെടുക്കൂ</div>
            <button className="btn primary listen-btn" onClick={() => say(q.it.de)}>🔊 Play again</button>
            <button className="btn listen-btn" onClick={() => say(q.it.de, { rate: 0.55 })}>🐢 Slow</button>
            {picked && <div className="de big" lang="de">{q.it.de}</div>}
          </>
        )}
      </div>

      <div className="options">
        {q.options.map((o) => {
          const state = !picked ? '' : o.id === q.it.id ? 'correct' : o.id === picked ? 'wrong' : 'dim';
          return (
            <button key={o.id} className={`option ${state}`} onClick={() => choose(o)}>
              {q.type === 'meaning' ? <span className="de" lang="de">{o.de}</span> : <Trans en={o.en} ml={o.ml} />}
            </button>
          );
        })}
      </div>

      {picked && (
        <div className="center">
          <p className={picked === q.it.id ? 'good-text' : 'bad-text'}>
            {picked === q.it.id ? 'Richtig! ✅ ശരി!' : 'Leider falsch ❌ തെറ്റി'}
          </p>
          <button className="btn primary" onClick={() => { setPicked(null); setN((x) => x + 1); }}>
            {n + 1 < qs.length ? 'Next →' : 'See result'}
          </button>
        </div>
      )}
    </>
  );
}

// ---------- Settings ----------
function Settings() {
  const { settings, setSettings, resetProgress, say } = useStore();
  const [voices, setVoices] = useState(() => germanVoices());
  useEffect(() => {
    const t = setTimeout(() => setVoices(germanVoices()), 500);
    return () => clearTimeout(t);
  }, []);

  return (
    <>
      <h1>Settings <small lang="ml">ക്രമീകരണം</small></h1>

      <AppearanceCard />
      <ReminderCard />

      <div className="card">
        <h3>My profile · എന്റെ വിവരങ്ങൾ</h3>
        <ProfileEditor compact onDone={() => window.scrollTo({ top: 0, behavior: 'smooth' })} />
      </div>

      <div className="card">
        <h3>Translation language · വിവർത്തന ഭാഷ</h3>
        <div className="seg">
          {[
            ['both', 'Both · രണ്ടും'],
            ['en', 'English'],
            ['ml', 'മലയാളം'],
          ].map(([v, l]) => (
            <button key={v} className={settings.lang === v ? 'on' : ''} onClick={() => setSettings({ lang: v })}>
              {l}
            </button>
          ))}
        </div>
        <label className="switch">
          <input type="checkbox" checked={settings.pron} onChange={(e) => setSettings({ pron: e.target.checked })} />
          <span>Show pronunciation in Malayalam script · മലയാളം ലിപിയിൽ ഉച്ചാരണം കാണിക്കുക</span>
        </label>
        <p className="small muted">The Malayalam pronunciation is an approximation — always listen to the audio too.</p>
      </div>

      <div className="card">
        <h3>Audio · ശബ്ദം</h3>
        {!ttsSupported && <p className="bad-text small">Your browser doesn’t support speech. Try Chrome or Safari.</p>}
        <label className="field">
          <span>Speed: {settings.rate.toFixed(2)}×</span>
          <input type="range" min="0.5" max="1.2" step="0.05" value={settings.rate} onChange={(e) => setSettings({ rate: Number(e.target.value) })} />
        </label>
        {voices.length > 1 && (
          <label className="field">
            <span>German voice</span>
            <select value={settings.voice} onChange={(e) => setSettings({ voice: e.target.value })}>
              <option value="">Automatic</option>
              {voices.map((v) => (
                <option key={v.name} value={v.name}>{v.name} ({v.lang})</option>
              ))}
            </select>
          </label>
        )}
        {ttsSupported && voices.length === 0 && (
          <p className="small muted">No German voice found on this device. On Android/iPhone you can add one in the system “Text-to-speech” settings.</p>
        )}
        <button className="btn" onClick={() => say('Hallo! Ich lerne jeden Tag Deutsch.')}>🔊 Test voice</button>
      </div>

      <div className="card">
        <h3>Daily goal · ദിവസ ലക്ഷ്യം</h3>
        <div className="seg">
          {[5, 10, 20, 30].map((g) => (
            <button key={g} className={settings.goal === g ? 'on' : ''} onClick={() => setSettings({ goal: g })}>
              {g}
            </button>
          ))}
        </div>
        <p className="small muted">Each card reviewed, quiz answer, phrase learned or sentence spoken counts as 1.</p>
      </div>

      <ShareCard />
      <InstallCard />

      <div className="card">
        <h3>Your data</h3>
        <p className="small muted">Progress is saved only on this device. Nothing is uploaded.</p>
        <button
          className="btn danger"
          onClick={() => {
            if (window.confirm('Reset all progress? This cannot be undone.')) resetProgress();
          }}
        >
          Reset progress
        </button>
      </div>

      <p className="center small muted">Viel Erfolg! 🍀 · വിജയാശംസകൾ!</p>
    </>
  );
}
