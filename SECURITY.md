# Politique de sécurité

SunuMCP est un registre public + scan. Les rapports de failles **ne vont pas** dans les issues GitHub (visibles de tous).

## Signaler une vulnérabilité

Utilise le [rapport privé GitHub](https://github.com/sunumcp/sunumcp/security/advisories/new) :

1. **Security** → **Advisories** → **New draft security advisory**  
   ou *Report a vulnerability*
2. Décris l’impact, les versions / commits, et un moyen de reproduire **sans** payload d’attaque prêt à l’emploi
3. On accuse réception sous **7 jours**

Hors GitHub : uniquement si le rapport privé est indisponible.

## Périmètre

**In scope :** portail, API métier, workers scan/sandbox, serveurs de référence hub, fuite de secrets dans le repo.

**Hors scope :** serveurs MCP **communautaires** (chez l’éditeur) — signale-les sur leur fiche / leur repo ; le hub peut retirer un listing.

## Secrets

Ne commite jamais `.env`, clés GitHub, tokens S3. Le `.gitignore` ignore `.env` et `.env.*` (sauf `.env.example`).

Si un secret a été poussé : révoque-le **d’abord**, puis ouvre un rapport privé.
