# Contributing to SunuMCP

**GitHub Flow:** one branch, one PR into `main`.

## Branches

```bash
git checkout main
git pull
git checkout -b feat/my-change
```

| Prefix | Use |
|--------|-----|
| `feat/` | new capability |
| `fix/` | bug |
| `docs/` | documentation |
| `chore/` | tooling, deps, housekeeping |

## Commits

[Conventional Commits](https://www.conventionalcommits.org/) in English: `type(scope): summary`

```
feat(portal): show license on catalogue cards
fix(api): return updated_at on search
docs: add security policy
```

Types: `feat`, `fix`, `docs`, `chore`, `refactor`.  
Scopes: `portal`, `api`, `worker`, `servers`.

One PR = one topic. Merges are **squash**: the PR title becomes the `main` commit — use `feat(api): …`.

## Pull requests

1. Push the branch, open a PR against `main` (template is pre-filled)
2. Explain *why* (not a diff dump)
3. No `.env`, secrets, `node_modules`, or `.next`
4. CI (`portal-lint`, `api-lint`) must be green
5. A maintainer squash-merges

The public **UI stays French**. Repo docs and PR titles stay **English**.

## Local dev

See the [README](README.md) (Postgres, API, portal). One `npm run dev` at a time; `npm run dev:clean` if the portal 500s.

## Conduct

Follow the [Code of Conduct](CODE_OF_CONDUCT.md). No aggressive scraping, no
exploit code in PRs, no personal data in seed. Accessibility barriers: see
[ACCESSIBILITY.md](ACCESSIBILITY.md).
