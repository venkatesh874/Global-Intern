# GlobalIntern

> **GlobalIntern** is an offline-ready web app that helps university students discover, compare, and track 30+ global research fellowships and scholarships using a deterministic 0–100 Smart Match engine and a local deadline checklist.

---

## Architecture Overview

GlobalIntern is a **TypeScript npm-workspaces monorepo** (`client`, `server`, `shared`) designed so the full experience works with **zero database setup**, while seamlessly supporting an optional PostgreSQL-backed API:

- **`@globalintern/shared`** — Single source of truth for the **30-program dataset**, TypeScript domain models, runtime deadline countdown utilities (`getDaysLeft`, `sortProgramsByNearestDeadline`), and the pure deterministic `evaluateEligibility()` scoring engine.
- **`@globalintern/client`** — React 19 + Vite 7 + Tailwind CSS v4 + Zustand + Framer Motion frontend synced with the Stitch Obsidian-Aurora design system across four dedicated routes:
  - **`/` (Directory)** — Hero KPI strip, ambient-glow search bar, animated filter pills, photo-backed program cards with hover previews, and a sticky **Compare (up to 3)** drawer.
  - **`/smart-match` (Smart Match)** — Split-pane profile controls + ranked 0–100 match cards with CGPA, Branch, English, and Research score breakdowns, *"Why you match"*, and *"What's missing"* reasons.
  - **`/shortlist` (Shortlist)** — `localStorage`-persisted shortlist (`useShortlistStore`) sorted by nearest deadline with urgency badges, status selector (`Saved`, `Applying`, `Submitted`, `Result Received`), and interactive checklist progress bars.
  - **`/roadmap` (Roadmap & Globe)** — Interactive `01–06` execution stepper, SOP Do/Don't cards, and a custom HTML5 `<canvas>` 3D orthographic globe with projected country pins and clickable destination cards.
- **`@globalintern/server`** *(optional)* — Express 4 + Prisma ORM 5 + PostgreSQL API (`GET /api/programs`, `POST /api/eligibility`, `prisma/seed.ts` with idempotent `upsert`) that executes the exact same `@globalintern/shared` matching engine. When the API is unavailable or `VITE_API_URL` is unset in production, the client runs in **offline mode** automatically.

---

## Verified Features

- **30 Curated Programs** across Europe, North America, Asia, the UK, and Global remote tracks, with runtime-computed days left.
- **Deterministic 0–100 Smart Match Scorer** (no black-box AI claims):
  - Hard filters on region, study year, accepted branch, and CGPA > 0.5 below cutoff.
  - Weighted scoring: **CGPA (50 pts)**, **Branch fit (20 pts)**, **English proficiency (15 pts)**, **Research experience (15 pts)**.
  - Groups results into **Strong Match**, **Good Match**, and **Stretch**.
- **Side-by-Side Program Comparison** for up to 3 selected programs, highlighting the best comparable values across stipend, CGPA cutoff, and nearest deadline.
- **Persistent Local Shortlist** with status tracking and per-program application checklists saved in `localStorage`.
- **Interactive 3D Canvas Globe** with drag-to-rotate controls, great-circle arcs, cardinal axis readouts, and `prefers-reduced-motion` support.

---

## Local Setup

### Prerequisites
- **Node.js** v18+
- **npm** v9+
- *(Optional)* **PostgreSQL** or Docker if running the Express/Prisma backend.

### 1. Install & Build Shared Package
```bash
npm install
npm --workspace=@globalintern/shared run build
```

### 2. Run Offline-Ready Demo (No Database Required)
```bash
npm --workspace=@globalintern/client run dev
```
Open `http://localhost:5173`. All 30 programs, Smart Match scoring, Compare drawer, Shortlist persistence, and the 3D globe run directly in the browser.

### 3. Full-Stack Setup (Optional PostgreSQL Backend)
```bash
cp client/.env.example client/.env
cp server/.env.example server/.env
docker-compose up -d
```
Push the schema and seed the 30 programs idempotently:
```bash
cd server
npx prisma db push
npm run db:seed
cd ..
```
Build and run all workspaces:
```bash
npm run build
npm run dev
```

### Verification Commands
```bash
npm --workspace=@globalintern/client run lint
npm run build
```

---

## Data & Verification Disclaimer

Application deadlines, stipend amounts, and eligibility rules change every academic cycle. Programs marked *"Verify on official site"* or carrying a `deadlineNote` should always be confirmed directly on the linked official program portal before submitting an application. Applicant timelines in the Stories section are sample profiles for demonstration.
