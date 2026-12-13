# SunuMCP — périmètre de sécurité & roadmap

*Aligné sur l’écosystème MCP 2026 (registre / marketplace / managé / gateway) et sur OWASP MCP. Objectif V1 : confiance sans complexité.*

## Où se place SunuMCP

| Couche | Rôle | SunuMCP V1 |
|--------|------|------------|
| Annuaire / sous-registre | Trouver + juger | **Oui** — cœur produit |
| Registre officiel | Métadonnées canoniques | **Consomme / sync** — n’héberge pas le code mondial |
| Plateforme managée (OAuth end-user) | Tourne + OAuth Gmail/Slack… | **Non** — V2+ |
| Gateway entreprise | Auth IdP, quotas outils, logs | **Non** — V3 ; V1 = rate limit simple sur nos URL |

Le registre officiel **ne scanne pas** le code (délègue à npm/PyPI/Docker + agrégateurs). C’est exactement le trou que SunuMCP remplit : **scan + sandbox + badge**.

---

## Surface d’attaque (ce qu’il faut protéger)

1. **Code tiers soumis** → malware, rug pull, tool poisoning  
2. **Bac à sable** → exfiltration, crypto-mining, SSRF  
3. **Serveurs de référence hébergés** → abus / DoS / scraping  
4. **API / portail** → spam publications, votes, brute force  
5. **Chaîne A↔B** → fuite DB vers machine d’exécution  

Paiements, OAuth multi-tenant SaaS, EMA/IdP entreprise : **hors V1**.

---

## Périmètre V1 (simple, suffisant)

### A. Découverte & confiance (différenciateur)

| Contrôle | Minimum V1 |
|----------|------------|
| Namespace | Lié au compte GitHub (`io.github.*` ou espace SunuMCP) |
| Version pinée | Un scan = un `commit` SHA ; pas de badge qui « suit » le main |
| Scan auto | gitleaks + Semgrep + Trivy/Syft (+ SBOM) |
| Probe MCP | Conteneur jetable : `tools/list` + appels lecture seule |
| Descriptions | Afficher le texte entier + heuristique / classifieur simple |
| Badges | `scanné` (auto) ≠ `vérifié` (relecture humaine) |
| Retrait | Bouton signaler + procédure de retrait rapide |

### B. Isolation (non négociable)

| Contrôle | Minimum V1 |
|----------|------------|
| Machine A | Portail, API, Postgres, Redis, refs — **jamais** de code éditeur |
| Machine B | Workers scan/sandbox uniquement ; **zéro** accès Postgres |
| Conteneurs | Non-root, FS lecture seule, CPU/RAM/durée limités, gVisor si possible |
| Réseau B | Deny-by-default ; allowlist déclarée et visible sur la fiche |
| Secrets éditeurs | **Aucun** stocké en V1 |

### C. Serveurs de référence (lecture seule)

| Contrôle | Minimum V1 |
|----------|------------|
| Contenu | Données publiques uniquement |
| Auth | Pas d’OAuth end-user ; option clé SunuMCP pour quota |
| Rate limit | Par IP (anonyme) + par clé (intégrateur) ; Redis |
| Headers 2026 | Si HTTP distant : respecter `Mcp-Method` / `Mcp-Name` pour quotas par outil plus tard |
| Logs | Métadonnées d’appel (outil, statut, durée) — pas de PII dans le body |

### D. Portail / API métier

| Contrôle | Minimum V1 |
|----------|------------|
| Lecture catalogue | Publique + rate limit IP |
| Publier / sandbox / voter | Compte GitHub |
| CORS | Origines explicites |
| Captcha | Au-delà d’un seuil d’abus |

### Ce qu’on ne fait **pas** en V1

- Gateway Kong / ContextForge / OAuth 2.1 CIMD complet  
- Coffre de jetons type Composio/Arcade  
- Enterprise-Managed Authorization  
- Multi-région, K8s, mTLS entre A et B (VPN/private network suffit)  
- Classifieur LLM coûteux en production (heuristiques d’abord ; LLM optionnel)

---

## Roadmap (suite logique)

```
V1  Confiance & catalogue
    → scan + sandbox + rate limit refs + GitHub publish

V1.1 Durcissement
    → rescan périodique, alertes typosquat, logs audit basiques,
      sync registre officiel (imports « non scannés »)

V2  Exécution gouvernée
    → gateway légère (self-host : Docker MCP Gateway ou ContextForge)
    → OAuth pour connecteurs sensibles (Mobile Money = secrets user, pas hub)
    → quotas par outil (Mcp-Name), plafonds FCFA

V3  Produit agent / souveraineté forte
    → IdP (Keycloak), EMA si besoin entreprise
    → compagnon wolof = client de la gateway
    → hébergement SN, catalogues privés institutions
```

| Phase | Ajoute | Ne touche pas encore |
|-------|--------|----------------------|
| **V1** | Sous-registre + scan + isolation A/B | Gateway, OAuth SaaS |
| **V1.1** | Qualité continue + sync monde | Paiements auteurs |
| **V2** | Proxy gouvernance + auth connecteurs | Agent grand public |
| **V3** | Souveraineté IdP + compagnon | — |

---

## Mapping « quoi choisir » (ta note) → SunuMCP

| Besoin | Choix écosystème | Chez SunuMCP |
|--------|------------------|--------------|
| Trouver + qualité | Glama / PulseMCP | **Nous** (scan + badge + FR/WO + Afrique) |
| Publier | Registre officiel | CLI `sunumcp publish` → scan → push officiel |
| Essayer vite | stdio / Docker | Install 1 clic + sandbox navigateur |
| SaaS OAuth clients | Composio / Arcade | **Plus tard** (fiches connecteur, pas hébergement secrets) |
| Gouvernance entreprise | Kong / ContextForge | **V2** self-host |
| Souveraineté AF Ouest | Self-host + IdP | **V3** (infra SN) ; V1 déjà « catalogue maîtrisé » |

---

## Checklist V1 (à cocher avant ouverture publique)

- [ ] A et B séparés ; B sans DB  
- [ ] Scan bloquant avant `published`  
- [ ] Badge scanné ≠ vérifié  
- [ ] Rate limit refs + API  
- [ ] Allowlist réseau sandbox visible  
- [ ] Signalement + retrait  
- [ ] Pas de secret paiement / pas d’OAuth end-user  
- [ ] Discours clair : *sous-registre de confiance*, pas plateforme managée  

---

## Sources (écosystème)

Registre officiel MCP (trust = namespace, scan délégué) · OWASP MCP Cheat Sheet · Docker MCP Gateway security · ContextForge · note interne « Écosystème MCP 2026 » (13 déc. 2026).
