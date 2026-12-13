# SunuMCP portal

Public registry UI ([Next.js 15](https://nextjs.org) + Tailwind). Copy is **French**; this README is English.

## Run

Requires the API at `http://localhost:8000` (see the root README).

```bash
# apps/portal/.env.local
# NEXT_PUBLIC_API_URL=http://localhost:8000

npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

One `npm run dev` at a time. Do not run `npm run build` while it is running.

If you get an **Internal Server Error** / missing Turbopack chunks:

```bash
npm run dev:clean
```

## Routes

| Path | Page |
|------|------|
| `/` | Home |
| `/catalogue` | Catalogue |
| `/servers/[id]` | Server page |
| `/publier` | Publish |
| `/demandes` | Community requests |
| `/docs` | Docs |

`NEXT_PUBLIC_API_URL` points at the product API (`apps/api`).
