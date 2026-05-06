# START HERE - Reprise dev TaskFlow

Ce document sert de point d'entree unique pour reprendre le developpement rapidement.

## 1) Lecture recommande (10 minutes)

1. `README.md` (setup et commandes)
2. `ROADMAP.md` (priorites v0.2)
3. `docs/projects.md` (cible produit + checkpoint)
4. `docs/backlog.md` (user stories backlog/sprints)

## 2) Etat actuel (resume)

- Base fonctionnelle en place: auth, organisations, projets, tickets, backlog, sprints, board.
- Rapports disponibles: burndown, velocity, CFD (API + UI).
- Invitation/acceptation securisee operationnelle (token + expiration).
- Stores principaux testes: `ProjectStore`, `SprintStore`, `TicketStore`.

## 3) Source de verite technique

- API runtime: `http://localhost:8000/docs`
- Routeurs backend: `backend/app/api/v1/`
- Pages frontend: `frontend/src/app/features/app/pages/`
- Stores frontend: `frontend/src/app/core/`

## 4) Priorites immediates (ordre conseille)

1. Backlog - dropdown sprint fiable
   - afficher correctement la valeur selectionnee (`ticket.sprint_id`)
   - proposer "retirer du sprint" pour retour backlog

2. UX backlog
   - animation de sortie quand un ticket quitte le backlog

3. Workflow sprint
   - enrichir la cloture sprint (recap + choix tickets non termines)

4. Qualite
   - tests composants (`SprintBoardComponent`, `TicketDetailComponent`)
   - E2E minimal du flux critique

5. Securite auth (post-v0.2)
   - evaluer migration stockage token vers httpOnly cookie

## 5) Commandes utiles

```bash
# Setup global (Docker)
make setup

# Backend local (venv)
make venv
source backend/.venv/bin/activate
make venv-install
make run-back

# Tests
make back-test
make front-test
```

## 6) Definition of Done (DoD) suggeree

Une tache est consideree terminee si:

- fonctionnalite livree et testee manuellement,
- tests existants mis a jour / nouveaux tests ajoutes si necessaire,
- documentation impactee mise a jour (`README.md`, `ROADMAP.md`, `docs/*.md`),
- aucun endpoint/route "suppose" sans verification dans `/docs`.
