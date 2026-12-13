# SunuMCP — fonctionnalités V1 (figées)

*Base produit pour le design UI et le développement. Hors V1 = non dessiné, non codé.*

## Utilisateurs

| Rôle | Qui | Ce qu’il fait en V1 |
|------|-----|---------------------|
| **Visiteur** | Sans compte | Cherche, lit fiches, copie config d’install, lit docs |
| **Éditeur** | Compte GitHub | Publie un serveur, suit le scan, ouvre une sandbox |
| **Modérateur** | Équipe SunuMCP | Passe `scanné` → `vérifié`, retire un serveur signalé |
| **Intégrateur** | Dev / produit | Consomme API + refs HTTP avec rate limit |

Pas de comptes « entreprise », pas de billing, pas d’agents.

---

## Écrans & fonctionnalités

### 1. Accueil `/`

| ID | Fonctionnalité | Priorité |
|----|----------------|----------|
| F01 | Hero + promesse (registre africain, scanné, installable) | P0 |
| F02 | Barre de recherche → catalogue | P0 |
| F03 | Tags populaires (raccourcis catégories / sujets) | P0 |
| F04 | Bloc « À la une » (serveurs mis en avant) | P0 |
| F05 | Bloc « Serveurs demandés » (aperçu + lien) | P1 |
| F06 | ~~Switch langue FR / EN / WO~~ | — | **Hors V1.** L’UI est en français. La langue de l’utilisateur est à charge du LLM / client MCP, pas du registre. |

### 2. Catalogue `/catalogue`

| ID | Fonctionnalité | Priorité |
|----|----------------|----------|
| F10 | Liste paginée de serveurs (nom, résumé, pays, catégorie, badges) | P0 |
| F11 | Recherche texte (nom, description, outils) | P0 |
| F12 | Filtres : catégorie, pays, `vérifié` uniquement | P0 |
| F13 | Tri : pertinence / récents / vérifiés d’abord | P1 |
| F14 | État vide + message si API down | P0 |

### 3. Fiche serveur `/servers/[id]`

| ID | Fonctionnalité | Priorité |
|----|----------------|----------|
| F20 | Identité : nom, description, éditeur, licence, repo, pays | P0 |
| F21 | Badges version : `scanné` / `vérifié` / `warning` / `refusé` | P0 |
| F22 | Résumé de scan (lisible, non technique excessif) | P0 |
| F23 | Liste des outils (nom, description, lecture seule ou non) | P0 |
| F24 | Descriptions d’outils visibles en entier (anti tool-poisoning) | P0 |
| F25 | Install un clic : onglets Claude / Cursor / VS Code / ChatGPT | P0 |
| F26 | Copier le JSON / la commande d’install | P0 |
| F27 | Bouton « Essayer dans le bac à sable » | P0 |
| F28 | Lien URL distante si serveur de référence hébergé | P1 |
| F29 | Signaler un serveur (formulaire simple) | P1 |

### 4. Bac à sable (depuis la fiche)

| ID | Fonctionnalité | Priorité |
|----|----------------|----------|
| F30 | Session sandbox (file Redis → machine B) | P0 |
| F31 | Afficher `tools/list` réel du serveur | P0 |
| F32 | Appeler un outil **lecture seule** avec formulaire JSON simple | P0 |
| F33 | Afficher résultat / erreur / timeout | P0 |
| F34 | Indicateur quotas / durée max de session | P1 |
| F35 | Bloquer les outils non read-only en V1 | P0 |

### 5. Publier `/publier`

| ID | Fonctionnalité | Priorité |
|----|----------------|----------|
| F40 | Connexion GitHub OAuth | P0 |
| F41 | Formulaire : repo URL, commit/tag, nom, catégorie, pays | P0 |
| F42 | Soumission → statut `pending` + id | P0 |
| F43 | Page / bandeau suivi : pending → scanning → published / refused | P0 |
| F44 | Afficher raisons de refus (scan) | P0 |
| F45 | Doc courte « comment préparer son serveur » (lien docs) | P1 |
| F46 | Alternative CLI : `sunumcp publish` (même pipeline) | P1 |

### 6. Demandes `/demandes`

| ID | Fonctionnalité | Priorité |
|----|----------------|----------|
| F50 | Liste des serveurs / besoins demandés par la communauté | P0 |
| F51 | Créer une demande (titre + description) — visiteur ou éditeur | P1 |
| F52 | Statut open / in-progress / done | P1 |

### 7. Documentation `/docs`

| ID | Fonctionnalité | Priorité |
|----|----------------|----------|
| F60 | Qu’est-ce que MCP (court) | P0 |
| F61 | Installer un serveur (clients supportés) | P0 |
| F62 | Publier / critères de scan | P0 |
| F63 | Badges expliqués (`scanné` ≠ `vérifié`) | P0 |
| F64 | API publique (endpoints lecture) | P1 |

### 8. Compte & modération (minimal)

| ID | Fonctionnalité | Priorité |
|----|----------------|----------|
| F70 | Session éditeur via GitHub (avatar / logout) | P0 |
| F71 | Espace modérateur : liste pending, action vérifier / retirer | P1 |
| F72 | Journal simple des retraits (qui, quand, pourquoi) | P2 |

### 9. Plateforme (invisible UI, obligatoire V1)

| ID | Fonctionnalité | Priorité |
|----|----------------|----------|
| F80 | Isolation machine A / B | P0 |
| F81 | Pipeline scan (secrets + SAST + image/deps) sur SHA piné | P0 |
| F82 | Rate limit API catalogue + refs HTTP | P0 |
| F83 | Serveurs de référence seed (min. 2 : jours fériés, prière) | P0 |
| F84 | Seed catalogue + index outils en DB | P0 |
| F85 | Healthcheck API | P0 |

---

## Hors V1 (ne pas designer)

- Gateway MCP / OAuth IdP / coffre de jetons SaaS  
- Compagnon agent / chat wolof  
- Paiements / marketplace payante  
- Catalogue privé entreprise  
- Votes complexes, reviews longues type App Store  
- MCPB builder, sync temps réel registre officiel (V1.1)  
- Multi-région, app mobile  
- i18n du portail / filtre « langue du serveur » (le LLM parle au MCP ; le registre indexe des outils, pas des locales)  

---

## Parcours utilisateurs (les 4 flux à dessiner)

1. **Découvrir → installer** : Accueil → Catalogue → Fiche → Copier config → client MCP  
2. **Essayer sans installer** : Fiche → Sandbox → `tools/list` → appel read-only  
3. **Publier** : Publier → GitHub → formulaire → suivi scan → fiche live  
4. **Demander** : Demandes → voir / créer un besoin  

---

## Critère « V1 shippable »

Tous les **P0** sont en prod (même imperfects). Les **P1** peuvent suivre dans la même release si le design est déjà prêt. Les **P2** restent backlog post-lancement.
