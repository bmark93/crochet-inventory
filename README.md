# Horgoltkák

Inventory and quote calculator for a handmade crochet business — yarn stock, projects, samples, calendar and price quotes in one place.

## Features

- **Projects** — track orders with status, deadline, payments, invoices and calendar export (.ics)
- **Yarn stock** — inventory of yarn on hand by brand, color, material and thickness
- **Samples** — gallery of finished sample pieces
- **Calendar** — monthly view of project deadlines
- **Price calculator** — quotes built from cost line items (yarn, pattern, labor, packaging, etc.), which can be linked to a project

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
