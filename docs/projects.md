## PRD – Gestion de projets, backlog et sprints

### Checkpoint reprise dev (mai 2026)

Ce document decrit la cible fonctionnelle. Pour la reprise immediate:

- les ecrans backlog, board, ticket detail et rapports sont deja branches;
- les endpoints reels peuvent differer des exemples "metier" du PRD;
- la reference API a utiliser en implementation est `/docs` + `backend/app/api/v1/`.

Statut pratique:

- ✅ Base fonctionnelle en place (projets, backlog, sprints, tickets, board, rapports)
- ✅ Flux invitation/acceptation operationnel
- ⏳ Reste a consolider: UX backlog/sprint, cloture sprint, tests composants/E2E

### 1. Contexte & problème

TaskFlow Pro doit offrir une expérience type Jira pour la gestion de projets agiles :

- création d’un projet avec backlog,
- gestion des sprints,
- tableau Kanban,
- rapports (burndown, vélocité, CFD).

Le cœur de l’UX est déjà en place dans l’app (backlog façon Jira, board, rapports). Ce PRD sert à **figer le comportement attendu** pour pouvoir itérer proprement (nouveaux champs, règles métier, permissions…).

### 2. Objectifs

- **Produit**
  - Créer et configurer un projet (nom, clé, organisation, équipe).
  - Gérer un backlog priorisé de tickets (issues).
  - Planifier des sprints à partir du backlog.
  - Visualiser l’avancement via un board Kanban et des rapports.
- **UX**
  - UI proche de Jira / Linear, fluide, sans rechargement complet.
  - Navigation claire entre **Backlog / Tableau / Rapports / Objectifs**.

### 3. Portée (cette itération)

- Définition des modèles principaux : `Project`, `Sprint`, `Ticket` (vue fonctionnelle, pas technique).
- Description détaillée des écrans actuels :
  - Dashboard projet (onglets Backlog, Tableau, Rapports, Objectifs).
  - Page Board de sprint (`/app/projects/:projectId/sprints/:sprintId`).
  - Page création de ticket type Jira.
- Règles métier minimales :
  - cycle de vie d’un ticket (statuts),
  - règles d’affectation aux sprints,
  - relations ticket ↔ sprint ↔ projet.

(Hors scope : permissions fines, SLA, dépendances entre tickets, automatisations.) 

### 4. Personas & cas d’usage

- **Chef de projet / Product Owner**
  - Crée un projet, gère backlog et sprints.
- **Membre d’équipe**
  - Consulte le backlog, prend des tickets, met à jour les statuts.

### 5. Flows fonctionnels

1. **Création d’un projet**
   1. L’utilisateur va sur `/app/projects`.
   2. Il ouvre le formulaire de création.
   3. Il renseigne :
      - `name` (ex. *TaskFlow v1*),
      - `key` (ex. `TFP`),
      - description optionnelle.
   4. Le backend crée un `Project` avec `is_archived = false`, lié à l’utilisateur comme `owner_id`.
   5. Le projet apparaît dans la liste et devient accessible via `/app/projects/:projectId`.

2. **Backlog Jira-like – création / édition de ticket**
   1. Depuis `/app/projects/:projectId` onglet **Backlog**, l’utilisateur voit :
      - un bloc *Sprint actif* (si un sprint `ACTIVE` existe pour le projet),
      - un bloc **Backlog** listant tous les tickets du projet non affectés à un sprint (`sprint_id = null`).
   2. Il clique sur « Créer un ticket » → redirection vers `/app/projects/:projectId/tickets/new` avec un formulaire détaillé.
   3. Après soumission, le backend crée un `Ticket` avec :
      - `project_id` du projet courant,
      - `type`, `priority`, `title`, `description`, `story_points`, `due_date`,
      - `status = TODO`, `sprint_id = null`, `position` défini pour l’ordre du backlog.
   4. Le ticket apparaît dans le backlog Jira-like avec :
      - clé `key` du ticket (ex. `TFP-12`),
      - priorité, story points, type, etc.
   5. Depuis le backlog ou le sprint actif, un clic sur une ligne ouvre le **détail du ticket** (panneau latéral) permettant l’édition, y compris l’affectation à un sprint.

3. **Planification de sprint**
   1. Dans l’onglet **Backlog**, l’utilisateur clique sur « Créer un sprint ».
   2. Le backend crée un `Sprint` pour ce projet avec :
      - `status = PLANNED`,
      - `order` calculé pour être placé après les sprints existants,
      - `name` et `goal` éventuellement vides (MVP).
   3. L’utilisateur peut ensuite, via le panneau de détail d’un ticket, affecter ce ticket à un sprint (`sprint_id` mis à jour).
   4. Le store met à jour en temps réel :
      - la liste `backlogTickets` (tickets sans sprint),
      - la liste `sprintTickets` (tickets du sprint sélectionné).

4. **Exécution d’un sprint – board Kanban**
   1. Depuis le dashboard projet, onglet **Tableau**, l’utilisateur sélectionne un sprint (ou l’app sélectionne automatiquement le sprint actif).
   2. Le composant `app-sprint-board` affiche les tickets de ce sprint répartis par `status` dans 4 colonnes :
      - `TODO`,
      - `IN_PROGRESS`,
      - `IN_REVIEW`,
      - `DONE`.
   3. L’utilisateur peut déplacer un ticket par drag & drop d’une colonne à l’autre → cela envoie un `updateTicket` avec un nouveau `status`.
   4. Les compteurs par colonne et les cartes se mettent à jour instantanément.

5. **Consultation des rapports**
   1. Dans l’onglet **Rapports** du dashboard projet, l’utilisateur voit 3 cartes :
      - Burndown,
      - Vélocité,
      - Cumulative Flow.
   2. Chaque carte contient un titre, un court texte d’aide et un bouton « Voir le rapport » (MVP : non encore relié à une page de détail).
   3. Le backend expose déjà des structures de données pour :
      - `BurndownPoint` (`date`, `remaining_story_points`),
      - `SprintVelocityPoint` (`sprint_id`, `sprint_name`, `completed_story_points`, `total_story_points`),
      qui seront branchées ultérieurement sur ces rapports.

### 6. Spécifications fonctionnelles

#### 6.1. Projet (`Project`)

- `name` : nom du projet (obligatoire, max 255).
- `key` : clé courte unique (ex. `TFP`), utilisée dans les clés de tickets (ex. `TFP-12`).
- `description` : texte libre optionnel.
- `is_archived` : booléen pour masquer les projets inactifs.
- `owner_id` : utilisateur propriétaire du projet.
- `org_id` : organisation à laquelle le projet est rattaché (optionnel).

Contraintes :
- `key` unique globale.
- `is_archived = true` devrait empêcher la création de nouveaux tickets (règle métier future).

#### 6.2. Sprint (`Sprint`)

- `project_id` : projet parent (obligatoire).
- `name` : nom du sprint (obligatoire).
- `goal` : objectif du sprint (optionnel).
- `status` : `PLANNED | ACTIVE | COMPLETED`.
- `start_date`, `end_date` : dates optionnelles de début et fin.
- `order` : entier pour ordonner les sprints d’un projet.

Règles :
- Un sprint est toujours rattaché à un seul projet.
- Objectif produit : **au plus un sprint `ACTIVE` par projet**.
- Les tickets d’un sprint doivent avoir le même `project_id` que le sprint.

#### 6.3. Ticket (`Ticket`)

Références :
- `project_id` (obligatoire),
- `sprint_id` (optionnel, `null` = backlog),
- `epic_id` (optionnel),
- `parent_ticket_id` (optionnel pour sous‑tâches).

Contenu & structure :
- `key` (ex. `TFP-12`), `title`, `description`.

Typage & priorité :
- `type` : `EPIC | STORY | TASK | BUG | SUBTASK` (défaut `TASK`).
- `status` : `TODO | IN_PROGRESS | IN_REVIEW | DONE` (défaut `TODO`).
- `priority` : `HIGHEST | HIGH | MEDIUM | LOW | LOWEST` (défaut `MEDIUM`).
- `story_points` : estimation optionnelle.

Affectation & dates :
- `assignee_id`, `reporter_id`, `due_date`.

Ordre :
- `position` gère l’ordre dans le backlog ou la colonne.

Règles :
- Un ticket appartient toujours à un projet.
- Changer de sprint = MAJ de `sprint_id`.
- Changer de colonne Kanban = MAJ de `status` uniquement.
### 7. Spécifications techniques (haut niveau, à lier au code existant)

- **Backend FastAPI** (namespace `/api/v1/`) :
  - `projects` : création et listing de projets (`ProjectCreate`, `ProjectResponse`).
  - `sprints` : création / mise à jour de sprints, calcul burndown & vélocité (`SprintResponse`, `BurndownPoint`, `SprintVelocityPoint`).
  - `tickets` : création, mise à jour, chargement du backlog et des tickets de sprint (`TicketCreate`, `TicketUpdate`, `TicketResponse`).
- **Frontend Angular** :
  - `ProjectDashboardComponent` : shell projet avec onglets Backlog / Tableau / Rapports / Objectifs.
  - `ProjectBacklogJiraPageComponent` : backlog Jira-like + sprint actif + panneau de détail ticket.
  - `SprintBoardPageComponent` + `SprintBoardComponent` : board Kanban pour un sprint donné.
  - `TicketCreateJiraPageComponent` : page de création d’un ticket façon Jira.
  - `TicketDetailComponent` : panneau latéral pour consultation / édition / affectation aux sprints.

### 8. Statut d’implémentation (à maintenir à jour)

- ✅ Backlog Jira-like + détail / édition ticket.
- ✅ Board de sprint full-width.
- ✅ Page création de ticket.
- ✅ Rapports (UI + endpoints burndown/velocity/CFD branchés).
- ✅ Invitation + acceptation sécurisée (token + expiration).
- ⏳ Points durs restants : UX de sélection sprint backlog, workflow de clôture sprint, couverture tests composants et E2E.

