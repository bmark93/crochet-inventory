# Horgoltkák

Inventory and quote calculator for a handmade crochet business — yarn stock, projects, samples, calendar and price quotes in one place.

## Features

- **Studio Dashboard (`/`)** — KPI overview of open orders, receivables, completed revenue & profit, upcoming deadlines and low-stock yarns
- **Projects (`/projects` & `/projects/archive`)** — separate workspace for open orders (Cards & Kanban views) and a dedicated archive for completed/cancelled projects, with live work timer (per-session delete & quick manual logging), invoice serial numbers, and `.ics` export
- **Yarn stock (`/yarns`)** — visual swatch inventory with instant filters and one-tap skein stock steppers
- **Samples (`/samples`)** — editable gallery of finished sample pieces with full-screen lightbox
- **Calendar (`/calendar`)** — interactive monthly grid + daily/monthly agenda view optimized for mobile and desktop
- **Price calculator (`/calculator`)** — editable & duplicable quotes with hourly labor helper and one-click project creation

## Tech stack

Next.js (App Router) · Prisma + SQLite · Tailwind CSS

## Development

```bash
npm install
npx prisma generate --config prisma7.config.ts
npm run dev
```

Set `DATABASE_URL`, `UPLOAD_DIR` and `ATTACH_DIR` in `.env` / `.env.local`.

## Production (Docker)

```bash
docker compose up -d --build
```

On startup the container automatically creates/updates the SQLite database schema (`prisma db push`) and then starts the app on port `8000`. The `data`, `uploads` and `attachments` folders are mounted as volumes, so content survives rebuilds.
