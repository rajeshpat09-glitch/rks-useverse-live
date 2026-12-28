# RKS UseVerse (v4.5)

![RKS UseVerse Hero Banner](assets/hero-astronaut.jpg)

[![Live on Cloud Run](https://img.shields.io/badge/Cloud%20Run-Live-6d28d9?style=flat-square&logo=googlecloud)](https://rks-useverse.cloud.run)
[![Live on GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-Live-0ea5e9?style=flat-square&logo=github)](https://rajeshpat09-glitch.github.io/rks-useverse-live/)
[![Release v4.5](https://img.shields.io/badge/version-v4.5-10b981?style=flat-square)](https://github.com/rajeshpat09-glitch/rks-useverse-live/releases)
[![License: MIT](https://img.shields.io/badge/License-MIT-f59e0b?style=flat-square)](LICENSE)

A cosmic, responsive hub featuring **15 interactive experiences & apps**, a **9-tab Pro Tools Multi-Suite**, **Command Palette (`Ctrl+K` / `Cmd+K`)**, **Nova Notes** with folders & interactive task checklists, **Google Sign-In + Firestore Enterprise** cloud sync, JSON backup/restore, and offline-first **PWA** support — built with zero npm runtime dependencies.

## Live Deployments
- **Google Cloud (Custom URL):** https://rks-useverse.cloud.run
- **Google Cloud (Direct URL):** https://rks-useverse-808185018994.asia-south1.run.app
- **GitHub Pages:** https://rajeshpat09-glitch.github.io/rks-useverse-live/
- **Source Code:** https://github.com/rajeshpat09-glitch/rks-useverse-live
- **Companion Android App:** [RKS: Family Budget Book](https://rajeshpat09-glitch.github.io/rks-family-budget/)

Both hosts share the same Firebase project (`fiery-rope-14flp`, Firestore Enterprise DB `rks-useverse-db`), so favorites, notes, bookmarks, custom apps, and high scores sync automatically when you sign in with Google.

## Deep Links
Share any tool or game directly:
- `?app=pro-tools-suite&tool=dev` — Dev Encode / Decode / SHA-256 / Unix↔ISO
- `?app=pro-tools-suite&tool=qr` — Offline Pure-JS QR SVG Generator
- `?app=pro-tools-suite&tool=glass` — CSS Glassmorphism & Shadow Generator
- `?app=family-budget` — RKS: Family Budget Book (100% offline Android app)
- `?app=star-typer` — Star Typer WPM & Accuracy Typing Game
- `?app=cosmic-memory` — Cosmic Memory Pair-Match Game
- `?app=orbit-runner` — Orbit Runner Canvas Arcade Game

## What's Inside (15 Experiences)
| Category | Item | Highlights |
| --- | --- | --- |
| Apps | **RKS Family Budget** *(NEW)* | Showcase & direct APK download for our 100% offline Android finance app |
| Apps | **RKS UseVerse App** | App installer simulator & quick jump hub |
| Apps | **Nova Notes** | Markdown Edit/Preview, `.md` export, `Ideas`/`Tasks`/`Code` folders, **interactive task checklist & progress bar** |
| Apps | **VaultGuard Mini** | Local Base64-obfuscated demo locker |
| Apps | **SkySync Drive** | Drag-and-drop local file preview hub |
| Games | **Galaxy Games** | Star Catcher arcade game (Easy/Normal/Pro, combo, SFX toggle) |
| Games | **Orbit Runner** | Canvas asteroid dodger (Easy/Normal/Pro, keyboard + touch, SFX toggle) |
| Games | **Cosmic Memory** | Card-pair matcher (Easy 12 / Normal 16 / Pro 20 tiles, timer, SFX) |
| Games | **Star Typer** | Speed-typing arcade game with live WPM, Accuracy %, Combo, and SFX |
| Tools | **Pro Tools Suite** | **9 tabs:** PW, JSON, Units, Contrast, Offline QR, Pomodoro Focus, Safe Calculator, Dev Encode/Hash, CSS Glass Generator |
| Tools | **CodeSpark Editor** | Live HTML/CSS/JS pad with sandboxed iframe preview |
| Tools | **Chroma Studio** | Gradient picker, angle slider, Randomize, Copy CSS |
| Tools | **QuickBench Pro** | Reaction latency tester (ms, rolling 5-run average, best score) |
| Web Apps | **Web Explorer** | Cosmic Bookmarks manager |
| Web Apps | **Pulse Synth Radio** | Web Audio ambient synth (3 moods, volume, visualizer) |

## Keyboard Shortcuts
- `Ctrl+K` / `Cmd+K` — Open **Command Palette** (quick launch any app, tool tab, Dashboard, theme, or backup)
- `/` — Focus the search bar
- `Esc` — Close the active modal / palette

## Run Locally
```bash
npm start
```
Then open `http://localhost:8080` *(use `localhost`, not `127.0.0.1`, for Google Sign-In)*.

## Project Structure
- `index.html`, `styles.css`, `app.js` — Main app shell, Cosmic Dark / Galactic Light themes, Command Palette, Backup/Restore, Deep Links, Firebase sync
- `sandboxes.js`, `qr.js` — All 14 interactive mini-apps/games + pure-JS offline QR generator
- `firebase-client.js`, `firebase-applet-config.json`, `firebase-blueprint.json`, `firestore.rules` — Firebase Auth, Firestore Enterprise client, and audited security rules
- `server.js`, `package.json` — Zero-dependency Node.js server for Cloud Run with strict static allowlist
- `manifest.json`, `sw.js`, `assets/` — Offline-first PWA app shell and supersampled icons
- `robots.txt`, `sitemap.xml`, `.nojekyll`, `LICENSE` — SEO crawler files, GitHub Pages config, and MIT License

## License
Released under the [MIT License](LICENSE).
