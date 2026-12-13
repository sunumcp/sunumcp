# Contribuer à SunuMCP

On travaille en **GitHub Flow** : une branche, une PR vers `main`.

## Branches

```bash
git checkout main
git pull
git checkout -b feat/ma-change
```

| Préfixe | Usage |
|---------|--------|
| `feat/` | nouvelle capacité |
| `fix/` | bug |
| `docs/` | documentation |
| `chore/` | tooling, deps, bricolage |

## Commits

[Conventional Commits](https://www.conventionalcommits.org/) : `type(scope): résumé en anglais`

```
feat(portal): show license on catalogue cards
fix(api): return updated_at on search
docs: add security policy
```

Types utiles : `feat`, `fix`, `docs`, `chore`, `refactor`.  
Scopes : `portal`, `api`, `worker`, `servers`.

Une PR = **un** sujet. Le merge est en **squash** : le titre de la PR devient le commit sur `main` — soigne-le (`feat(api): …`).

## PR

1. Pousse la branche, ouvre une PR vers `main` (le formulaire est pré-rempli)
2. Décris le *pourquoi* (pas un dump de diff)
3. Pas de `.env`, secrets, ni `node_modules` / `.next`
4. La CI (`portal-lint`, `api-lint`) doit être verte
5. Un maintainer squash-merge

## Dev local

Voir le [README](README.md) (Postgres, API, portail). Un seul `npm run dev` à la fois ; `npm run dev:clean` si le portail 500.

## Comportement

Pas de scrape agressif, pas de code d’exploit dans les PRs, pas de données personnelles dans le seed.
