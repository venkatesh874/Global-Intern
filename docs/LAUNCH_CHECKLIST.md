# GlobalIntern — Launch Checklist

## 1. Deployment Guide

### Option A: Static Frontend Demo (Recommended — Zero Database Needed)
Because `@globalintern/client` bundles `@globalintern/shared` and falls back to the in-browser matching engine automatically when no `VITE_API_URL` is set, you can deploy the full app as a static site:

- **Vercel**
  1. Import the repository and set **Root Directory** to `.` (monorepo root).
  2. **Build Command**: `npm --workspace=@globalintern/shared run build && npm --workspace=@globalintern/client run build`
  3. **Output Directory**: `client/dist`
  4. Leave `VITE_API_URL` unset for pure offline mode (zero failed API console errors).
  5. Add a `vercel.json` rewrite (`/(.*) -> /index.html`) if using deep links on `/smart-match`, `/shortlist`, or `/roadmap`.

- **Netlify**
  1. **Build Command**: `npm --workspace=@globalintern/shared run build && npm --workspace=@globalintern/client run build`
  2. **Publish Directory**: `client/dist`
  3. Add `_redirects` (`/* /index.html 200`) inside `client/public/` for SPA routing.

### Option B: Optional Backend API (Render + PostgreSQL)
1. Provision a PostgreSQL database on Render (or Supabase).
2. Create a **Web Service** pointing to `server/`:
   - **Build Command**: `npm install && npm --workspace=@globalintern/shared run build && npm --workspace=@globalintern/server run build`
   - **Start Command**: `npm --workspace=@globalintern/server run start`
   - **Env Vars**: `DATABASE_URL`, `CORS_ORIGIN` (your Vercel/Netlify URL), `PORT=5000`.
3. Run `npx prisma db push && npm run db:seed` in the server shell.
4. Set `VITE_API_URL=https://<your-render-service>.onrender.com/api` in Vercel/Netlify and redeploy the frontend.

---

## 2. Screenshot & Demo GIF Shot List (4 Views)

Record at `1440×900` (desktop) + one `390×844` mobile check, 60fps MP4/GIF under 20 seconds:

1. **Directory (`/`)** — Hover a program card to show the preview expand, type `"CERN"` or `"ETH"` in the ambient search bar, select 2–3 programs, and open the **Compare** modal.
2. **Smart Match (`/smart-match`)** — Adjust the CGPA slider, toggle English/Research, click **Check Match Score**, and highlight the `#1` match card's breakdown bars + *"Why you match"* / *"What's missing"*.
3. **Shortlist (`/shortlist`)** — Bookmark a program, change status (`Saved → Applying`), tick 2 checklist items to animate the progress bar, and refresh the page to prove `localStorage` persistence.
4. **Roadmap & Globe (`/roadmap`)** — Click step `03` in the horizontal `01–06` track, then drag the 3D canvas globe and click a country card (`Switzerland` or `Japan`) to show the camera fly-to animation.

---

## 3. LinkedIn Launch Post Draft

> Most university students miss top international research fellowships (CERN, DAAD WISE, ETH Zurich, EPFL, Caltech SURF) not because they aren't qualified—but because deadlines, CGPA cutoffs, and funding rules are scattered across dozens of university portals.
>
> So I built **GlobalIntern**: an offline-ready research fellowship matcher & deadline tracker for students.
>
> **20-second walkthrough:** [Attach 20s Demo Video / GIF showing Search -> Smart Match 0–100 Score -> Compare -> Shortlist -> 3D Globe]
>
> **Engineering highlights:**
> - **Shared Monorepo Architecture (`client` + `server` + `shared`)**: A single TypeScript package holds all 30 curated programs, runtime deadline calculations, and the deterministic 0–100 scoring engine—so the Express/Prisma API and the browser fallback run identical logic.
> - **Zero-Database Offline Mode**: Automatically runs in the browser when no backend is reachable, with `localStorage`-persisted shortlists and application checklists.
> - **Transparent Rule-Based Scoring**: Weights CGPA (50), Branch fit (20), English proficiency (15), and Research experience (15) with explicit *"Why you match"* and *"What's missing"* feedback—no black-box AI claims.
> - **Custom 3D Canvas Globe & Responsive Compare Drawer**: Built with React 19, TypeScript, Tailwind CSS v4, Zustand, and Framer Motion (`prefers-reduced-motion` compliant).
>
> Repo: `<YOUR_GITHUB_REPO_URL>`
> Live Demo: `<YOUR_VERCEL_OR_NETLIFY_URL>`
>
> Would love feedback from students applying for the next cycle or engineers reviewing the monorepo setup!
> #TypeScript #React #WebDevelopment #OpenSource #ResearchInternships #SoftwareEngineering
