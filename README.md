# TaskFlow Pro

Outil de gestion de projet — *la puissance de Jira, la simplicité de Trello* (PRD : [docs/prd.md](docs/prd.md)).

👉 **Point d'entrée reprise dev** : [docs/START-HERE.md](docs/START-HERE.md)

## Stack

- **Backend** : Python 3.12, FastAPI, SQLAlchemy 2 (async), PostgreSQL 16, Alembic, JWT
- **Frontend** : Angular 21, Tailwind, Transloco
- **Infra** : Docker Compose (dev), Makefile

## Démarrage rapide

### 1. Environnement virtuel backend (recommandé pour le dev local)

```bash
# Créer le venv
make venv

# Activer (Linux/macOS)
source backend/.venv/bin/activate

# Installer les dépendances
make venv-install
```

### 2. Base de données (Docker)

```bash
cp .env.example .env
docker compose up -d db redis
```

Pour lancer le backend **en local** (avec venv) contre cette DB :

- Dans `.env`, utilisez `DB_HOST=localhost` et une URL du type :
  `DATABASE_URL=postgresql+asyncpg://taskflow:taskflow_secret@localhost:5432/taskflow_db`
- Vérifiez que **CORS** autorise le frontend : `CORS_ORIGINS=http://localhost:4200,http://localhost:8000`
- Puis (DB et Redis doivent être démarrés, migrations appliquées) :

```bash
cd backend && .venv/bin/alembic upgrade head && .venv/bin/uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Avec `--host 0.0.0.0`, l’API répond à la fois sur **http://localhost:8000** et **http://127.0.0.1:8000**.

En cas d’erreur **CORS** ou **500** depuis le frontend : vérifier que la base tourne (`docker compose up -d db`), que les migrations sont à jour (`alembic upgrade head`), et que `.env` est à la racine du projet avec `CORS_ORIGINS` correct.

Ou, avec le Makefile (toujours avec `db` et `redis` déjà démarrés) :

```bash
make run-back
```

### 3. Tout en Docker

```bash
make setup
# Frontend: http://localhost:4200
# Backend:  http://localhost:8000
# API Docs: http://localhost:8000/docs
# Adminer:  http://localhost:8080
# pgAdmin:  http://localhost:5050
```

**Connexion pgAdmin (conteneur Docker)** — Dans « Nouveau serveur » → onglet Connexion : **Nom d'hôte** = `db` (pas `localhost`), Port = `5432`, Base = `taskflow_db`, Identifiant = `taskflow`, Mot de passe = `taskflow_secret`.

## Commandes utiles

| Commande        | Description                    |
|-----------------|--------------------------------|
| `make help`     | Liste des commandes            |
| `make venv`     | Créer le venv Python (backend) |
| `make venv-install` | Installer les deps backend |
| `make run-back` | Lancer le backend en local     |
| `make db-upgrade` | Appliquer les migrations (Docker) |
| `make back-test` | Tests backend (Docker)        |

### Scripts backend (depuis `backend/`)

- **Créer un utilisateur (MANAGER, ADMIN, etc.)** avec le script générique :
  ```bash
  cd backend
  .venv/bin/python -m app.create_user_cli \
    --email manager@example.com \
    --password "ChangeMe123" \
    --first-name "Jane" \
    --last-name "Manager" \
    --org-slug my-org \
    --org-role MANAGER
  ```
  - `--org-role` peut être `MEMBER`, `MANAGER` ou un autre rôle supporté par l’API.
  - Si l’utilisateur existe déjà, le script met simplement à jour son rôle dans l’organisation.

- **Créer un compte manager** (utilisateur + rôle MANAGER dans une organisation, script historique) :
  ```bash
  .venv/bin/python -m app.api.create_manager --email manager@example.com --password "MonMotDePasse" --first-name Jean --last-name Dupont --org-slug mon-org
  ```
  Si l’utilisateur existe déjà, il est simplement ajouté ou passé en MANAGER dans l’org.
- **Promouvoir un utilisateur en admin applicatif** :
  ```bash
  .venv/bin/python -m app.api.admin --email admin@example.com
  ```

## Tests backend

Avec **PostgreSQL** déjà lancé (`docker compose up -d db`) et `.env` configuré (avec `localhost` si vous lancez pytest depuis l’hôte) :

```bash
cd backend && .venv/bin/pytest -v
```

Ou via Docker : `make back-test`

## API

- **Santé** : `GET /health`
- **Auth** : `POST /api/v1/auth/register`, `POST /api/v1/auth/login`, `GET /api/v1/auth/me`
- **Organisations** : `POST/GET /api/v1/organizations`, `GET/PUT/DELETE /api/v1/organizations/{org_slug}`
- **Projets** : `POST/GET /api/v1/projects`, `PATCH /api/v1/projects/{project_id}`
- **Tickets / Backlog** : `POST /api/v1/projects/{project_id}/tickets`, `GET /api/v1/projects/{project_id}/backlog`, `PATCH /api/v1/tickets/{ticket_id}`
- **Sprints / Rapports** : `GET/POST /api/v1/projects/{project_id}/sprints`, `GET /api/v1/sprints/{sprint_id}/burndown`, `GET /api/v1/projects/{project_id}/velocity`, `GET /api/v1/projects/{project_id}/cfd`
- **Invitations** : `GET /api/v1/invitations/{token}`, `POST /api/v1/invitations/{token}/accept`

Documentation interactive : http://localhost:8000/docs
