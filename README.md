# Deutsch Daily 🇩🇪

Learn practical, everyday German — with **English and Malayalam** translations.

Topics: survival basics, at work, train & station, shopping, doctor, government office (Amt), home & neighbours, small talk & café, phone calls, help & directions.

## Features

- 🔊 Native German audio for every phrase (normal + slow), using the browser's speech engine
- 🗣️ Pronunciation written in Malayalam script
- 💬 Real conversations with a **role-play mode** (your lines are hidden — you say them)
- 🎤 Speaking check: say a phrase and the app checks your pronunciation (Chrome / Android / Edge)
- 🃏 Flashcards with spaced repetition, ❓ quizzes (reading + listening)
- 🔥 Daily streak, daily goal and phrase of the day
- Colour-coded articles: **der** (blue) · **die** (red) · **das** (green)
- Works offline and can be installed on your phone's home screen
- Progress is stored only on your device (localStorage)

## Run locally

```bash
npm install
npm run dev
```

## Deploy on Vercel

1. Go to <https://vercel.com/new> and import this GitHub repository.
2. Vercel detects **Vite** automatically (build command `npm run build`, output `dist`).
3. Click **Deploy**. Every push to `main` redeploys automatically.

## Add more lessons

All content lives in `src/data.js`. Each phrase is:

```js
['German', 'English', 'Malayalam meaning', 'Malayalam-script pronunciation', { en: 'optional tip', ml: '...' }]
```
