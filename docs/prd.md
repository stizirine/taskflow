📋 PRD - TaskFlow Pro
Product Requirements Document

> Note de cohérence (mai 2026) : ce document mélange des endpoints "cibles" et des conventions fonctionnelles.
> Les chemins API exacts implémentés peuvent différer selon les ressources (notamment backlog/tickets/sprints).
> La source de vérité runtime reste la documentation OpenAPI (`/docs`) et les routeurs backend dans `backend/app/api/v1/`.
1. Vision & Positionnement
1.1 Vision Produit
TaskFlow Pro : La puissance de Jira, la simplicité de Trello, conçu pour les équipes modernes.

1.2 Problème à résoudre
Outil existant	Problème
Jira	Trop complexe, courbe d'apprentissage élevée, surcharge de fonctionnalités
Trello	Trop simple, manque de structure pour les vrais projets
Linear	Orienté dev uniquement, peu flexible
Notion	Pas un vrai outil de gestion de projet, trop générique
1.3 Proposition de valeur unique
"Un outil de gestion de projet qui s'adapte à votre équipe,
 pas l'inverse. Setup en 5 minutes, productif en 10."
 1.4 Cible
Startups et PME (équipes de 2 à 50 personnes)
Équipes techniques (dev, design, product)
Équipes mixtes (marketing, ops, support)
2. Architecture Technique
2.1 Stack Technologique
┌─────────────────────────────────────────────────────┐
│                    FRONTEND                          │
│  Angular 21 + Signals + SignalStore + Transloco      │
│  TailwindCSS 4 + Angular CDK                         │
├─────────────────────────────────────────────────────┤
│                      API                             │
│  Python FastAPI + Pydantic v2 + SQLAlchemy 2.0       │
├─────────────────────────────────────────────────────┤
│                   DATABASE                           │
│  PostgreSQL 16 + Redis (cache/sessions)              │
├─────────────────────────────────────────────────────┤
│                 INFRASTRUCTURE                       │
│  Docker + Docker Compose (dev) / K8s (prod)          │
└─────────────────────────────────────────────────────┘

2.2 Architecture détaillée
taskflow-pro/
│
├── .github/
│   └── workflows/
│       ├── ci.yml                        # CI pipeline (lint, test, build)
│       ├── deploy-staging.yml
│       └── deploy-prod.yml
│
├── docker/
│   ├── backend/
│   │   ├── Dockerfile
│   │   └── Dockerfile.dev
│   ├── frontend/
│   │   ├── Dockerfile
│   │   └── Dockerfile.dev
│   └── nginx/
│       ├── Dockerfile
│       └── nginx.conf
│
├── docker-compose.yml                    # Dev environment complet
├── docker-compose.prod.yml
│
├── backend/                              # 🐍 Python FastAPI
│   ├── alembic/
│   │   ├── versions/
│   │   ├── env.py
│   │   └── script.py.mako
│   ├── alembic.ini
│   │
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py
│   │   ├── config.py
│   │   ├── database.py
│   │   │
│   │   ├── core/
│   │   │   ├── __init__.py
│   │   │   ├── security.py
│   │   │   ├── permissions.py
│   │   │   ├── dependencies.py
│   │   │   ├── exceptions.py
│   │   │   └── events.py
│   │   │
│   │   ├── models/
│   │   │   ├── __init__.py
│   │   │   ├── base.py
│   │   │   ├── user.py
│   │   │   ├── organization.py
│   │   │   ├── team.py
│   │   │   ├── project.py
│   │   │   ├── task.py
│   │   │   ├── sprint.py
│   │   │   ├── comment.py
│   │   │   ├── activity_log.py
│   │   │   └── invitation.py
│   │   │
│   │   ├── schemas/
│   │   │   ├── __init__.py
│   │   │   ├── auth.py
│   │   │   ├── user.py
│   │   │   ├── organization.py
│   │   │   ├── team.py
│   │   │   ├── project.py
│   │   │   ├── task.py
│   │   │   ├── sprint.py
│   │   │   ├── comment.py
│   │   │   └── common.py
│   │   │
│   │   ├── repositories/
│   │   │   ├── __init__.py
│   │   │   ├── base.py
│   │   │   ├── user_repository.py
│   │   │   ├── organization_repository.py
│   │   │   ├── project_repository.py
│   │   │   ├── task_repository.py
│   │   │   ├── team_repository.py
│   │   │   └── sprint_repository.py
│   │   │
│   │   ├── services/
│   │   │   ├── __init__.py
│   │   │   ├── auth_service.py
│   │   │   ├── user_service.py
│   │   │   ├── organization_service.py
│   │   │   ├── team_service.py
│   │   │   ├── project_service.py
│   │   │   ├── task_service.py
│   │   │   ├── sprint_service.py
│   │   │   ├── invitation_service.py
│   │   │   └── activity_service.py
│   │   │
│   │   ├── api/
│   │   │   ├── __init__.py
│   │   │   ├── deps.py
│   │   │   └── v1/
│   │   │       ├── __init__.py
│   │   │       ├── router.py
│   │   │       ├── auth.py
│   │   │       ├── users.py
│   │   │       ├── organizations.py
│   │   │       ├── teams.py
│   │   │       ├── projects.py
│   │   │       ├── tasks.py
│   │   │       ├── sprints.py
│   │   │       └── backlog.py
│   │   │
│   │   └── utils/
│   │       ├── __init__.py
│   │       ├── slug.py
│   │       ├── task_key_generator.py
│   │       └── email.py
│   │
│   ├── tests/
│   │   ├── __init__.py
│   │   ├── conftest.py
│   │   ├── factories/
│   │   │   ├── __init__.py
│   │   │   ├── user_factory.py
│   │   │   ├── organization_factory.py
│   │   │   ├── project_factory.py
│   │   │   └── task_factory.py
│   │   ├── unit/
│   │   │   ├── test_auth_service.py
│   │   │   ├── test_task_service.py
│   │   │   └── test_permissions.py
│   │   ├── integration/
│   │   │   ├── test_auth_api.py
│   │   │   ├── test_organizations_api.py
│   │   │   ├── test_projects_api.py
│   │   │   ├── test_tasks_api.py
│   │   │   └── test_teams_api.py
│   │   └── e2e/
│   │       └── test_full_workflow.py
│   │
│   ├── scripts/
│   │   ├── seed.py                       # Données de seed
│   │   └── create_superadmin.py
│   │
│   ├── requirements/
│   │   ├── base.txt
│   │   ├── dev.txt
│   │   └── prod.txt
│   ├── requirements.txt                  # → -r requirements/prod.txt
│   ├── pyproject.toml
│   ├── .env.example
│   └── .env
│
├── frontend/                             # 🅰️ Angular 21
│   ├── public/
│   │   ├── assets/
│   │   │   ├── i18n/
│   │   │   │   ├── en.json
│   │   │   │   └── fr.json
│   │   │   ├── images/
│   │   │   │   ├── logo.svg
│   │   │   │   ├── logo-dark.svg
│   │   │   │   ├── hero-illustration.svg
│   │   │   │   └── empty-states/
│   │   │   │       ├── no-projects.svg
│   │   │   │       ├── no-tasks.svg
│   │   │   │       └── no-teams.svg
│   │   │   └── icons/
│   │   │       └── custom-icons.svg
│   │   └── favicon.ico
│   │
│   ├── src/
│   │   ├── main.ts
│   │   ├── app.config.ts
│   │   ├── app.routes.ts
│   │   ├── app.component.ts
│   │   ├── app.component.html
│   │   ├── app.component.scss
│   │   │
│   │   ├── environments/
│   │   │   ├── environment.ts
│   │   │   ├── environment.development.ts
│   │   │   └── environment.production.ts
│   │   │
│   │   ├── core/
│   │   │   ├── index.ts                  # Public API barrel
│   │   │   │
│   │   │   ├── auth/
│   │   │   │   ├── auth.service.ts
│   │   │   │   ├── auth.interceptor.ts
│   │   │   │   ├── auth.guard.ts
│   │   │   │   ├── no-auth.guard.ts
│   │   │   │   └── token.service.ts
│   │   │   │
│   │   │   ├── api/
│   │   │   │   ├── api.service.ts
│   │   │   │   ├── api-endpoints.ts
│   │   │   │   └── error.interceptor.ts
│   │   │   │
│   │   │   ├── i18n/
│   │   │   │   ├── transloco-root.module.ts
│   │   │   │   └── transloco-loader.ts
│   │   │   │
│   │   │   ├── guards/
│   │   │   │   ├── role.guard.ts
│   │   │   │   └── org.guard.ts
│   │   │   │
│   │   │   └── services/
│   │   │       ├── theme.service.ts
│   │   │       ├── toast.service.ts
│   │   │       └── websocket.service.ts
│   │   │
│   │   ├── shared/
│   │   │   ├── index.ts                  # Public API barrel
│   │   │   │
│   │   │   ├── components/
│   │   │   │   ├── ui/
│   │   │   │   │   ├── button/
│   │   │   │   │   │   ├── button.component.ts
│   │   │   │   │   │   ├── button.component.html
│   │   │   │   │   │   ├── button.component.scss
│   │   │   │   │   │   └── button.component.spec.ts
│   │   │   │   │   ├── modal/
│   │   │   │   │   │   ├── modal.component.ts
│   │   │   │   │   │   └── modal.service.ts
│   │   │   │   │   ├── avatar/
│   │   │   │   │   ├── badge/
│   │   │   │   │   ├── dropdown/
│   │   │   │   │   ├── tooltip/
│   │   │   │   │   ├── loading-spinner/
│   │   │   │   │   ├── empty-state/
│   │   │   │   │   ├── confirm-dialog/
│   │   │   │   │   └── toast/
│   │   │   │   │
│   │   │   │   └── layout/
│   │   │   │       ├── sidebar/
│   │   │   │       │   ├── sidebar.component.ts
│   │   │   │       │   └── sidebar.component.html
│   │   │   │       ├── topbar/
│   │   │   │       │   ├── topbar.component.ts
│   │   │   │       │   └── topbar.component.html
│   │   │   │       ├── breadcrumb/
│   │   │   │       ├── search-command/
│   │   │   │       │   └── search-command.component.ts  # Cmd+K
│   │   │   │       └── language-switcher/
│   │   │   │
│   │   │   ├── directives/
│   │   │   │   ├── click-outside.directive.ts
│   │   │   │   ├── autofocus.directive.ts
│   │   │   │   ├── permission.directive.ts     # *hasPermission
│   │   │   │   └── drag-drop.directive.ts
│   │   │   │
│   │   │   ├── pipes/
│   │   │   │   ├── relative-time.pipe.ts
│   │   │   │   ├── task-priority-icon.pipe.ts
│   │   │   │   ├── initials.pipe.ts
│   │   │   │   └── truncate.pipe.ts
│   │   │   │
│   │   │   ├── models/
│   │   │   │   ├── user.model.ts
│   │   │   │   ├── organization.model.ts
│   │   │   │   ├── project.model.ts
│   │   │   │   ├── task.model.ts
│   │   │   │   ├── team.model.ts
│   │   │   │   ├── sprint.model.ts
│   │   │   │   ├── comment.model.ts
│   │   │   │   ├── invitation.model.ts
│   │   │   │   ├── activity-log.model.ts
│   │   │   │   ├── enums.ts                    # Tous les enums
│   │   │   │   └── api-response.model.ts
│   │   │   │
│   │   │   ├── validators/
│   │   │   │   ├── password.validator.ts
│   │   │   │   ├── slug.validator.ts
│   │   │   │   └── project-key.validator.ts
│   │   │   │
│   │   │   └── utils/
│   │   │       ├── form.utils.ts
│   │   │       ├── date.utils.ts
│   │   │       └── array.utils.ts
│   │   │
│   │   ├── store/
│   │   │   ├── index.ts
│   │   │   ├── auth.store.ts
│   │   │   ├── organization.store.ts
│   │   │   ├── project.store.ts
│   │   │   ├── task.store.ts
│   │   │   ├── team.store.ts
│   │   │   ├── sprint.store.ts
│   │   │   ├── backlog.store.ts
│   │   │   └── ui.store.ts
│   │   │
│   │   ├── features/
│   │   │   │
│   │   │   ├── landing/
│   │   │   │   ├── landing.routes.ts
│   │   │   │   ├── pages/
│   │   │   │   │   └── landing-page/
│   │   │   │   │       ├── landing-page.component.ts
│   │   │   │   │       ├── landing-page.component.html
│   │   │   │   │       └── landing-page.component.scss
│   │   │   │   └── components/
│   │   │   │       ├── hero-section/
│   │   │   │       │   ├── hero-section.component.ts
│   │   │   │       │   └── hero-section.component.html
│   │   │   │       ├── features-section/
│   │   │   │       │   ├── features-section.component.ts
│   │   │   │       │   └── features-section.component.html
│   │   │   │       ├── pricing-section/
│   │   │   │       │   ├── pricing-section.component.ts
│   │   │   │       │   └── pricing-section.component.html
│   │   │   │       ├── testimonials-section/
│   │   │   │       │   ├── testimonials-section.component.ts
│   │   │   │       │   └── testimonials-section.component.html
│   │   │   │       └── landing-footer/
│   │   │   │           ├── landing-footer.component.ts
│   │   │   │           └── landing-footer.component.html
│   │   │   │
│   │   │   ├── auth/
│   │   │   │   ├── auth.routes.ts
│   │   │   │   ├── pages/
│   │   │   │   │   ├── login/
│   │   │   │   │   │   ├── login.component.ts
│   │   │   │   │   │   ├── login.component.html
│   │   │   │   │   │   └── login.component.spec.ts
│   │   │   │   │   ├── register/
│   │   │   │   │   │   ├── register.component.ts
│   │   │   │   │   │   ├── register.component.html
│   │   │   │   │   │   └── register.component.spec.ts
│   │   │   │   │   ├── forgot-password/
│   │   │   │   │   │   ├── forgot-password.component.ts
│   │   │   │   │   │   └── forgot-password.component.html
│   │   │   │   │   └── accept-invitation/
│   │   │   │   │       ├── accept-invitation.component.ts
│   │   │   │   │       └── accept-invitation.component.html
│   │   │   │   └── components/
│   │   │   │       ├── login-form/
│   │   │   │       ├── register-form/
│   │   │   │       └── auth-layout/
│   │   │   │
│   │   │   ├── onboarding/
│   │   │   │   ├── onboarding.routes.ts
│   │   │   │   └── pages/
│   │   │   │       ├── create-organization/
│   │   │   │       │   ├── create-organization.component.ts
│   │   │   │       │   └── create-organization.component.html
│   │   │   │       ├── invite-members/
│   │   │   │       │   ├── invite-members.component.ts
│   │   │   │       │   └── invite-members.component.html
│   │   │   │       └── create-first-project/
│   │   │   │           ├── create-first-project.component.ts
│   │   │   │           └── create-first-project.component.html
│   │   │   │
│   │   │   ├── dashboard/
│   │   │   │   ├── dashboard.routes.ts
│   │   │   │   ├── pages/
│   │   │   │   │   └── dashboard-page/
│   │   │   │   │       ├── dashboard-page.component.ts
│   │   │   │   │       └── dashboard-page.component.html
│   │   │   │   └── components/
│   │   │   │       ├── stats-cards/
│   │   │   │       │   ├── stats-cards.component.ts
│   │   │   │       │   └── stats-cards.component.html
│   │   │   │       ├── my-tasks-widget/
│   │   │   │       │   ├── my-tasks-widget.component.ts
│   │   │   │       │   └── my-tasks-widget.component.html
│   │   │   │       ├── recent-activity/
│   │   │   │       │   ├── recent-activity.component.ts
│   │   │   │       │   └── recent-activity.component.html
│   │   │   │       └── project-overview-card/
│   │   │   │           ├── project-overview-card.component.ts
│   │   │   │           └── project-overview-card.component.html
│   │   │   │
│   │   │   ├── organization/
│   │   │   │   ├── organization.routes.ts
│   │   │   │   ├── pages/
│   │   │   │   │   ├── org-settings/
│   │   │   │   │   │   ├── org-settings.component.ts
│   │   │   │   │   │   └── org-settings.component.html
│   │   │   │   │   └── org-members/
│   │   │   │   │       ├── org-members.component.ts
│   │   │   │   │       └── org-members.component.html
│   │   │   │   └── components/
│   │   │   │       ├── member-list/
│   │   │   │       ├── invite-member-modal/
│   │   │   │       └── role-selector/
│   │   │   │
│   │   │   ├── projects/
│   │   │   │   ├── projects.routes.ts
│   │   │   │   ├── pages/
│   │   │   │   │   ├── project-list/
│   │   │   │   │   │   ├── project-list.component.ts
│   │   │   │   │   │   └── project-list.component.html
│   │   │   │   │   ├── project-detail/
│   │   │   │   │   │   ├── project-detail.component.ts
│   │   │   │   │   │   └── project-detail.component.html
│   │   │   │   │   └── project-settings/
│   │   │   │   │       ├── project-settings.component.ts
│   │   │   │   │       └── project-settings.component.html
│   │   │   │   └── components/
│   │   │   │       ├── project-card/
│   │   │   │       ├── project-create-modal/
│   │   │   │       └── project-header/
│   │   │   │
│   │   │   ├── board/
│   │   │   │   ├── board.routes.ts
│   │   │   │   ├── pages/
│   │   │   │   │   └── board-page/
│   │   │   │   │       ├── board-page.component.ts
│   │   │   │   │       └── board-page.component.html
│   │   │   │   └── components/
│   │   │   │       ├── board-column/
│   │   │   │       │   ├── board-column.component.ts
│   │   │   │       │   └── board-column.component.html
│   │   │   │       ├── board-task-card/
│   │   │   │       │   ├── board-task-card.component.ts
│   │   │   │       │   └── board-task-card.component.html
│   │   │   │       ├── board-filters/
│   │   │   │       │   ├── board-filters.component.ts
│   │   │   │       │   └── board-filters.component.html
│   │   │   │       └── board-column-header/
│   │   │   │           ├── board-column-header.component.ts
│   │   │   │           └── board-column-header.component.html
│   │   │   │
│   │   │   ├── backlog/
│   │   │   │   ├── backlog.routes.ts
│   │   │   │   ├── pages/
│   │   │   │   │   └── backlog-page/
│   │   │   │   │       ├── backlog-page.component.ts
│   │   │   │   │       └── backlog-page.component.html
│   │   │   │   └── components/
│   │   │   │       ├── sprint-section/
│   │   │   │       │   ├── sprint-section.component.ts
│   │   │   │       │   └── sprint-section.component.html
│   │   │   │       ├── backlog-section/
│   │   │   │       │   ├── backlog-section.component.ts
│   │   │   │       │   └── backlog-section.component.html
│   │   │   │       ├── backlog-item/
│   │   │   │       │   ├── backlog-item.component.ts
│   │   │   │       │   └── backlog-item.component.html
│   │   │   │       ├── sprint-create-modal/
│   │   │   │       │   ├── sprint-create-modal.component.ts
│   │   │   │       │   └── sprint-create-modal.component.html
│   │   │   │       └── sprint-complete-modal/
│   │   │   │           ├── sprint-complete-modal.component.ts
│   │   │   │           └── sprint-complete-modal.component.html
│   │   │   │
│   │   │   ├── tasks/
│   │   │   │   ├── tasks.routes.ts
│   │   │   │   ├── pages/
│   │   │   │   │   ├── task-detail/
│   │   │   │   │   │   ├── task-detail.component.ts
│   │   │   │   │   │   └── task-detail.component.html
│   │   │   │   │   └── task-list/
│   │   │   │   │       ├── task-list.component.ts
│   │   │   │   │       └── task-list.component.html
│   │   │   │   └── components/
│   │   │   │       ├── task-create-modal/
│   │   │   │       │   ├── task-create-modal.component.ts
│   │   │   │       │   └── task-create-modal.component.html
│   │   │   │       ├── task-detail-panel/
│   │   │   │       │   ├── task-detail-panel.component.ts
│   │   │   │       │   └── task-detail-panel.component.html
│   │   │   │       ├── task-comments/
│   │   │   │       │   ├── task-comments.component.ts
│   │   │   │       │   └── task-comments.component.html
│   │   │   │       ├── task-activity/
│   │   │   │       │   ├── task-activity.component.ts
│   │   │   │       │   └── task-activity.component.html
│   │   │   │       ├── task-sidebar-info/
│   │   │   │       │   ├── task-sidebar-info.component.ts
│   │   │   │       │   └── task-sidebar-info.component.html
│   │   │   │       ├── task-type-icon/
│   │   │   │       │   └── task-type-icon.component.ts
│   │   │   │       └── task-priority-badge/
│   │   │   │           └── task-priority-badge.component.ts
│   │   │   │
│   │   │   ├── teams/
│   │   │   │   ├── teams.routes.ts
│   │   │   │   ├── pages/
│   │   │   │   │   ├── team-list/
│   │   │   │   │   │   ├── team-list.component.ts
│   │   │   │   │   │   └── team-list.component.html
│   │   │   │   │   └── team-detail/
│   │   │   │   │       ├── team-detail.component.ts
│   │   │   │   │       └── team-detail.component.html
│   │   │   │   └── components/
│   │   │   │       ├── team-card/
│   │   │   │       ├── team-create-modal/
│   │   │   │       └── team-members-list/
│   │   │   │
│   │   │   └── settings/
│   │   │       ├── settings.routes.ts
│   │   │       └── pages/
│   │   │           ├── profile-settings/
│   │   │           │   ├── profile-settings.component.ts
│   │   │           │   └── profile-settings.component.html
│   │   │           └── notification-settings/
│   │   │               ├── notification-settings.component.ts
│   │   │               └── notification-settings.component.html
│   │   │
│   │   ├── layouts/
│   │   │   ├── public-layout/
│   │   │   │   ├── public-layout.component.ts
│   │   │   │   ├── public-layout.component.html
│   │   │   │   └── public-layout.component.scss
│   │   │   └── app-layout/
│   │   │       ├── app-layout.component.ts
│   │   │       ├── app-layout.component.html
│   │   │       └── app-layout.component.scss
│   │   │
│   │   └── styles/
│   │       ├── styles.scss
│   │       ├── _variables.scss
│   │       ├── _typography.scss
│   │       ├── _animations.scss
│   │       └── themes/
│   │           ├── _light.scss
│   │           └── _dark.scss
│   │
│   ├── angular.json
│   ├── tsconfig.json
│   ├── tsconfig.app.json
│   ├── tsconfig.spec.json
│   ├── tailwind.config.js
│   ├── package.json
│   └── package-lock.json
│
├── shared/                               # 📦 Types partagés (optionnel)
│   └── types/
│       ├── enums.ts
│       └── api-contracts.ts
│
├── docs/                                 # 📚 Documentation
│   ├── PRD.md
│   ├── API.md
│   ├── ARCHITECTURE.md
│   ├── CONTRIBUTING.md
│   ├── SETUP.md
│   └── decisions/
│       ├── 001-monorepo-structure.md
│       ├── 002-auth-strategy.md
│       └── 003-state-management.md
│
├── scripts/                              # 🔧 Scripts monorepo
│   ├── setup.sh                          # Setup initial complet
│   ├── reset-db.sh
│   ├── generate-migration.sh
│   └── seed-data.sh
│
├── .editorconfig
├── .gitignore
├── .env.example
├── Makefile                              # Commandes raccourcies
└── README.md
2.3 Fichiers de configuration monorepo
2.3.1 docker-compose.yml (Development)
# taskflow-pro/docker-compose.yml

version: "3.9"

services:
  # ─── PostgreSQL ───────────────────────────────
  db:
    image: postgres:16-alpine
    container_name: taskflow-db
    restart: unless-stopped
    environment:
      POSTGRES_USER: ${DB_USER:-taskflow}
      POSTGRES_PASSWORD: ${DB_PASSWORD:-taskflow_secret}
      POSTGRES_DB: ${DB_NAME:-taskflow_db}
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U ${DB_USER:-taskflow}"]
      interval: 5s
      timeout: 5s
      retries: 5
    networks:
      - taskflow-network

  # ─── Redis ────────────────────────────────────
  redis:
    image: redis:7-alpine
    container_name: taskflow-redis
    restart: unless-stopped
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 5s
      timeout: 5s
      retries: 5
    networks:
      - taskflow-network

  # ─── Backend (FastAPI) ────────────────────────
  backend:
    build:
      context: .
      dockerfile: docker/backend/Dockerfile.dev
    container_name: taskflow-backend
    restart: unless-stopped
    env_file:
      - .env
    environment:
      DATABASE_URL: postgresql+asyncpg://${DB_USER:-taskflow}:${DB_PASSWORD:-taskflow_secret}@db:5432/${DB_NAME:-taskflow_db}
      REDIS_URL: redis://redis:6379/0
      ENVIRONMENT: development
    ports:
      - "8000:8000"
    volumes:
      - ./backend:/app
    depends_on:
      db:
        condition: service_healthy
      redis:
        condition: service_healthy
    command: >
      sh -c "alembic upgrade head &&
             uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload"
    networks:
      - taskflow-network

  # ─── Frontend (Angular) ──────────────────────
  frontend:
    build:
      context: .
      dockerfile: docker/frontend/Dockerfile.dev
    container_name: taskflow-frontend
    restart: unless-stopped
    ports:
      - "4200:4200"
    volumes:
      - ./frontend:/app
      - /app/node_modules
    environment:
      - NODE_ENV=development
    depends_on:
      - backend
    command: npx ng serve --host 0.0.0.0 --poll 2000
    networks:
      - taskflow-network

  # ─── Adminer (DB GUI) ────────────────────────
  adminer:
    image: adminer:latest
    container_name: taskflow-adminer
    restart: unless-stopped
    ports:
      - "8080:8080"
    depends_on:
      - db
    networks:
      - taskflow-network

  # ─── MailHog (Email testing) ──────────────────
  mailhog:
    image: mailhog/mailhog:latest
    container_name: taskflow-mailhog
    ports:
      - "1025:1025"   # SMTP
      - "8025:8025"   # Web UI
    networks:
      - taskflow-network

volumes:
  postgres_data:
  redis_data:

networks:
  taskflow-network:
    driver: bridge
2.3.2 Dockerfiles
# docker/backend/Dockerfile.dev

FROM python:3.12-slim

WORKDIR /app

RUN apt-get update && apt-get install -y \
    gcc \
    libpq-dev \
    && rm -rf /var/lib/apt/lists/*

COPY backend/requirements/ /app/requirements/
COPY backend/requirements.txt /app/

RUN pip install --no-cache-dir --upgrade pip && \
    pip install --no-cache-dir -r requirements.txt

COPY backend/ /app/

EXPOSE 8000

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--reload"]

# docker/frontend/Dockerfile.dev

FROM node:22-alpine

WORKDIR /app

COPY frontend/package.json frontend/package-lock.json ./

RUN npm ci

COPY frontend/ .

EXPOSE 4200

CMD ["npx", "ng", "serve", "--host", "0.0.0.0", "--poll", "2000"]

# docker/backend/Dockerfile (Production)

FROM python:3.12-slim AS builder

WORKDIR /app

COPY backend/requirements/ /app/requirements/
COPY backend/requirements.txt /app/
RUN pip install --no-cache-dir --upgrade pip && \
    pip install --no-cache-dir -r requirements.txt

FROM python:3.12-slim

WORKDIR /app

RUN addgroup --system appgroup && adduser --system --ingroup appgroup appuser

COPY --from=builder /usr/local/lib/python3.12/site-packages /usr/local/lib/python3.12/site-packages
COPY --from=builder /usr/local/bin /usr/local/bin

COPY backend/ /app/

RUN chown -R appuser:appgroup /app
USER appuser

EXPOSE 8000

CMD ["gunicorn", "app.main:app", "-w", "4", "-k", "uvicorn.workers.UvicornWorker", "--bind", "0.0.0.0:8000"]

# docker/frontend/Dockerfile (Production)

FROM node:22-alpine AS builder

WORKDIR /app

COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci

COPY frontend/ .
RUN npx ng build --configuration=production

FROM nginx:alpine

COPY docker/nginx/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist/frontend/browser /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]

2.3.3 Makefile
# taskflow-pro/Makefile

.PHONY: help setup start stop restart logs clean test lint migrate seed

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
setup: ## Setup initial complet
	@echo "$(YELLOW)📦 Setup du projet TaskFlow Pro...$(RESET)"
	cp -n .env.example .env || true
	docker compose build
	docker compose up -d db redis
	sleep 3
	docker compose up -d
	@echo "$(GREEN)✅ Setup terminé!$(RESET)"
	@echo "  Frontend: http://localhost:4200"
	@echo "  Backend:  http://localhost:8000"
	@echo "  API Docs: http://localhost:8000/docs"
	@echo "  Adminer:  http://localhost:8080"
	@echo "  MailHog:  http://localhost:8025"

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

# ─── Backend ────────────────────────────────────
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

front-i18n: ## Vérifier les traductions
	@echo "$(YELLOW)Checking i18n files...$(RESET)"
	@node -e " \
		const en = require('./frontend/public/assets/i18n/en.json'); \
		const fr = require('./frontend/public/assets/i18n/fr.json'); \
		const getKeys = (obj, prefix='') => Object.keys(obj).reduce((acc, k) => { \
			const key = prefix ? prefix+'.'+k : k; \
			return typeof obj[k] === 'object' ? [...acc, ...getKeys(obj[k], key)] : [...acc, key]; \
		}, []); \
		const enKeys = getKeys(en); \
		const frKeys = getKeys(fr); \
		const missingInFr = enKeys.filter(k => !frKeys.includes(k)); \
		const missingInEn = frKeys.filter(k => !enKeys.includes(k)); \
		if (missingInFr.length) console.log('Missing in FR:', missingInFr); \
		if (missingInEn.length) console.log('Missing in EN:', missingInEn); \
		if (!missingInFr.length && !missingInEn.length) console.log('✅ All translations synced!'); \
	"

# ─── Tout tester ────────────────────────────────
test: ## Lancer tous les tests
	@echo "$(YELLOW)🧪 Running all tests...$(RESET)"
	$(MAKE) back-test
	$(MAKE) front-test
	@echo "$(GREEN)✅ All tests passed!$(RESET)"

lint: ## Linter tout le code
	@echo "$(YELLOW)🔍 Linting all code...$(RESET)"
	$(MAKE) back-lint
	$(MAKE) front-lint
	@echo "$(GREEN)✅ All clean!$(RESET)"

# ─── Clean ──────────────────────────────────────
clean: ## Nettoyer tout (containers, volumes, etc.)
	docker compose down -v --remove-orphans
	docker system prune -f
	@echo "$(GREEN)🧹 Cleaned!$(RESET)"

2.3.4 .env.example
# taskflow-pro/.env.example

# ─── General ────────────────────────────────────
ENVIRONMENT=development
APP_NAME=TaskFlow Pro
DEBUG=true

# ─── Backend ────────────────────────────────────
SECRET_KEY=your-super-secret-key-change-me-in-production
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
REFRESH_TOKEN_EXPIRE_DAYS=7

# ─── Database ───────────────────────────────────
DB_USER=taskflow
DB_PASSWORD=taskflow_secret
DB_NAME=taskflow_db
DB_HOST=db
DB_PORT=5432
DATABASE_URL=postgresql+asyncpg://taskflow:taskflow_secret@db:5432/taskflow_db

# ─── Redis ──────────────────────────────────────
REDIS_URL=redis://redis:6379/0

# ─── Email ──────────────────────────────────────
SMTP_HOST=mailhog
SMTP_PORT=1025
SMTP_USER=
SMTP_PASSWORD=
EMAIL_FROM=noreply@taskflow.pro

# ─── CORS ───────────────────────────────────────
CORS_ORIGINS=http://localhost:4200,http://localhost:8000

# ─── Frontend ───────────────────────────────────
API_URL=http://localhost:8000/api/v1

2.3.5 .gitignore
# taskflow-pro/.gitignore

# ─── Environment ────────────────────────────────
.env
.env.local
.env.production

# ─── Python ─────────────────────────────────────
__pycache__/
*.py[cod]
*$py.class
*.egg-info/
dist/
build/
.eggs/
*.egg
.venv/
venv/
.pytest_cache/
.mypy_cache/
.ruff_cache/
htmlcov/
.coverage

# ─── Node ───────────────────────────────────────
node_modules/
frontend/dist/
frontend/.angular/
.npm
*.tgz

# ─── IDE ────────────────────────────────────────
.idea/
.vscode/
*.swp
*.swo
*~
.DS_Store

# ─── Docker ─────────────────────────────────────
docker-compose.override.yml

# ─── Logs ───────────────────────────────────────
*.log
logs/


3. Modèle de données

**Note périmètre** : L’ERD ci-dessous décrit le modèle cible. Pour le MVP, les champs/entités **labels** (Task.labels[]) et **Sprint** ne sont pas utilisés fonctionnellement ; ils sont prévus en Phase 2.

3.1 Diagramme ERD
┌──────────────────┐       ┌──────────────────────┐
│      USER        │       │    ORGANIZATION      │
├──────────────────┤       ├──────────────────────┤
│ id (UUID) PK     │       │ id (UUID) PK         │
│ email            │       │ name                 │
│ password_hash    │       │ slug                 │
│ first_name       │       │ description          │
│ last_name        │       │ logo_url             │
│ avatar_url       │       │ owner_id FK → User   │
│ is_active        │       │ created_at           │
│ created_at       │       │ updated_at           │
│ updated_at       │       └──────────┬───────────┘
└──────┬───────────┘                  │
       │                              │
       │    ┌─────────────────────────┤
       │    │                         │
       ▼    ▼                         │
┌──────────────────────┐              │
│ ORGANIZATION_MEMBER  │              │
├──────────────────────┤              │
│ id (UUID) PK         │              │
│ user_id FK → User    │              │
│ org_id FK → Org      │              │
│ role (ENUM)          │──────────────┘
│   ADMIN              │
│   MANAGER            │
│   MEMBER             │
│ joined_at            │
└──────────────────────┘
       │
       │         ┌───────────────────────┐
       │         │       PROJECT         │
       │         ├───────────────────────┤
       │         │ id (UUID) PK          │
       │         │ name                  │
       │         │ key (ex: "TFP")       │
       │         │ description           │
       │         │ org_id FK → Org       │
       │         │ lead_id FK → User     │
       │         │ status (ENUM)         │
       │         │   ACTIVE              │
       │         │   ARCHIVED            │
       │         │ task_counter (int)    │
       │         │ created_at            │
       │         │ updated_at            │
       │         └───────────┬───────────┘
       │                     │
       │    ┌────────────────┼────────────────┐
       │    │                │                │
       │    ▼                ▼                ▼
       │ ┌─────────┐  ┌───────────┐  ┌──────────────┐
       │ │  TEAM   │  │  SPRINT   │  │    TASK      │
       │ ├─────────┤  ├───────────┤  ├──────────────┤
       │ │ id  PK  │  │ id  PK    │  │ id  PK       │
       │ │ name    │  │ name      │  │ key "TFP-42" │
       │ │ org_id  │  │ project_id│  │ title        │
       │ │ desc    │  │ goal      │  │ description  │
       │ └────┬────┘  │ status    │  │ task_type    │
       │      │       │  PLANNING │  │   STORY      │
       │      │       │  ACTIVE   │  │   TASK       │
       │      │       │  COMPLETED│  │   BUG        │
       │      │       │ start_date│  │   EPIC       │
       │      │       │ end_date  │  │ status       │
       │      │       └───────────┘  │   TODO       │
       │      │                      │   IN_PROGRESS│
       │      │                      │   IN_REVIEW  │
       │      │                      │   DONE       │
       │      │                      │ priority     │
       │      │                      │   CRITICAL   │
       │      │                      │   HIGH       │
       │      │                      │   MEDIUM     │
       │      │                      │   LOW        │
       │      │                      │ story_points │
       │      │                      │ project_id   │
       │      │                      │ sprint_id    │
       │      │                      │ assignee_id  │
       │      │                      │ reporter_id  │
       │      │                      │ parent_id    │
       │      │                      │ position     │
       │      │                      │ due_date     │
       │      │                      │ labels[]     │
       │      │                      │ created_at   │
       │      │                      │ updated_at   │
       │      │                      └──────┬───────┘
       │      │                             │
  ┌────┴──────┴────┐                 ┌──────┴───────┐
  │  TEAM_MEMBER   │                 │   COMMENT    │
  ├────────────────┤                 ├──────────────┤
  │ id PK          │                 │ id PK        │
  │ team_id FK     │                 │ task_id FK   │
  │ user_id FK     │                 │ author_id FK │
  │ role           │                 │ content      │
  │ joined_at      │                 │ created_at   │
  └────────────────┘                 │ updated_at   │
                                     └──────────────┘

  ┌──────────────────┐          ┌──────────────────┐
  │  ACTIVITY_LOG    │          │   INVITATION     │
  ├──────────────────┤          ├──────────────────┤
  │ id PK            │          │ id PK            │
  │ org_id FK        │          │ email            │
  │ project_id FK    │          │ org_id FK        │
  │ task_id FK       │          │ role             │
  │ user_id FK       │          │ token            │
  │ action (ENUM)    │          │ status           │
  │ entity_type      │          │   PENDING        │
  │ entity_id        │          │   ACCEPTED       │
  │ old_value (JSON) │          │   EXPIRED        │
  │ new_value (JSON) │          │ invited_by FK    │
  │ created_at       │          │ expires_at       │
  └──────────────────┘          │ created_at       │
                                └──────────────────┘

4. Système de Rôles & Permissions (RBAC)
4.1 Matrice des permissions
┌──────────────────────────────────────────────────────────────────────┐
│                      MATRICE DES PERMISSIONS                         │
├──────────────────┬──────────────┬──────────────┬─────────────────────┤
│ Action           │    ADMIN     │   MANAGER    │      MEMBER         │
├──────────────────┼──────────────┼──────────────┼─────────────────────┤
│                  │              │              │                     │
│ ORGANISATION     │              │              │                     │
│ ─ Créer          │      ✅      │      ❌      │        ❌           │
│ ─ Modifier       │      ✅      │      ❌      │        ❌           │
│ ─ Supprimer      │      ✅      │      ❌      │        ❌           │
│ ─ Inviter membre │      ✅      │      ✅      │        ❌           │
│ ─ Retirer membre │      ✅      │      ❌      │        ❌           │
│ ─ Changer rôle   │      ✅      │      ❌      │        ❌           │
│                  │              │              │                     │
│ PROJETS          │              │              │                     │
│ ─ Créer          │      ✅      │      ✅      │        ❌           │
│ ─ Modifier       │      ✅      │      ✅      │        ❌           │
│ ─ Supprimer      │      ✅      │      ❌      │        ❌           │
│ ─ Archiver       │      ✅      │      ✅      │        ❌           │
│ ─ Voir           │      ✅      │      ✅      │        ✅           │
│                  │              │              │                     │
│ ÉQUIPES          │              │              │                     │
│ ─ Créer          │      ✅      │      ✅      │        ❌           │
│ ─ Modifier       │      ✅      │      ✅      │        ❌           │
│ ─ Ajouter membre │      ✅      │      ✅      │        ❌           │
│ ─ Voir           │      ✅      │      ✅      │        ✅           │
│                  │              │              │                     │
│ TÂCHES           │              │              │                     │
│ ─ Créer          │      ✅      │      ✅      │        ✅           │
│ ─ Modifier       │      ✅      │      ✅      │      ✅ (own)       │
│ ─ Supprimer      │      ✅      │      ✅      │        ❌           │
│ ─ Assigner       │      ✅      │      ✅      │        ❌           │
│ ─ Changer statut │      ✅      │      ✅      │      ✅ (own)       │
│ ─ Commenter      │      ✅      │      ✅      │        ✅           │
│                  │              │              │                     │
│ SPRINTS          │              │              │                     │
│ ─ Créer          │      ✅      │      ✅      │        ❌           │
│ ─ Démarrer       │      ✅      │      ✅      │        ❌           │
│ ─ Terminer       │      ✅      │      ✅      │        ❌           │
│ ─ Voir           │      ✅      │      ✅      │        ✅           │
│                  │              │              │                     │
│ BACKLOG          │              │              │                     │
│ ─ Prioriser      │      ✅      │      ✅      │        ❌           │
│ ─ Déplacer tâche │      ✅      │      ✅      │        ❌           │
│   vers sprint    │              │              │                     │
└──────────────────┴──────────────┴──────────────┴─────────────────────┘
5. Plan de Release - MVP & Features

**Périmètre documenté** : L’arborescence (§2) et l’ERD (§3) décrivent la structure cible (incl. Sprints, labels). Le MVP (TFP-1 à TFP-40) est un sous-ensemble sans backlog/sprints. **Mot de passe oublié** : hors MVP (prévu Phase 2 ou post-MVP).

🎯 PHASE 1 - MVP (Semaines 1-6)
Objectif : Application fonctionnelle de base, utilisable en production.
┌─────────────────────────────────────────────────────────────────┐
│                    MVP - SPRINT PLAN                             │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  SPRINT 1 (Sem 1-2) : Fondations                               │
│  ═══════════════════════════════                                │
│                                                                 │
│  Backend:                                                       │
│  ├── [TFP-1]  Setup FastAPI + structure projet                  │
│  ├── [TFP-2]  Configuration PostgreSQL + Alembic                │
│  ├── [TFP-3]  Modèles User, Organization, OrgMember            │
│  ├── [TFP-4]  Auth: Register / Login / JWT (access+refresh)     │
│  ├── [TFP-5]  CRUD Organization                                 │
│  ├── [TFP-6]  Système RBAC (permissions middleware)             │
│  └── [TFP-7]  Tests unitaires auth + org                        │
│                                                                 │
│  Frontend:                                                      │
│  ├── [TFP-8]  Setup Angular 21 + Tailwind + Transloco           │
│  ├── [TFP-9]  Landing Page (Hero + Features + CTA)              │
│  ├── [TFP-10] Pages Login / Register                            │
│  ├── [TFP-11] AuthStore (SignalStore) + interceptors            │
│  ├── [TFP-12] App Layout (Sidebar + Topbar)                    │
│  ├── [TFP-13] Création d'organisation + onboarding flow        │
│  └── [TFP-14] i18n FR/EN setup complet                          │
│                                                                 │
│  ────────────────────────────────────────────────               │
│                                                                 │
│  SPRINT 2 (Sem 3-4) : Projets & Tâches                         │
│  ══════════════════════════════════════                          │
│                                                                 │
│  Backend:                                                       │
│  ├── [TFP-15] Modèles Project, Task, Comment                   │
│  ├── [TFP-16] CRUD Project (avec key auto-generated)            │
│  ├── [TFP-17] CRUD Task (avec key TFP-1, TFP-2...)             │
│  ├── [TFP-18] Task: filtres, recherche, tri, pagination         │
│  ├── [TFP-19] Comments sur les tâches                           │
│  ├── [TFP-20] Activity Log (création, modification)             │
│  └── [TFP-21] Tests projets + tâches                            │
│                                                                 │
│  Frontend:                                                      │
│  ├── [TFP-22] ProjectStore + liste des projets                  │
│  ├── [TFP-23] Page détail projet                                │
│  ├── [TFP-24] TaskStore + création/édition tâche (modale)       │
│  ├── [TFP-25] Vue Liste des tâches (tableau avec filtres)       │
│  ├── [TFP-26] Page détail tâche (sidebar panel)                 │
│  ├── [TFP-27] Commentaires sur tâche                            │
│  └── [TFP-28] Breadcrumb navigation                             │
│                                                                 │
│  ────────────────────────────────────────────────               │
│                                                                 │
│  SPRINT 3 (Sem 5-6) : Board Kanban & Teams                     │
│  ═════════════════════════════════════════                       │
│                                                                 │
│  Backend:                                                       │
│  ├── [TFP-29] Modèle Team + TeamMember                          │
│  ├── [TFP-30] CRUD Teams + ajout/retrait membres                │
│  ├── [TFP-31] API Board (tâches groupées par statut)            │
│  ├── [TFP-32] API Task: update position (drag & drop)           │
│  ├── [TFP-33] Invitation par email (token)                      │
│  └── [TFP-34] Tests teams + board                               │
│                                                                 │
│  Frontend:                                                      │
│  ├── [TFP-35] Board Kanban (colonnes TODO/PROGRESS/REVIEW/DONE) │
│  ├── [TFP-36] Drag & Drop (Angular CDK DragDrop)                │
│  ├── [TFP-37] TeamStore + pages teams                            │
│  ├── [TFP-38] Invitation flow (envoi + acceptation)             │
│  ├── [TFP-39] Dashboard page (stats basiques)                   │
│  └── [TFP-40] Polish UI + responsive                            │
│                                                                 │
│  ✅ FIN MVP - Application déployable                             │
└─────────────────────────────────────────────────────────────────┘

**Dépendances critiques MVP** (exemples pour le planning) :
| Frontend | Dépend de (Backend) |
|----------|----------------------|
| TFP-22 ProjectStore | TFP-16 CRUD Project |
| TFP-24 TaskStore / modale tâche | TFP-17 CRUD Task |
| TFP-35 Board Kanban | TFP-31 API Board |
| TFP-38 Invitation flow | TFP-33 Invitation par email |

📊 MVP - Résumé des Features
┌──────────────────────────────────────────────────────────────┐
│                    MVP FEATURES CHECKLIST                     │
├──────────────────────────────────────────────────────────────┤
│                                                              │
│  🏠 LANDING PAGE                                             │
│  ├── ✅ Hero section avec CTA                                │
│  ├── ✅ Section features                                     │
│  ├── ✅ Section pricing (Free tier)                          │
│  └── ✅ Footer                                               │
│                                                              │
│  🔐 AUTHENTIFICATION                                         │
│  ├── ✅ Inscription (email + password)                       │
│  ├── ✅ Connexion                                            │
│  ├── ✅ JWT (access + refresh tokens)                        │
│  ├── ✅ Déconnexion                                          │
│  └── ❌ Mot de passe oublié (hors MVP, prévu Phase 2)        │
│                                                              │
│  🏢 ORGANISATIONS                                            │
│  ├── ✅ Créer une organisation                               │
│  ├── ✅ Inviter des membres                                  │
│  ├── ✅ Gérer les rôles (Admin/Manager/Member)               │
│  └── ✅ Paramètres organisation                              │
│                                                              │
│  📁 PROJETS                                                  │
│  ├── ✅ Créer un projet (avec clé unique: TFP, WEB...)       │
│  ├── ✅ Liste des projets                                    │
│  ├── ✅ Paramètres projet                                    │
│  └── ✅ Archiver un projet                                   │
│                                                              │
│  ✅ TÂCHES                                                   │
│  ├── ✅ Créer une tâche (Story/Task/Bug)                     │
│  ├── ✅ Clé auto-générée (TFP-1, TFP-2...)                  │
│  ├── ✅ Statuts: TODO → IN_PROGRESS → IN_REVIEW → DONE      │
│  ├── ✅ Priorités: Critical/High/Medium/Low                  │
│  ├── ✅ Assignation à un membre                              │
│  ├── ✅ Description (markdown basique)                       │
│  ├── ✅ Commentaires                                         │
│  └── ✅ Vue liste avec filtres et tri                         │
│                                                              │
│  📋 BOARD KANBAN                                             │
│  ├── ✅ Vue colonnes par statut                              │
│  ├── ✅ Drag & Drop entre colonnes                           │
│  └── ✅ Quick edit depuis le board                           │
│                                                              │
│  👥 ÉQUIPES                                                  │
│  ├── ✅ Créer une équipe                                     │
│  ├── ✅ Ajouter/retirer des membres                          │
│  └── ✅ Vue membres de l'équipe                              │
│                                                              │
│  📊 DASHBOARD                                                │
│  ├── ✅ Mes tâches assignées                                 │
│  ├── ✅ Stats basiques (nb tâches par statut)                │
│  └── ✅ Activité récente                                     │
│                                                              │
│  🌐 TRANSVERSE                                               │
│  ├── ✅ i18n FR/EN (Transloco)                               │
│  ├── ✅ Responsive (mobile-first)                            │
│  └── ✅ Dark/Light mode                                      │
│                                                              │
└──────────────────────────────────────────────────────────────┘

🚀 PHASE 2 - Core Features (Semaines 7-12)

**Ordre de priorisation Phase 2** (en cas de scope réduit) : 2.1 Backlog & Sprints → 2.2 Epics → 2.3 Recherche & filtres (Cmd+K) → 2.4 Labels → 2.5 Pièces jointes → 2.6 Notifications.

┌──────────────────────────────────────────────────────────────┐
│                    PHASE 2 FEATURES                           │
├──────────────────────────────────────────────────────────────┤
│                                                              │
│  📝 2.1 BACKLOG & SPRINTS (Style Jira)                       │
│  ├── Backlog view (liste priorisée de toutes les tâches)     │
│  ├── Créer un sprint (nom, objectif, dates)                  │
│  ├── Drag & Drop: Backlog → Sprint                           │
│  ├── Démarrer un sprint                                      │
│  ├── Sprint board (Kanban filtré par sprint actif)           │
│  ├── Compléter un sprint                                     │
│  │   └── Modale: tâches non finies → backlog ou sprint suiv  │
│  ├── Story Points sur les tâches                             │
│  └── Sprint velocity (basique)                               │
│                                                              │
│  🏗️ 2.2 EPICS                                                │
│  ├── Créer des Epics                                         │
│  ├── Associer tâches à un Epic                               │
│  ├── Vue Epic avec progression                               │
│  └── Filtre par Epic dans le backlog                         │
│                                                              │
│  🔍 2.3 RECHERCHE & FILTRES AVANCÉS                          │
│  ├── Recherche globale (Cmd+K)                               │
│  ├── Filtres combinés (statut + assignee + priority + label) │
│  ├── Sauvegarder des vues de filtres                         │
│  └── Recherche dans les commentaires                         │
│                                                              │
│  🏷️ 2.4 LABELS & TAGS                                        │
│  ├── Créer des labels custom par projet                      │
│  ├── Couleurs personnalisables                               │
│  └── Filtrer par label                                       │
│                                                              │
│  📎 2.5 PIÈCES JOINTES                                       │
│  ├── Upload fichiers sur les tâches                          │
│  ├── Preview images                                          │
│  └── Stockage S3/MinIO                                       │
│                                                              │
│  📧 2.6 NOTIFICATIONS                                        │
│  ├── Notifications in-app (bell icon)                        │
│  ├── Notification quand assigné à une tâche                  │
│  ├── Notification quand mentionné en commentaire             │
│  ├── Notification changement de statut                       │
│  └── Préférences de notification                             │
│                                                              │
└──────────────────────────────────────────────────────────────┘
🌟 PHASE 3 - Advanced Features (Semaines 13-20)
┌──────────────────────────────────────────────────────────────┐
│                    PHASE 3 FEATURES                           │
├──────────────────────────────────────────────────────────────┤
│                                                              │
│  📊 REPORTING & ANALYTICS                                    │
│  ├── Burndown Chart (par sprint)                             │
│  ├── Velocity Chart (historique sprints)                      │
│  ├── Cumulative Flow Diagram                                 │
│  ├── Rapport par membre (charge de travail)                  │
│  └── Export PDF/CSV                                          │
│                                                              │
│  ⏱️ TIME TRACKING                                            │
│  ├── Logger du temps sur une tâche                           │
│  ├── Estimation vs temps réel                                │
│  ├── Rapport temps par projet/membre                         │
│  └── Timer intégré                                           │
│                                                              │
│  🔄 AUTOMATIONS                                              │
│  ├── Règles: "Quand statut = DONE → assigner reviewer"      │
│  ├── Auto-assign basé sur le type de tâche                   │
│  ├── Notifications automatiques sur deadline                 │
│  └── Templates de tâches                                     │
│                                                              │
│  🔗 INTÉGRATIONS                                             │
│  ├── Webhooks (configurable)                                 │
│  ├── Intégration Slack                                       │
│  ├── Intégration GitHub/GitLab                               │
│  │   └── Lier commits/PRs aux tâches                         │
│  └── API publique + documentation                            │
│                                                              │
│  🔐 SÉCURITÉ AVANCÉE                                        │
│  ├── 2FA (TOTP)                                              │
│  ├── SSO (Google, GitHub)                                    │
│  ├── Audit Log complet                                       │
│  └── IP whitelist par organisation                           │
│                                                              │
│  📱 PROGRESSIVE WEB APP                                      │
│  ├── Service Worker                                          │
│  ├── Offline mode (lecture seule)                            │
│  └── Push notifications                                      │
│                                                              │
│  🔄 REAL-TIME                                                │
│  ├── WebSocket pour updates en temps réel                    │
│  ├── Présence (qui regarde quoi)                             │
│  ├── Édition collaborative des descriptions                  │
│  └── Board auto-refresh                                      │
│                                                              │
└──────────────────────────────────────────────────────────────┘
6. User Flows principaux
6.1 Onboarding Flow
┌─────────┐    ┌──────────┐    ┌──────────────┐    ┌───────────────┐
│ Landing  │───▶│ Register │───▶│ Create Org   │───▶│ Invite Team   │
│  Page    │    │  Page    │    │ (name, slug) │    │ (emails)      │
└─────────┘    └──────────┘    └──────────────┘    └───────┬───────┘
                                                           │
                    ┌──────────────────────────────────────┘
                    ▼
              ┌───────────────┐    ┌──────────────┐
              │ Create First  │───▶│  Dashboard   │
              │   Project     │    │   🎉 Ready!   │
              └───────────────┘    └──────────────┘
6.2 Task Lifecycle
                    ┌─────────────┐
                    │  CRÉATION   │
                    │  (Backlog)  │
                    └──────┬──────┘
                           │
                    ┌──────▼──────┐
             ┌──────│   BACKLOG   │──────┐
             │      └──────┬──────┘      │
             │             │             │
      Sprint Planning      │       Direct assign
             │             │             │
      ┌──────▼──────┐     │      ┌──────▼──────┐
      │   SPRINT    │     │      │    TODO     │
      │  (planifié) │     │      └──────┬──────┘
      └──────┬──────┘     │             │
             │             │             │
             ▼             │             ▼
      ┌─────────────┐     │      ┌─────────────┐
      │    TODO     │─────┘      │ IN PROGRESS │
      └──────┬──────┘            └──────┬──────┘
             │                          │
             ▼                          ▼
      ┌─────────────┐            ┌─────────────┐
      │ IN PROGRESS │───────────▶│  IN REVIEW  │
      └─────────────┘            └──────┬──────┘
                                        │
                                        ▼
                                 ┌─────────────┐
                                 │    DONE     │
                                 └─────────────┘
7. API V1 – Conventions

- **Pagination** (listes : tasks, projects, comments, members, etc.) : paramètres `limit` (défaut 20, max 100) et `offset` (défaut 0). Réponse : `{ "items": [...], "total": number }`.
- **Codes HTTP** : 200 OK, 201 Created, 400 Bad Request, 401 Unauthorized, 403 Forbidden, 404 Not Found, 409 Conflict, 422 Unprocessable Entity.
- **Format d’erreur** : `{ "detail": "message", "code": "CODE_OPTIONNEL" }` (ex. `INVALID_SLUG`, `ORG_NOT_FOUND`).
- **Rate limiting** : non exigé pour le MVP ; à prévoir en Phase 2 ou post-MVP.

┌────────────────────────────────────────────────────────────────┐
│                      API V1 ENDPOINTS                          │
├────────────────────────────────────────────────────────────────┤
│                                                                │
│  AUTH                                                          │
│  POST   /api/v1/auth/register                                  │
│  POST   /api/v1/auth/login                                     │
│  POST   /api/v1/auth/refresh                                   │
│  POST   /api/v1/auth/logout                                    │
│  GET    /api/v1/auth/me                                        │
│                                                                │
│  USERS                                                         │
│  GET    /api/v1/users/me                                       │
│  PUT    /api/v1/users/me                                       │
│  PUT    /api/v1/users/me/avatar                                │
│                                                                │
│  ORGANIZATIONS                                                 │
│  POST   /api/v1/organizations                                  │
│  GET    /api/v1/organizations                                  │
│  GET    /api/v1/organizations/:slug                             │
│  PUT    /api/v1/organizations/:id                              │
│  DELETE /api/v1/organizations/:id                              │
│  GET    /api/v1/organizations/:id/members                      │
│  POST   /api/v1/organizations/:id/members/invite               │
│  PUT    /api/v1/organizations/:id/members/:userId/role         │
│  DELETE /api/v1/organizations/:id/members/:userId              │
│                                                                │
│  INVITATIONS (acceptation, MVP)                                │
│  GET    /api/v1/invitations/:token                             │
│  POST   /api/v1/invitations/:token/accept                      │
│                                                                │
│  PROJECTS                                                      │
│  POST   /api/v1/organizations/:orgId/projects                  │
│  GET    /api/v1/organizations/:orgId/projects                  │
│  GET    /api/v1/projects/:id                                   │
│  PUT    /api/v1/projects/:id                                   │
│  DELETE /api/v1/projects/:id                                   │
│                                                                │
│  TASKS                                                         │
│  POST   /api/v1/projects/:projectId/tasks                      │
│  GET    /api/v1/projects/:projectId/tasks                      │
│         ?status=&priority=&limit=20&offset=0&sort=-created_at   │
│  GET    /api/v1/tasks/:id                                      │
│  PUT    /api/v1/tasks/:id                                      │
│  DELETE /api/v1/tasks/:id                                      │
│  PUT    /api/v1/tasks/:id/status                               │
│  PUT    /api/v1/tasks/:id/assign                               │
│  PUT    /api/v1/tasks/:id/position                             │
│                                                                │
│  BOARD                                                         │
│  GET    /api/v1/projects/:projectId/board                      │
│  PUT    /api/v1/projects/:projectId/board/move                 │
│                                                                │
│  COMMENTS                                                      │
│  POST   /api/v1/tasks/:taskId/comments                         │
│  GET    /api/v1/tasks/:taskId/comments                         │
│  PUT    /api/v1/comments/:id                                   │
│  DELETE /api/v1/comments/:id                                   │
│                                                                │
│  TEAMS                                                         │
│  POST   /api/v1/organizations/:orgId/teams                     │
│  GET    /api/v1/organizations/:orgId/teams                     │
│  GET    /api/v1/teams/:id                                      │
│  PUT    /api/v1/teams/:id                                      │
│  POST   /api/v1/teams/:id/members                              │
│  DELETE /api/v1/teams/:id/members/:userId                      │
│                                                                │
│  SPRINTS (Phase 2)                                             │
│  POST   /api/v1/projects/:projectId/sprints                    │
│  GET    /api/v1/projects/:projectId/sprints                    │
│  GET    /api/v1/sprints/:id                                    │
│  PUT    /api/v1/sprints/:id                                    │
│  PUT    /api/v1/sprints/:id/start                              │
│  PUT    /api/v1/sprints/:id/complete                           │
│                                                                │
│  BACKLOG (Phase 2)                                             │
│  GET    /api/v1/projects/:projectId/backlog                    │
│  PUT    /api/v1/projects/:projectId/backlog/prioritize         │
│                                                                │
└────────────────────────────────────────────────────────────────┘

8. SignalStore Architecture
// === auth.store.ts ===

import { signalStore, withState, withMethods, withComputed, patchState } from '@ngrx/signals';

type AuthState = {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
};

const initialState: AuthState = {
  user: null,
  accessToken: null,
  isAuthenticated: false,
  loading: false,
  error: null,
};

export const AuthStore = signalStore(
  { providedIn: 'root' },
  withState(initialState),
  withComputed((store) => ({
    userFullName: computed(() => {
      const user = store.user();
      return user ? `${user.firstName} ${user.lastName}` : '';
    }),
    userRole: computed(() => store.user()?.role ?? null),
    isAdmin: computed(() => store.user()?.role === 'ADMIN'),
    isManager: computed(() => ['ADMIN', 'MANAGER'].includes(store.user()?.role ?? '')),
  })),
  withMethods((store, authService = inject(AuthService)) => ({
    async login(credentials: LoginRequest): Promise<void> {
      patchState(store, { loading: true, error: null });
      try {
        const response = await firstValueFrom(authService.login(credentials));
        patchState(store, {
          user: response.user,
          accessToken: response.accessToken,
          isAuthenticated: true,
          loading: false,
        });
      } catch (error) {
        patchState(store, { loading: false, error: 'Login failed' });
      }
    },
    logout(): void {
      patchState(store, initialState);
    },
  }))
);


// === task.store.ts ===

type TaskState = {
  tasks: Task[];
  selectedTask: Task | null;
  filters: TaskFilters;
  loading: boolean;
  boardView: Record<TaskStatus, Task[]>;
};

export const TaskStore = signalStore(
  withState<TaskState>({ ... }),
  withComputed((store) => ({
    filteredTasks: computed(() => {
      const tasks = store.tasks();
      const filters = store.filters();
      return tasks.filter(task => {
        if (filters.status && task.status !== filters.status) return false;
        if (filters.priority && task.priority !== filters.priority) return false;
        if (filters.assigneeId && task.assigneeId !== filters.assigneeId) return false;
        return true;
      });
    }),
    tasksByStatus: computed(() => {
      const tasks = store.tasks();
      return {
        TODO: tasks.filter(t => t.status === 'TODO'),
        IN_PROGRESS: tasks.filter(t => t.status === 'IN_PROGRESS'),
        IN_REVIEW: tasks.filter(t => t.status === 'IN_REVIEW'),
        DONE: tasks.filter(t => t.status === 'DONE'),
      };
    }),
    totalTasks: computed(() => store.tasks().length),
    completedTasks: computed(() =>
      store.tasks().filter(t => t.status === 'DONE').length
    ),
  })),
  withMethods((store, taskService = inject(TaskService)) => ({
    async loadTasks(projectId: string) { ... },
    async createTask(task: CreateTaskRequest) { ... },
    async updateTaskStatus(taskId: string, status: TaskStatus) { ... },
    async moveTask(taskId: string, status: TaskStatus, position: number) { ... },
    setFilters(filters: Partial<TaskFilters>) { ... },
  }))
);

9. i18n Structure (Transloco)
// assets/i18n/fr.json
{
  "common": {
    "save": "Enregistrer",
    "cancel": "Annuler",
    "delete": "Supprimer",
    "edit": "Modifier",
    "create": "Créer",
    "search": "Rechercher...",
    "loading": "Chargement...",
    "noResults": "Aucun résultat",
    "confirm": "Confirmer",
    "back": "Retour"
  },
  "auth": {
    "login": {
      "title": "Connexion",
      "email": "Adresse e-mail",
      "password": "Mot de passe",
      "submit": "Se connecter",
      "forgotPassword": "Mot de passe oublié ?",
      "noAccount": "Pas encore de compte ?",
      "signUp": "S'inscrire",
      "errors": {
        "invalidCredentials": "Email ou mot de passe incorrect",
        "accountDisabled": "Ce compte a été désactivé"
      }
    },
    "register": {
      "title": "Créer un compte",
      "firstName": "Prénom",
      "lastName": "Nom",
      "email": "Adresse e-mail",
      "password": "Mot de passe",
      "confirmPassword": "Confirmer le mot de passe",
      "submit": "Créer mon compte",
      "hasAccount": "Déjà un compte ?",
      "signIn": "Se connecter"
    }
  },
  "landing": {
    "hero": {
      "title": "Gérez vos projets avec simplicité et puissance",
      "subtitle": "La puissance de Jira, la simplicité de Trello. Conçu pour les équipes modernes de 2 à 50 personnes.",
      "cta": "Commencer gratuitement",
      "secondaryCta": "Voir la démo"
    },
    "features": {
      "title": "Tout ce dont votre équipe a besoin",
      "kanban": {
        "title": "Board Kanban",
        "description": "Visualisez votre workflow avec des tableaux intuitifs et du drag & drop."
      },
      "backlog": {
        "title": "Backlog & Sprints",
        "description": "Planifiez vos sprints et priorisez votre backlog comme un pro."
      },
      "teams": {
        "title": "Gestion d'équipe",
        "description": "Organisez vos équipes, assignez des rôles et collaborez efficacement."
      }
    }
  },
  "nav": {
    "dashboard": "Tableau de bord",
    "projects": "Projets",
    "board": "Board",
    "backlog": "Backlog",
    "teams": "Équipes",
    "settings": "Paramètres",
    "myTasks": "Mes tâches"
  },
  "organization": {
    "create": {
      "title": "Créer votre organisation",
      "name": "Nom de l'organisation",
      "slug": "Identifiant unique",
      "description": "Description"
    },
    "members": {
      "title": "Membres",
      "invite": "Inviter un membre",
      "role": {
        "ADMIN": "Administrateur",
        "MANAGER": "Manager",
        "MEMBER": "Membre"
      }
    }
  },
  "project": {
    "create": "Nouveau projet",
    "name": "Nom du projet",
    "key": "Clé du projet",
    "keyHelp": "Identifiant court (ex: TFP, WEB). Utilisé pour les clés de tâches.",
    "lead": "Responsable",
    "status": {
      "ACTIVE": "Actif",
      "ARCHIVED": "Archivé"
    }
  },
  "task": {
    "create": "Nouvelle tâche",
    "title": "Titre",
    "description": "Description",
    "type": {
      "STORY": "Story",
      "TASK": "Tâche",
      "BUG": "Bug",
      "EPIC": "Epic"
    },
    "status": {
      "TODO": "À faire",
      "IN_PROGRESS": "En cours",
      "IN_REVIEW": "En revue",
      "DONE": "Terminé"
    },
    "priority": {
      "CRITICAL": "Critique",
      "HIGH": "Haute",
      "MEDIUM": "Moyenne",
      "LOW": "Basse"
    },
    "assignee": "Assigné à",
    "reporter": "Rapporteur",
    "storyPoints": "Points de story",
    "dueDate": "Date d'échéance",
    "labels": "Labels",
    "comments": "Commentaires",
    "activity": "Activité",
    "addComment": "Ajouter un commentaire..."
  },
  "sprint": {
    "create": "Nouveau sprint",
    "name": "Nom du sprint",
    "goal": "Objectif du sprint",
    "start": "Démarrer le sprint",
    "complete": "Terminer le sprint",
    "status": {
      "PLANNING": "Planification",
      "ACTIVE": "Actif",
      "COMPLETED": "Terminé"
    }
  },
  "dashboard": {
    "welcome": "Bienvenue, {{name}} 👋",
    "myTasks": "Mes tâches",
    "recentActivity": "Activité récente",
    "stats": {
      "totalTasks": "Total tâches",
      "inProgress": "En cours",
      "completed": "Terminées",
      "overdue": "En retard"
    }
  }
}
10. Écrans UI principaux (Wireframes textuels)
10.1 Landing Page
┌─────────────────────────────────────────────────────────────────┐
│  🔷 TaskFlow Pro              Features  Pricing  │ Login │ CTA │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│           Gérez vos projets avec                                │
│           simplicité et puissance                               │
│                                                                 │
│    La puissance de Jira, la simplicité de Trello.               │
│    Conçu pour les équipes modernes.                             │
│                                                                 │
│    [ Commencer gratuitement ]    [ Voir la démo ]               │
│                                                                 │
│    ┌──────────────────────────────────────────────┐             │
│    │         📸 Screenshot du Board Kanban         │             │
│    └──────────────────────────────────────────────┘             │
│                                                                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│    Tout ce dont votre équipe a besoin                           │
│                                                                 │
│    ┌──────────┐   ┌──────────┐   ┌──────────┐   ┌──────────┐  │
│    │📋 Kanban │   │📝 Backlog│   │👥 Teams  │   │📊 Reports│  │
│    │Board     │   │& Sprints │   │          │   │          │  │
│    │          │   │          │   │          │   │          │  │
│    └──────────┘   └──────────┘   └──────────┘   └──────────┘  │
│                                                                 │
├─────────────────────────────────────────────────────────────────┤
│  Footer   │  Links  │  Social  │  © 2025 TaskFlow Pro          │
└─────────────────────────────────────────────────────────────────┘

10.2 App Layout + Board Kanban
┌────────────────────────────────────────────────────────────────────┐
│  🔷 TaskFlow Pro     🔍 Search (Cmd+K)     🔔  🌐FR  👤 John D  │
├─────────┬──────────────────────────────────────────────────────────┤
│         │  📁 Projet Alpha  ▸  Board                     [+ Tâche]│
│ 🏠 Home │──────────────────────────────────────────────────────────│
│         │                                                          │
│ 📊 Dash │  ┌─ TODO (4) ──┐  ┌─ EN COURS (3)┐  ┌─ REVIEW (1)──┐  │
│         │  │              │  │               │  │               │  │
│ PROJETS │  │ ┌──────────┐ │  │ ┌───────────┐ │  │ ┌───────────┐ │  │
│ ├ Alpha │  │ │ TFP-12   │ │  │ │ TFP-8     │ │  │ │ TFP-5     │ │  │
│ ├ Beta  │  │ │ Fix login │ │  │ │ Dashboard │ │  │ │ API users │ │  │
│ └ Gamma │  │ │ 🔴 High  │ │  │ │ 🟡 Med   │ │  │ │ 🟢 Low   │ │  │
│         │  │ │ 👤 Alice  │ │  │ │ 👤 Bob    │ │  │ │ 👤 Carol  │ │  │
│ 📋Board │  │ └──────────┘ │  │ └───────────┘ │  │ └───────────┘ │  │
│ 📝Backlog│  │              │  │               │  │               │  │
│ 📈Sprint│  │ ┌──────────┐ │  │ ┌───────────┐ │  └───────────────┘  │
│         │  │ │ TFP-15   │ │  │ │ TFP-11    │ │                     │
│ 👥Teams │  │ │ Add i18n │ │  │ │ Task CRUD │ │  ┌─ DONE (8) ────┐  │
│         │  │ │ 🟡 Med   │ │  │ │ 🔴 High  │ │  │               │  │
│ ⚙️ Param │  │ │ 👤 --    │ │  │ │ 👤 Alice  │ │  │ ┌───────────┐ │  │
│         │  │ └──────────┘ │  │ └───────────┘ │  │ │ TFP-1     │ │  │
│         │  │              │  │               │  │ │ Setup     │ │  │
│         │  └──────────────┘  └───────────────┘  │ │ ✅ Done   │ │  │
│         │                                        │ └───────────┘ │  │
│         │                                        └───────────────┘  │
└─────────┴──────────────────────────────────────────────────────────┘

10.3 Backlog View (Style Jira)
┌────────────────────────────────────────────────────────────────────┐
│  📁 Projet Alpha  ▸  Backlog                                      │
├────────────────────────────────────────────────────────────────────┤
│                                                                    │
│  ┌─ 🏃 Sprint 3 (Actif) ─── 15 Jan - 29 Jan ─── 8/13 SP ──────┐ │
│  │                                                                │ │
│  │  ☐ TFP-18  🟦 Story   Dashboard charts       🟡Med  👤Bob 3SP│ │
│  │  ☐ TFP-19  🟩 Task    API endpoint users      🔴High 👤Ali 2SP│ │
│  │  ☐ TFP-20  🟥 Bug     Login redirect broken   🔴Crit 👤Car 1SP│ │
│  │  ☐ TFP-21  🟦 Story   User profile page       🟡Med  👤--  5SP│ │
│  │  ☐ TFP-22  🟩 Task    Add unit tests          🟢Low  👤Bob 2SP│ │
│  │                                                                │ │
│  └────────────────────────────────── [▶ Complete Sprint] ─────────┘ │
│                                                                    │
│  ┌─ 📋 Sprint 4 (Planning) ──────────────────────── 0 SP ───────┐ │
│  │                                                                │ │
│  │  (vide - glissez des items du backlog ici)                     │ │
│  │                                                                │ │
│  └──────────────────────────────────── [▶ Start Sprint] ──────────┘ │
│                                                                    │
│  ┌─ 📝 Backlog ───────────────────────────── 12 items ───────────┐ │
│  │                                                                │ │
│  │  ☐ TFP-25  🟦 Story   Notification system     🟡Med  👤--  8SP│ │
│  │  ☐ TFP-26  🟦 Story   File attachments        🟡Med  👤--  5SP│ │
│  │  ☐ TFP-27  🟩 Task    Refactor auth service   🟢Low  👤--  3SP│ │
│  │  ☐ TFP-28  🟥 Bug     Avatar upload fails     🟡Med  👤--  2SP│ │
│  │  ☐ TFP-29  🟦 Story   Search functionality    🔴High 👤--  5SP│ │
│  │  ... (7 more items)                                            │ │
│  │                                                                │ │
│  │  [+ Créer une tâche]                                           │ │
│  └────────────────────────────────────────────────────────────────┘ │
│                                                                    │
└────────────────────────────────────────────────────────────────────┘

11. Roadmap Visuelle
     Sem 1-2      Sem 3-4      Sem 5-6      Sem 7-9     Sem 10-12    Sem 13+
    ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐
    │ Sprint 1│  │ Sprint 2│  │ Sprint 3│  │ Sprint 4│  │ Sprint 5│  │Sprint 6+│
    │         │  │         │  │         │  │         │  │         │  │         │
    │ Auth    │  │ Projects│  │ Kanban  │  │ Backlog │  │ Notifs  │  │Analytics│
    │ Org     │  │ Tasks   │  │ D&D     │  │ Sprints │  │ Labels  │  │Time     │
    │ Landing │  │ Comments│  │ Teams   │  │ Epics   │  │ Files   │  │Tracking │
    │ Setup   │  │ Filters │  │ Invite  │  │ Search  │  │         │  │Automate │
    │         │  │         │  │ Dash    │  │         │  │         │  │Integr.  │
    └────┬────┘  └────┬────┘  └────┬────┘  └────┬────┘  └────┬────┘  └────┬────┘
         │            │            │            │            │            │
         ▼            ▼            ▼            ▼            ▼            ▼
    ┌─────────────────────────┐ ┌───────────────────────┐ ┌──────────────────┐
    │     🎯 MVP RELEASE      │ │  🚀 V1.0 RELEASE     │ │  🌟 V2.0         │
    │     Semaine 6           │ │  Semaine 12           │ │  Semaine 20      │
    └─────────────────────────┘ └───────────────────────┘ └──────────────────┘

12. Métriques de succès MVP
┌─────────────────────────────────────────────────────────────┐
│                    KPIs MVP                                  │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  📊 TECHNIQUE                                               │
│  ├── Temps de chargement initial < 2s                       │
│  ├── API response time p95 < 200ms                          │
│  ├── Test coverage > 80%                                    │
│  └── Zero downtime deployment                               │
│                                                             │
│  👥 USAGE                                                   │
│  ├── Onboarding completion > 70%                            │
│  ├── Daily Active Users / Weekly Active Users > 60%         │
│  ├── Tâches créées par utilisateur/semaine > 5              │
│  └── Rétention J7 > 40%                                    │
│                                                             │
│  💡 QUALITÉ                                                 │
│  ├── NPS > 30                                               │
│  ├── Tickets support < 5/semaine                            │
│  └── Bug critique en prod = 0                               │
│                                                             │
└─────────────────────────────────────────────────────────────┘

12.1 Exigences non fonctionnelles (NFR)
- **Health check** : endpoint `GET /health` (ou `/api/health`) pour sonde K8s/load balancer.
- **Accessibilité** : écrans principaux MVP conformes WCAG 2.1 niveau A.
- **CORS** : politique stricte en prod (origines autorisées uniquement) ; validation des entrées côté API (Pydantic) et côté front (validators).

13. Résumé exécutif
┌──────────────────────────────────────────────────────────────────┐
│                                                                  │
│   🎯 MVP (6 semaines)                                           │
│   ═══════════════════                                            │
│   Auth + Org + Projects + Tasks + Kanban Board + Teams           │
│   Landing Page + i18n (FR/EN) + Dark Mode                        │
│                                                                  │
│   🚀 V1.0 (12 semaines)                                         │
│   ════════════════════                                           │
│   + Backlog + Sprints + Epics + Labels + Search                  │
│   + File Attachments + Notifications                             │
│                                                                  │
│   🌟 V2.0 (20 semaines)                                         │
│   ════════════════════                                           │
│   + Analytics + Time Tracking + Automations                      │
│   + Integrations (Slack, GitHub) + Real-time + PWA               │
│                                                                  │
│   Stack: Angular 21 (SignalStore + Transloco) + FastAPI + PG     │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘

