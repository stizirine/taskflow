.PHONY: help setup start stop restart logs clean test lint db-migrate db-upgrade venv venv-install run-back

# ─── Colors ─────────────────────────────────────
GREEN  := \033[0;32m
YELLOW := \033[0;33m
CYAN   := \033[0;36m
RESET  := \033[0m

help: ## Afficher l'aide
	@echo "$(CYAN)═══════════════════════════════════════════$(RESET)"
	@echo "$(CYAN)      TaskFlow Pro - Commandes             $(RESET)"
	@echo "$(CYAN)═══════════════════════════════════════════$(RESET)"
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | \
		awk 'BEGIN {FS = ":.*?## "}; {printf "  $(GREEN)%-20s$(RESET) %s\n", $$1, $$2}'

# ─── Setup ──────────────────────────────────────
setup: ## Setup initial complet (Docker)
	@echo "$(YELLOW)Setup du projet TaskFlow Pro...$(RESET)"
	cp -n .env.example .env || true
	docker compose build
	docker compose up -d db redis
	sleep 3
	docker compose up -d
	@echo "$(GREEN)Setup terminé!$(RESET)"
	@echo "  Frontend: http://localhost:4200"
	@echo "  Backend:  http://localhost:8000"
	@echo "  API Docs: http://localhost:8000/docs"
	@echo "  Adminer:  http://localhost:8080"
	@echo "  MailHog:  http://localhost:8025"

# ─── Backend local (venv) ───────────────────────
venv: ## Créer l'environnement virtuel Python (backend)
	cd backend && python3 -m venv .venv
	@echo "$(GREEN)Venv créé: backend/.venv$(RESET)"
	@echo "Activer avec: source backend/.venv/bin/activate (ou backend\\.venv\\Scripts\\activate sur Windows)"

venv-install: ## Installer les dépendances backend dans le venv
	cd backend && .venv/bin/pip install --upgrade pip && .venv/bin/pip install -r requirements.txt
	@echo "$(GREEN)Dépendances installées.$(RESET)"

run-back: ## Lancer le backend en local (venv + DB Docker). Prérequis: make venv venv-install, db + redis up
	cd backend && .venv/bin/alembic upgrade head && .venv/bin/uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload

# ─── Docker ─────────────────────────────────────
start: ## Démarrer tous les services
	docker compose up -d

stop: ## Arrêter tous les services
	docker compose down

restart: ## Redémarrer tous les services
	docker compose restart

logs: ## Voir les logs (tous les services)
	docker compose logs -f

logs-back: ## Logs backend uniquement
	docker compose logs -f backend

logs-front: ## Logs frontend uniquement
	docker compose logs -f frontend

# ─── Backend (Docker) ───────────────────────────
back-shell: ## Shell dans le container backend
	docker compose exec backend bash

back-test: ## Lancer les tests backend
	docker compose exec backend pytest -v --tb=short

back-test-cov: ## Tests avec couverture
	docker compose exec backend pytest --cov=app --cov-report=html -v

back-lint: ## Lint backend (ruff + mypy)
	docker compose exec backend ruff check app/
	docker compose exec backend mypy app/

back-format: ## Formater le code backend
	docker compose exec backend ruff format app/

# ─── Database ───────────────────────────────────
db-migrate: ## Créer une migration (usage: make db-migrate MSG="add users table")
	docker compose exec backend alembic revision --autogenerate -m "$(MSG)"

db-upgrade: ## Appliquer les migrations
	docker compose exec backend alembic upgrade head

db-downgrade: ## Rollback dernière migration
	docker compose exec backend alembic downgrade -1

db-reset: ## Reset complet de la base
	docker compose exec backend alembic downgrade base
	docker compose exec backend alembic upgrade head

db-seed: ## Seed la base avec des données de test
	docker compose exec backend python scripts/seed.py

db-shell: ## Shell PostgreSQL
	docker compose exec db psql -U taskflow -d taskflow_db

# ─── Frontend ───────────────────────────────────
front-shell: ## Shell dans le container frontend
	docker compose exec frontend sh

front-test: ## Tests frontend
	docker compose exec frontend npx ng test --watch=false

front-lint: ## Lint frontend
	docker compose exec frontend npx ng lint

front-build: ## Build production frontend
	docker compose exec frontend npx ng build --configuration=production

# ─── Tout tester ────────────────────────────────
test: ## Lancer tous les tests
	@echo "$(YELLOW)Running all tests...$(RESET)"
	$(MAKE) back-test
	$(MAKE) front-test
	@echo "$(GREEN)All tests passed!$(RESET)"

lint: ## Linter tout le code
	@echo "$(YELLOW)Linting all code...$(RESET)"
	$(MAKE) back-lint
	$(MAKE) front-lint
	@echo "$(GREEN)All clean!$(RESET)"

# ─── Clean ──────────────────────────────────────
clean: ## Nettoyer tout (containers, volumes, etc.)
	docker compose down -v --remove-orphans
	docker system prune -f
	@echo "$(GREEN)Cleaned!$(RESET)"
