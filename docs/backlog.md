User Stories - TaskFlow (Module Backlog & Sprints)

## Etat reel du projet (checkpoint mai 2026)

Cette page contient la cible produit (user stories). Pour reprendre les devs rapidement,
voici l'etat observe dans le code actuel.

### Deja implemente (verifie)

- Backlog Jira-like avec filtres et quick-create (redirection creation detaillee)
- Affectation ticket -> sprint via mise a jour `sprint_id`
- Board sprint Kanban avec drag and drop entre statuts
- Rapports burndown / velocity / CFD (API + composants)
- Ticket detail (panneau) et edition
- Stores principaux avec cache TTL (`lastFetched`)
- Tests unitaires stores: `ProjectStore`, `SprintStore`, `TicketStore`

### Partiellement implemente / a finaliser

- Dropdown backlog: la valeur selectionnee du sprint n'est pas encore affichee de facon fiable
- Feedback utilisateur: service Toast present, couverture des cas metier encore incomplete
- Gestion sprint "complete": creation/update presentes, workflow de cloture a enrichir
- Couverture tests composants et E2E encore insuffisante

### Source de verite technique

- API runtime: `/docs` (OpenAPI)
- Routeurs backend: `backend/app/api/v1/`
- Ecrans front: `frontend/src/app/features/app/pages/`

📋 EPIC 1 : Gestion de Projet
US-1.1 : Accéder à un projet
En tant qu'utilisateur,
Je veux cliquer sur un projet depuis la liste des projets,
Afin d'accéder à son tableau de bord (Dashboard projet).

✅ Critères d'acceptation :
- Je vois le nom du projet, sa description, la clé du projet (ex: TF-xxx)
- Je vois un menu latéral avec : Dashboard, Backlog, Board, Sprints, Paramètres
- Je vois un résumé : nombre de tickets, sprint actif, membres
US-1.2 : Créer un projet
En tant qu'utilisateur,
Je veux créer un nouveau projet,
Afin d'organiser mes tâches par projet.

✅ Critères d'acceptation :
- Je renseigne : nom, clé (ex: "TASK"), description, type (Scrum/Kanban)
- Une clé unique est générée automatiquement si non renseignée
- Je suis redirigé vers le dashboard du projet après création
- Je deviens automatiquement admin/owner du projet
US-1.3 : Inviter des membres au projet
En tant qu'admin du projet,
Je veux inviter des membres à rejoindre le projet,
Afin qu'ils puissent collaborer sur les tickets.

✅ Critères d'acceptation :
- Je peux rechercher un utilisateur par email ou nom
- Je peux assigner un rôle : Admin, Membre, Viewer
- L'utilisateur invité reçoit une notification
- Je peux retirer un membre du projet
📋 EPIC 2 : Backlog
US-2.1 : Voir le backlog du projet
En tant que membre du projet,
Je veux accéder au backlog,
Afin de voir tous les tickets non assignés à un sprint.

✅ Critères d'acceptation :
- Je vois la liste de tous les tickets sans sprint (backlog)
- Les tickets sont ordonnés par priorité (drag & drop possible)
- Je vois pour chaque ticket : clé, titre, type, priorité, assigné, story points
- Je vois le nombre total de tickets et la somme des story points
- Je peux filtrer par : type, priorité, assigné, label
US-2.2 : Créer un ticket depuis le backlog
En tant que membre du projet,
Je veux créer un ticket directement depuis le backlog,
Afin d'ajouter rapidement une tâche à traiter.

✅ Critères d'acceptation :
- Création rapide : je tape juste le titre et appuie sur Entrée
- La clé est auto-générée (ex: TASK-1, TASK-2...)
- Le ticket est ajouté en bas du backlog par défaut
- Le type par défaut est "Task"
- Le statut par défaut est "To Do"
US-2.3 : Créer un ticket avec détails complets
En tant que membre du projet,
Je veux ouvrir un formulaire complet de création de ticket,
Afin de renseigner toutes les informations nécessaires.

✅ Critères d'acceptation :
- Champs disponibles :
  - Titre (obligatoire)
  - Description (éditeur rich text / markdown)
  - Type : Epic, Story, Task, Bug, Sub-task
  - Priorité : Highest, High, Medium, Low, Lowest
  - Assigné (membre du projet)
  - Rapporteur (auto = créateur)
  - Story Points (estimation)
  - Labels / Tags
  - Sprint (optionnel, sinon → backlog)
  - Date d'échéance
  - Pièces jointes
- Le ticket reçoit une clé unique auto-incrémentée
US-2.4 : Réorganiser le backlog
En tant que membre du projet,
Je veux réorganiser les tickets du backlog par drag & drop,
Afin de prioriser les éléments les plus importants en haut.

✅ Critères d'acceptation :
- Je peux glisser-déposer un ticket pour changer son ordre
- L'ordre est persisté en base de données
- Je peux déplacer un ticket du backlog vers un sprint par drag & drop
- Je peux déplacer un ticket d'un sprint vers le backlog
US-2.5 : Rechercher et filtrer dans le backlog
En tant que membre du projet,
Je veux rechercher et filtrer les tickets du backlog,
Afin de trouver rapidement un ticket spécifique.

✅ Critères d'acceptation :
- Barre de recherche par titre ou clé du ticket
- Filtres combinables : type, priorité, assigné, label, statut
- Les filtres sont appliqués en temps réel
- Je peux sauvegarder mes filtres favoris
📋 EPIC 3 : Gestion des Sprints
US-3.1 : Créer un sprint
En tant que Scrum Master / Admin du projet,
Je veux créer un nouveau sprint,
Afin de planifier une itération de travail.

✅ Critères d'acceptation :
- Le sprint reçoit un nom par défaut (ex: "Sprint 1", "Sprint 2"...)
- Je peux renommer le sprint
- Le sprint est créé avec le statut "À planifier" (non démarré)
- Le sprint apparaît au-dessus du backlog
- Je peux définir un objectif de sprint (sprint goal)
US-3.2 : Planifier un sprint (Sprint Planning)
En tant que membre du projet,
Je veux ajouter des tickets du backlog dans un sprint,
Afin de définir le périmètre de l'itération.

✅ Critères d'acceptation :
- Je peux drag & drop des tickets du backlog vers le sprint
- Je peux cliquer-droit → "Déplacer vers Sprint X"
- Je peux sélectionner plusieurs tickets et les déplacer en masse
- Je vois la somme des story points du sprint en temps réel
- Je peux retirer un ticket du sprint (retour au backlog)
US-3.3 : Démarrer un sprint
En tant que Scrum Master / Admin du projet,
Je veux démarrer un sprint,
Afin de lancer l'itération de travail.

✅ Critères d'acceptation :
- Je définis : date de début, date de fin (durée par défaut : 2 semaines)
- Je peux modifier le nom et l'objectif du sprint
- Un seul sprint peut être actif à la fois
- Le sprint passe au statut "En cours"
- Les tickets du sprint apparaissent sur le Board (Kanban)
- Un message d'alerte si le sprint ne contient aucun ticket
US-3.4 : Voir le sprint actif
En tant que membre du projet,
Je veux voir le sprint en cours,
Afin de suivre l'avancement de l'itération.

✅ Critères d'acceptation :
- Je vois les tickets du sprint groupés par statut
- Je vois le temps restant (ex: "5 jours restants")
- Je vois la progression (X tickets terminés sur Y)
- Je vois le burndown chart (optionnel mais recommandé)
- Je vois le sprint goal
US-3.5 : Terminer un sprint
En tant que Scrum Master / Admin du projet,
Je veux terminer (clôturer) un sprint,
Afin de finaliser l'itération et gérer les tickets restants.

✅ Critères d'acceptation :
- Je vois un résumé : tickets terminés vs non terminés
- Pour les tickets non terminés, je choisis :
  - Déplacer vers le prochain sprint
  - Remettre dans le backlog
- Le sprint passe au statut "Terminé"
- Un rapport de sprint est généré (vélocité, story points complétés)
- Je peux consulter l'historique des sprints terminés
US-3.6 : Supprimer un sprint
En tant qu'Admin du projet,
Je veux supprimer un sprint non démarré,
Afin de nettoyer les sprints inutiles.

✅ Critères d'acceptation :
- Seuls les sprints "À planifier" peuvent être supprimés
- Les tickets du sprint sont remis dans le backlog
- Une confirmation est demandée avant suppression
- Un sprint "En cours" ne peut PAS être supprimé (il doit être terminé)
📋 EPIC 4 : Gestion des Tickets (Détails)
US-4.1 : Voir le détail d'un ticket
En tant que membre du projet,
Je veux cliquer sur un ticket pour voir ses détails,
Afin de consulter toutes les informations du ticket.

✅ Critères d'acceptation :
- Vue modale ou page dédiée
- Je vois : clé, titre, description, type, statut, priorité
- Je vois : assigné, rapporteur, sprint, story points, labels
- Je vois : dates de création/modification, date d'échéance
- Je vois les sous-tâches (sub-tasks)
- Je vois l'historique des modifications (activity log)
- Je vois les commentaires
- Je vois les pièces jointes
US-4.2 : Modifier un ticket
En tant que membre du projet,
Je veux modifier les champs d'un ticket,
Afin de mettre à jour ses informations.

✅ Critères d'acceptation :
- Tous les champs sont éditables inline (clic pour éditer)
- La description supporte le markdown / rich text
- Le changement de statut est possible via un dropdown
- Chaque modification est enregistrée dans l'activity log
- Les modifications sont sauvegardées automatiquement
US-4.3 : Changer le statut d'un ticket
En tant que membre du projet,
Je veux changer le statut d'un ticket,
Afin de refléter sa progression.

✅ Critères d'acceptation :
- Statuts par défaut : To Do → In Progress → In Review → Done
- Je peux changer le statut via drag & drop sur le Board
- Je peux changer le statut via un dropdown dans le détail du ticket
- La transition est enregistrée avec timestamp dans l'historique
- Les statuts sont personnalisables au niveau du projet (US future)
US-4.4 : Commenter un ticket
En tant que membre du projet,
Je veux ajouter des commentaires sur un ticket,
Afin de communiquer avec l'équipe sur ce ticket.

✅ Critères d'acceptation :
- Je peux écrire un commentaire (supporte le markdown)
- Je peux mentionner un membre avec @nom
- Je peux modifier/supprimer mes propres commentaires
- Les commentaires sont affichés du plus récent au plus ancien
- Les membres mentionnés reçoivent une notification
US-4.5 : Créer des sous-tâches
En tant que membre du projet,
Je veux créer des sous-tâches sur un ticket,
Afin de découper le travail en étapes plus petites.

✅ Critères d'acceptation :
- Je peux ajouter des sous-tâches (checklist) depuis le détail du ticket
- Chaque sous-tâche a : titre, statut (To Do/Done), assigné
- Je vois la progression (ex: 3/5 complétées)
- Les sous-tâches peuvent être des tickets à part entière (type Sub-task)
US-4.6 : Lier des tickets entre eux
En tant que membre du projet,
Je veux lier des tickets entre eux,
Afin de tracer les dépendances et relations.

✅ Critères d'acceptation :
- Types de liens : "bloqué par", "bloque", "lié à", "dupliqué par"
- Je peux rechercher un ticket par clé ou titre pour le lier
- Les liens sont visibles dans le détail des deux tickets liés
- Je peux supprimer un lien
US-4.7 : Ajouter des pièces jointes
En tant que membre du projet,
Je veux ajouter des fichiers à un ticket,
Afin de partager des documents, captures d'écran, etc.

✅ Critères d'acceptation :
- Upload par drag & drop ou bouton
- Formats acceptés : images, PDF, documents, archives
- Taille max : 10 Mo par fichier
- Aperçu des images directement dans le ticket
- Je peux supprimer une pièce jointe
📋 EPIC 5 : Board (Vue Kanban)
US-5.1 : Voir le Board du sprint actif
En tant que membre du projet,
Je veux voir un tableau Kanban du sprint actif,
Afin de visualiser l'avancement des tickets.

✅ Critères d'acceptation :
- Colonnes par défaut : To Do | In Progress | In Review | Done
- Chaque ticket est une carte avec : clé, titre, assigné (avatar), priorité (icône)
- Drag & drop entre colonnes pour changer le statut
- Compteur de tickets par colonne
- Filtre rapide par assigné
US-5.2 : Personnaliser les colonnes du Board
En tant qu'Admin du projet,
Je veux personnaliser les colonnes du Board,
Afin d'adapter le workflow à mon équipe.

✅ Critères d'acceptation :
- Je peux ajouter/supprimer/renommer des colonnes
- Je peux réorganiser l'ordre des colonnes
- Je peux définir une limite WIP (Work In Progress) par colonne
- Un avertissement visuel apparaît si la limite WIP est dépassée
📋 EPIC 6 : Epics
US-6.1 : Créer et gérer des Epics
En tant que Product Owner / membre du projet,
Je veux créer des Epics,
Afin de regrouper des tickets par fonctionnalité ou thème.

✅ Critères d'acceptation :
- Un Epic a : nom, description, couleur, date de début/fin
- Je peux assigner des tickets (Story, Task, Bug) à un Epic
- Je vois la progression de l'Epic (% de tickets terminés)
- Je peux voir la liste des Epics avec leur avancement
- Je peux filtrer le backlog par Epic
📋 EPIC 7 : Rapports & Métriques
US-7.1 : Burndown Chart
En tant que Scrum Master,
Je veux voir un burndown chart du sprint actif,
Afin de suivre si l'équipe est en avance ou en retard.

✅ Critères d'acceptation :
- Graphique montrant les story points restants vs temps
- Ligne idéale de progression
- Mise à jour en temps réel quand un ticket passe à "Done"
US-7.2 : Rapport de vélocité
En tant que Scrum Master,
Je veux voir la vélocité de l'équipe par sprint,
Afin d'estimer la capacité pour les futurs sprints.

✅ Critères d'acceptation :
- Graphique en barres : story points complétés par sprint
- Moyenne de vélocité sur les X derniers sprints
- Comparaison engagé vs complété
📋 EPIC 8 : Notifications
US-8.1 : Recevoir des notifications
En tant que membre du projet,
Je veux recevoir des notifications,
Afin d'être informé des changements importants.

✅ Critères d'acceptation :
- Notifications quand :
  - Un ticket m'est assigné
  - Un ticket que je suis est modifié
  - Je suis mentionné dans un commentaire
  - Un sprint est démarré/terminé
- Notifications in-app (cloche avec badge)
- Notifications par email (configurable)
- Je peux marquer comme lu / tout marquer comme lu
🗂️ Modèle de données simplifié
┌──────────────────────────────────────────────────────┐
│                    PROJECT                            │
│  id, name, key, description, type (Scrum/Kanban),    │
│  owner_id, created_at                                │
└──────────────┬───────────────────────────────────────┘
               │ 1:N
               ▼
┌──────────────────────────────────────────────────────┐
│                    SPRINT                             │
│  id, project_id, name, goal, status                  │
│  (planned/active/completed),                         │
│  start_date, end_date, order                         │
└──────────────┬───────────────────────────────────────┘
               │ 1:N
               ▼
┌──────────────────────────────────────────────────────┐
│                    TICKET                             │
│  id, project_id, sprint_id (nullable = backlog),     │
│  key (PROJ-123), title, description,                 │
│  type (epic/story/task/bug/subtask),                 │
│  status (todo/in_progress/in_review/done),           │
│  priority (highest/high/medium/low/lowest),          │
│  story_points, assignee_id, reporter_id,             │
│  epic_id, parent_ticket_id (pour sub-tasks),         │
│  due_date, position (ordre), created_at, updated_at  │
└──────────────────────────────────────────────────────┘
               │
    ┌──────────┼──────────┐
    ▼          ▼          ▼
 COMMENT   ATTACHMENT  TICKET_LINK
 ACTIVITY_LOG         LABEL
 📐 Ordre de développement recommandé
 Phase 1 - Fondations (Sprint 1-2)
├── Projet (CRUD + navigation)
├── Tickets (CRUD complet)
└── Backlog (liste + création rapide)

Phase 2 - Sprints (Sprint 3-4)
├── Création/gestion de sprints
├── Drag & drop backlog ↔ sprint
├── Démarrer/terminer un sprint
└── Board Kanban basique

Phase 3 - Collaboration (Sprint 5-6)
├── Commentaires
├── Assignation + notifications
├── Sous-tâches
└── Filtres et recherche

Phase 4 - Avancé (Sprint 7-8)
├── Epics
├── Rapports (burndown, vélocité)
├── Personnalisation du board
└── Pièces jointes + liens entre tickets