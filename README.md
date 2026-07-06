# 🌊 Plastic Pollution — Small Choices. Big Impact.

An interactive, single-page school project about plastic pollution. Built with plain **HTML, CSS and JavaScript** — no frameworks, no backend, no build step.

## Files

| File | Purpose |
|---|---|
| `index.html` | All page content and structure |
| `styles.css` | All styling, layout, animations and dark mode |
| `script.js` | All interactivity: games, quiz, dark mode, sound, confetti, badges |
| `manifest.json` | PWA config so the site can be "installed" on a phone |
| `sw.js` | Service worker — caches the site so it works offline after first visit |

## Features

- Hero welcome screen + splash screen for QR code visitors
- 5 navigation cards: Learn, Games, Quiz, Take Action, Amazing Facts
- Learn section with SVG icon diagrams and animated statistic counters
- **4 games**: Plastic Sorting (drag/tap), Ocean Cleanup (60s reflex game with local-storage high score), True or False (15 questions), Memory Match (6 pairs, tracks moves & time)
- **20-question quiz** with shuffled order, instant explanations, score & percentage
- Amazing Facts animated cards
- Take Action tips with icons
- Dark mode toggle, mutable sound effects (Web Audio API — no audio files needed), scroll progress bar, confetti celebrations, badges for completing each activity, mobile hamburger navigation, smooth scrolling
- Fully responsive from small phones up to desktop
- Works offline after the first load (installable PWA)

## How to view it locally

Just open `index.html` in any modern browser — everything works instantly, no server or install required.

> Note: the service worker (offline support) only activates when the site is served over `http(s)://` (e.g. via GitHub Pages, Netlify, or a local server) — browsers block service workers on plain `file://` pages. The site still works perfectly opened directly as a file; you just won't get offline caching until it's hosted.

## Deploying (free, no paid services)

### Option A — GitHub Pages
1. Create a new GitHub repository and upload all the files in this folder (keep them in the root, not a subfolder).
2. Go to **Settings → Pages**.
3. Under "Branch", choose `main` and `/ (root)`, then save.
4. GitHub gives you a live URL like `https://yourusername.github.io/your-repo/`.
5. Generate a QR code for that URL (e.g. using any free QR code generator) and print it for your exhibition stand.

### Option B — Netlify
1. Go to [netlify.com](https://www.netlify.com) and sign up for a free account.
2. Drag and drop this whole folder onto the "Deploy" area of the Netlify dashboard.
3. Netlify gives you a live URL instantly.
4. Generate a QR code pointing to that URL.

Both options are completely free and require no backend or database.

## Customising

- **Colours**: edit the CSS variables at the top of `styles.css` (`:root { ... }`).
- **Quiz/game questions**: edit the arrays near the top of each game's section in `script.js` (clearly commented, e.g. `quizBank`, `tfQuestions`, `sortingItems`).
- **Text content**: edit directly in `index.html`.

Good luck with your exhibition! 🐢
