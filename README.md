<div align="center">

<img src="assets/banner.png" alt="Pawlog" width="820" />

<br />

**Offline-first mobile pet health, prevention schedule, weight, and vet visit log. Zero account, installable PWA.**

[![TypeScript](https://img.shields.io/badge/TypeScript-React_19-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![CI](https://img.shields.io/github/actions/workflow/status/MaeSantos/pawlog/ci.yml?branch=main&style=flat-square&label=CI)](https://github.com/MaeSantos/pawlog/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-1E293B?style=flat-square)](LICENSE)
[![Offline PWA](https://img.shields.io/badge/Mode-Offline_Mobile_PWA-2D6A4F?style=flat-square)](#mobile-and-offline-design)

[Features](#features) · [Mobile and Offline Design](#mobile-and-offline-design) · [Local Development](#local-development) · [Project Layout](#project-layout)

</div>

> [!NOTE]
> All pet profiles, care schedules, weigh-ins, and vet notes are stored locally on your device (`localStorage`) with JSON export/import for backups. Open the hosted site on Android or iOS and add it to your home screen to run it offline like a native app.

<p align="center">
  <img src="assets/app_preview.png" alt="Pawlog care schedule and prevention dashboard" width="900" />
</p>

---

## Features

Starter sample pets (`Mochi` and `Biscuit`) load on first launch so every view can be tested right away, and can be edited, replaced, or restored from the Profile tab.

| Tab | What it tracks |
| :--- | :--- |
| **Care** | Recurring and one-time schedules for flea & tick treatments, deworming, vaccines, medications, and grooming. Sorted by urgency (`Overdue`, `Due ≤ 7 days`, `Upcoming`) with quick-add templates and one-tap **Mark done** (auto-advances the next due date + instant **Undo**). |
| **Weight** | Pure SVG weight progression chart with optional healthy target range band, latest weight and delta vs. previous weigh-in, unit selection (`kg` or `lb`), and chronological log. |
| **Notes** | Searchable timeline of vet visits, symptoms, prescriptions, diet changes, and general observations with category filters. |
| **Profile & Vet Sheet** | Multi-pet switcher, local Canvas-compressed pet photo avatars, age auto-calculation, microchip ID, allergies, one-tap `tel:` vet call button, copyable plain-text vet summary, print-ready vet sheet (`@media print`), and full JSON backup export/import. |

---

## Mobile and Offline Design

- **Adaptive navigation:** Renders a fixed 4-tab bottom bar (`Care`, `Weight`, `Notes`, `Profile`) with safe-area padding (`env(safe-area-inset-bottom)`) and bottom-sheet modals on phones and portrait tablets (`<= 900px`), switching to a scrollable side rail on landscape tablets and desktops.
- **Zero-account storage:** Data persists directly on the device with strict schema validation ([`validateAndParseBackup`](src/lib/careLogic.ts)) when importing JSON backups.
- **Offline service worker:** `public/sw.js` caches the app shell for offline access, and `vite.config.ts` uses relative asset paths (`base: './'`) for static GitHub Pages deployment.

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

GitHub Pages deployment is configured in [.github/workflows/pages.yml](.github/workflows/pages.yml).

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
│   │   ├── careLogic.ts       # Scheduling, urgency badges, weight stats, vet summary, backup validation
│   │   ├── storage.ts         # Local persistence, relative-date starter pets, avatar compression
│   │   └── types.ts
│   ├── styles/
│   │   ├── tokens.css         # Light & dark botanical color variables
│   │   └── app.css            # Mobile-first Vanilla CSS + print stylesheet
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
