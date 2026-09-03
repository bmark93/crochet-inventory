# Horgoltkák

Készítői nyilvántartó és árkalkulátor kézműves horgolás vállalkozásokhoz — fonalkészlet, projektek, minták, naptár és ajánlatok egy helyen.

## Funkciók

- **Projektek** — megrendelések nyomon követése státusszal, határidővel, fizetéssel, számlákkal és naptárba exportálással (.ics)
- **Fonalkészlet** — a raktáron lévő fonalak nyilvántartása márka, szín, anyag és vastagság szerint
- **Minták** — elkészült minták galériája
- **Naptár** — a projekt határidők havi nézetben
- **Árkalkulátor** — költségtételek (fonal, minta, munkaidő, csomagolás stb.) alapján számolt ajánlatok, amik hozzárendelhetők egy projekthez

## Technológia

Next.js (App Router) · Prisma + SQLite · Tailwind CSS

## Fejlesztés

```bash
npm install
npx prisma generate --config prisma7.config.ts
npm run dev
```

A `DATABASE_URL`, `UPLOAD_DIR` és `ATTACH_DIR` környezeti változókat a `.env` / `.env.local` fájlokban kell beállítani.

## Éles futtatás (Docker)

```bash
docker compose up -d --build
```

A konténer indításkor automatikusan létrehozza/frissíti az SQLite adatbázis sémáját (`prisma db push`), majd elindítja az appot a `8000`-es porton. A `data`, `uploads` és `attachments` mappák kötetként vannak csatolva, így a tartalom túléli az újraépítést.
