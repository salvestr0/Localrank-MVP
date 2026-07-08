# LokalLens — SEA Local Visibility MVP

LokalLens is an original, demo-ready local SEO rank tracking application for Southeast Asian SMEs and agencies. It turns mock Google Maps ranking data into neighbourhood heatmaps, competitor comparisons, prioritised recommendations and client-ready share links.

This MVP was inspired by the product category and public feature positioning of LocalRank.so. It does **not** copy LocalRank branding, UI, assets, wording or code, and it does **not** scrape Google or call LocalRank services.

## Why it is SEA-focused

- Six target markets: Malaysia, Singapore, Indonesia, Thailand, Vietnam and the Philippines
- Presets for Kuala Lumpur, Petaling Jaya, Johor Bahru, Singapore, Jakarta, Bangkok, Manila and Ho Chi Minh City
- WhatsApp-first contact fields and recommendations
- English, Bahasa Malaysia and 中文 keyword placeholders
- MYR, SGD, IDR, THB, PHP and VND workspace options
- Recommendations for multilingual queries, consistent NAP, local citations, reviews, local photos and service-area coverage
- Simple onboarding and agency-friendly multi-business navigation

### Demo market availability

The location flow is intentionally country-first, then city. Kuala Lumpur, Singapore and Bangkok are marked as live demo markets. Other real SEA cities remain selectable, but the data area is blurred behind a clock-based “opening soon” state so the product never implies unsupported coverage.

The interface uses a guided `Set up → Understand → Improve` journey, plain-language metrics, WhatsApp-oriented actions and a warmer neighbourhood-business visual system. This is designed to feel closer to the daily rhythm of cafés, clinics, salons, tuition centres and repair teams than a traditional enterprise SEO dashboard.

## Stack

- Frontend: React, Vite, React Router and plain CSS
- Backend: Node.js, Express
- Database: SQLite via Node's built-in `node:sqlite`
- Authentication: intentionally simple local demo token

Node.js 22.12 or newer is required (Node 24 recommended).

## Run locally

From the repository root in PowerShell or the VS Code terminal:

```powershell
npm.cmd install
npm.cmd run seed
npm.cmd run dev
```

Open `http://localhost:5173`. The API runs at `http://localhost:4000`.

To test the same production-style setup used on Render:

```powershell
npm.cmd install
npm.cmd run build
npm.cmd start
```

Open `http://localhost:4000`. Express serves the built frontend from `frontend/dist` and keeps API routes under `/api`.

Demo account:

```text
demo@localranksea.com
demo123
```

You can also run each service independently:

```powershell
npm.cmd run dev:backend
npm.cmd run dev:frontend
```

## Render deployment

Create a Node Web Service from the repository root and use:

```text
Root Directory: leave empty
Build Command: npm install && npm run build
Start Command: npm start
```

The root npm workspace install includes both `backend` and `frontend`. The build command creates `frontend/dist`, and the backend serves that folder for the app while keeping `/api/*` routes available.

## Complete MVP flows

- Original responsive landing page and demo authentication
- Seeded portfolio dashboard with summary metrics and recent scans
- Add, edit and delete businesses, including WhatsApp and service-area fields
- Bulk-add and delete multilingual keywords
- Deterministic 3×3, 5×5 and 7×7 mock rank scans
- Visibility score, average rank, strong/weak cells and competitor count
- City and keyword competitor comparison
- Per-business, impact-ranked SEO action checklist with completion state
- Generate public reports from scans at `/report/:id`
- Browser print / Save as PDF for reports

## API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/login` | Sign in |
| POST | `/api/auth/register` | Create local demo user |
| GET | `/api/me` | Current user |
| GET/POST | `/api/businesses` | List/create businesses |
| PUT/DELETE | `/api/businesses/:id` | Update/delete a business |
| GET/POST | `/api/keywords` | List/create keywords |
| DELETE | `/api/keywords/:id` | Delete a keyword |
| POST | `/api/scans/run` | Generate and save a mock scan |
| GET | `/api/scans` | Scan history |
| GET | `/api/scans/:id` | Scan detail |
| GET | `/api/competitors` | Mock local competitors |
| GET/POST | `/api/reports` | List/create reports |
| GET | `/api/reports/:id` | Public report data |
| GET | `/api/recommendations/:businessId` | Business action list |
| POST | `/api/recommendations/:id/toggle` | Complete/reopen an action |

## Mock ranking model

The rank generator hashes business ID, keyword, city and the current date. A seeded pseudo-random function then creates realistic variation around a stronger centre and weaker outer zones. The same inputs on the same day produce the same grid. No Google API, browser scraping or private third-party data is used.

## MVP limitations

- Authentication is for local demonstration and stores plain-text demo credentials; it is not production security.
- Ranking grids, competitors, visibility movement and insights are simulated.
- Reports are public by numeric ID and are suitable only for demo data.
- Currency and language choices are UI-ready placeholders rather than full i18n/billing systems.
- There is no real Google Business Profile connection, scheduled scan worker or email delivery.

## Logical next steps

Add secure password hashing and JWT rotation, organisation roles, real Google-compliant data providers, scheduled jobs, historical charts, custom report branding, billing, proper localisation, report access controls and automated tests.
