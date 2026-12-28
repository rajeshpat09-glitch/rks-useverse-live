# RKS UseVerse (v4.1 — Cloud, Power-Tools & PWA Edition)

A cosmic, responsive platform website with **12 interactive mini-apps and games**, **7-tab Pro Tools Multi-Suite**, **Google Sign-In**, **Firestore Enterprise** cloud sync, and offline-first **PWA** support.

## Live Deployment
- **Custom URL:** https://rks-useverse.cloud.run
- **Default Cloud Run URL:** https://rks-useverse-808185018994.asia-south1.run.app

## Included Files
- `index.html` — Semantic page structure, navigation, hero, search dock, dashboard, **Trending This Week**, **Release Changelog**, **Creator Reviews**, **FAQ Accordion**, and modals (**Google Sign-In**, **+ Submit App**, **Join Community**)
- `styles.css` — Cosmic dark theme + Galactic Light theme, responsive desktop/tablet/mobile styles, and mini-app styling
- `app.js` — Live search, category filtering, deferred Google Sign-In on save, real-time Firestore sync, theme toggle, starfield canvas, and modal lifecycle cleanup
- `qr.js` — Pure-JS offline QR code SVG generator (ISO/IEC 18004 Byte mode, EC Level L, zero dependencies)
- `sandboxes.js` — 12 interactive mini-apps and games (**Pro Tools Multi-Suite**: Password, JSON, Units, Contrast, **QR**, **Pomodoro Focus**, **Calculator**; **Nova Notes** with `Ideas`/`Tasks`/`Code` folders; Difficulty + SFX toggles on **Star Catcher** and **Orbit Runner**)
- `firebase-client.js` — Firebase Web SDK v11 ESM client (Google Sign-In + Firestore Enterprise with structured error handling)
- `firebase-applet-config.json` — Firebase Web App config (`projectId: fiery-rope-14flp`, `firestoreDatabaseId: rks-useverse-db`)
- `firebase-blueprint.json` & `firestore.rules` — Firestore schema blueprint and least-privilege security rules
- `server.js` & `package.json` — Lightweight Node.js server for Cloud Run (zero extra npm dependencies)
- `manifest.json` & `sw.js` — Offline-first PWA manifest and service worker
- `assets/hero-astronaut.jpg`, `assets/icon-192.png`, `assets/icon-512.png` — Hero artwork and supersampled PWA icons

## How to Run Locally
```bash
npm start
```
Then open `http://localhost:8080` (use `localhost`, not `127.0.0.1`, for Google Sign-In).

## Keyboard Shortcuts
- `/` — Focus the search bar
- `Esc` — Close the active modal
