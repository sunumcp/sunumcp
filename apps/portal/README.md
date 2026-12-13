# Portail SunuMCP

UI publique du registre ([Next.js 15](https://nextjs.org) + Tailwind).

## Lancer

Prérequis : API sur `http://localhost:8000` (voir le README racine).

```bash
# apps/portal/.env.local
# NEXT_PUBLIC_API_URL=http://localhost:8000

npm install
npm run dev
```

Ouvre [http://localhost:3000](http://localhost:3000).

Un seul `npm run dev` à la fois. Ne pas lancer `npm run build` pendant qu’il tourne.

Si **Internal Server Error** / chunks Turbopack manquants :

```bash
npm run dev:clean
```

## Routes

| Chemin | Page |
|--------|------|
| `/` | Accueil |
| `/catalogue` | Catalogue |
| `/servers/[id]` | Fiche serveur |
| `/publier` | Publication |
| `/demandes` | Demandes communautaires |
| `/docs` | Documentation |

`NEXT_PUBLIC_API_URL` pointe vers l’API métier (`apps/api`).
