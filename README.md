<div align="center">

<img src="assets/banner.png" alt="Pawlog" width="820" />

<br />

**Offline mobile pet health, vaccine, flea/deworming, weight, and vet visit log. Zero account, installable PWA.**

[![TypeScript](https://img.shields.io/badge/TypeScript-React_19-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![CI](https://img.shields.io/github/actions/workflow/status/MaeSantos/pawlog/ci.yml?branch=main&style=flat-square&label=CI)](https://github.com/MaeSantos/pawlog/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-1E293B?style=flat-square)](LICENSE)
[![Offline PWA](https://img.shields.io/badge/Mode-Offline_Mobile_PWA-007AFF?style=flat-square)](#offline-and-mobile-design)

[Features](#features) · [Offline and Mobile Design](#offline-and-mobile-design) · [Local Development](#local-development) · [Project Layout](#project-layout)

</div>

> [!NOTE]
> All pet profiles, care reminders, weigh-ins, and vet notes stay locally on your device (`localStorage`) with JSON export/import for backups. Open it on Android or iOS and add it to your home screen to run offline.

<p align="center">
  <img src="assets/app_preview.png" alt="Pawlog mobile care reminders screen" width="340" />
</p>

---

## Features

Starter sample pets (`Mochi` and `Biscuit`) load on first launch so every tab can be tried immediately, and can be edited, deleted, or reset from the Profile tab.

| Tab | What it tracks |
| :--- | :--- |
| **Care** | Grouped `Overdue` and `Scheduled` checklist for flea & tick treatments, deworming, vaccines, medications, and grooming. Tap the circle to mark done (auto-advances recurring due dates + instant `Undo`), tap a row to expand notes/last-done date, or tap `+ Add` for common presets. |
| **Weight** | Minimal SVG line chart with optional healthy target weight band, latest weight and delta since last entry, `kg`/`lb` units, and chronological history. |
| **Notes** | Searchable vet visit, symptom, medication, and diet log with category tabs and expandable details. |
| **Profile** | Multi-pet switcher, local Canvas-compressed photo avatar, age calculation, microchip ID, allergies, tappable `tel:` vet link, plain-text vet summary copy, print-ready PDF view, and validated JSON backup export/import. |

---

## Offline and Mobile Design

- **Native mobile layout:** Grouped white inset lists, native system typography, frosted top pet switcher, fixed 4-tab bottom bar (`Care`, `Weight`, `Notes`, `Profile`), and bottom-sheet forms with safe-area padding (`env(safe-area-inset-bottom)`).
- **Local storage & portable backups:** Data persists directly on the device with schema validation ([`validateAndParseBackup`](src/lib/careLogic.ts)) on JSON import.
- **Offline service worker:** `public/sw.js` caches the app shell for offline use, and `vite.config.ts` uses relative paths (`base: './'`) for static hosting.

---

## Local Development

Requires Node.js 20+.

```bash
git clone https://github.com/MaeSantos/pawlog.git
cd pawlog
npm install
npm run dev
```

### Verification Commands

```bash
npm run typecheck   # TypeScript strict check
npm test            # Vitest suite for date math, recurring schedules, weight stats, and backup validation
npm run lint        # oxlint static checks
npm run build       # Production static bundle in dist/
```

---

## Project Layout

```text
pawlog/
├── .github/workflows/
│   ├── ci.yml                 # Typecheck, tests, lint, and production build
│   └── pages.yml              # Static GitHub Pages build and deploy
├── assets/
│   ├── banner.png
│   └── app_preview.png
├── public/
│   ├── favicon.svg
│   ├── manifest.webmanifest   # Installable mobile PWA metadata
│   └── sw.js                  # Cache-first offline service worker
├── src/
│   ├── components/
│   │   ├── AddPetModal.tsx
│   │   ├── CareView.tsx
│   │   ├── NotesView.tsx
│   │   ├── ProfileView.tsx
│   │   └── WeightView.tsx
│   ├── lib/
│   │   ├── careLogic.ts       # Scheduling, urgency status, weight stats, vet summary, backup validation
│   │   ├── storage.ts         # Local persistence, relative-date starter pets, avatar compression
│   │   └── types.ts
│   ├── styles/
│   │   ├── tokens.css         # Light & OLED dark system palette
│   │   └── app.css            # Mobile-first native minimal Vanilla CSS + print styles
│   ├── App.tsx
│   └── main.tsx
├── tests/
│   └── careLogic.test.ts      # 8 Vitest unit tests
├── index.html
├── package.json
├── vite.config.ts
└── LICENSE
```

---

## License

MIT — see [LICENSE](LICENSE).
