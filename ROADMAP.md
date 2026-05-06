# Roadmap Taskflow – Améliorations v0.2

Ce document décrit les 9 améliorations planifiées, organisées par catégorie.

---

## 🎨 UX Improvements

### 1. Dropdown du backlog avec sélection visible
**Priorité**: Haute | **Effort**: Faible

**Problème**: Quand un ticket est dans un sprint, le dropdown affiche toujours "Backlog" au lieu du sprint assigné.

**Solution**:
- [ ] Ajouter `[value]="ticket.sprint_id"` sur le `<select>` dans `project-backlog.component.ts`
- [ ] Ajouter une option "Retirer du sprint" pour remettre un ticket dans le backlog
- [ ] Styliser l'option sélectionnée

**Fichiers concernés**:
- `frontend/src/app/features/app/pages/project-backlog/project-backlog.component.ts`

---

### 2. Feedback visuel (Toast/Notifications)
**Priorité**: Moyenne | **Effort**: Moyen

**Problème**: Aucun retour visuel quand une action réussit ou échoue.

**Solution**:
- [x] Créer un `ToastService` et `ToastComponent` dans `shared/ui/`
- [ ] Ajouter des notifications pour:
  - Ticket créé/modifié/supprimé
  - Ticket déplacé vers un sprint
  - Erreurs API
- [ ] Respecter le design system (couleurs emerald pour succès, red pour erreur)

**Fichiers à créer**:
- `frontend/src/app/shared/ui/toast/toast.component.ts`
- `frontend/src/app/shared/ui/toast/toast.service.ts`

---

### 3. Refresh automatique du backlog
**Priorité**: Haute | **Effort**: Faible

**Problème**: Après l'assignation d'un ticket à un sprint, le ticket reste visible dans le backlog jusqu'au rechargement.

**Solution**:
- [x] Utiliser le computed `backlogTickets` qui filtre automatiquement les tickets avec `sprint_id !== null`
- [x] Vérifier que le template utilise bien `store.backlogTickets()` et non `store.tickets()`
- [ ] Ajouter une animation de sortie pour le ticket qui disparaît

**Fichiers concernés**:
- `frontend/src/app/features/app/pages/project-backlog/project-backlog.component.ts`

---

## 🚀 Fonctionnalités

### 4. Gestion complète des sprints
**Priorité**: Haute | **Effort**: Élevé

**Problème**: Impossible de créer/modifier/clôturer des sprints depuis l'interface.

**Solution**:

**Phase 1 - Création**:
- [ ] Ajouter un bouton "Nouveau sprint" dans le projet dashboard
- [ ] Créer une modal de création avec les champs: nom, dates, objectif
- [ ] Connecter au store `SprintStore.createSprint`

**Phase 2 - Modification**:
- [ ] Ajouter un menu contextuel (3 dots) sur chaque sprint
- [ ] Permettre l'édition du nom, dates, objectif
- [ ] Connecter au store `SprintStore.updateSprint`

**Phase 3 - Clôture**:
- [ ] Ajouter le bouton "Clôturer le sprint"
- [ ] Afficher un récapitulatif (tickets terminés/non terminés)
- [ ] Option de déplacer les tickets non terminés vers le backlog ou prochain sprint

**Fichiers concernés**:
- `frontend/src/app/features/app/pages/project-dashboard/project-dashboard.component.ts`
- `frontend/src/app/core/sprints/sprint.store.ts`
- `backend/app/api/v1/sprints.py`

---

### 5. Drag & Drop Backlog → Sprint
**Priorité**: Moyenne | **Effort**: Moyen

**Problème**: Déplacer un ticket vers un sprint nécessite d'utiliser le dropdown.

**Solution**:
- [ ] Installer `@angular/cdk` pour le drag-drop natif
- [ ] Rendre les tickets du backlog draggable
- [ ] Créer des zones de drop pour chaque sprint dans un panneau latéral
- [ ] Ou permettre le drop vers un sélecteur de sprint en bas de page

**Fichiers concernés**:
- `frontend/src/app/features/app/pages/project-backlog/project-backlog.component.ts`
- `frontend/src/app/features/app/components/sprint-selector/` (à créer)

---

### 6. Filtres avancés Sprint Board
**Priorité**: Basse | **Effort**: Moyen

**Problème**: Pas de possibilité de filtrer les tickets dans le sprint board.

**Solution**:
- [ ] Ajouter une barre de filtres au-dessus du board
- [ ] Filtres disponibles:
  - Par assigné (avatar cliquable)
  - Par priorité (badges)
  - Par type (Story/Bug/Task)
  - Recherche texte
- [ ] Sauvegarder les préférences de filtre en localStorage

**Fichiers concernés**:
- `frontend/src/app/features/app/components/sprint-board/sprint-board.component.ts`
- `frontend/src/app/core/tickets/ticket.store.ts` (ajouter un state pour les filtres)

---

## 🔧 Technique

### 7. Tests unitaires
**Priorité**: Haute | **Effort**: Élevé

**Problème**: Aucun test automatisé pour les stores et composants.

**Solution**:

**Phase 1 - Stores** (prioritaire):
- [x] Tester `TicketStore` (loadBacklog, updateTicket, moveTicketToSprint)
- [x] Tester `SprintStore` (loadSprints, createSprint)
- [x] Tester `ProjectStore` (loadProjects, createProject)

**Phase 2 - Composants**:
- [ ] Tester `SprintBoardComponent` (affichage, drag-drop)
- [ ] Tester `TicketDetailComponent` (formulaire, validation)

**Phase 3 - E2E**:
- [ ] Installer Playwright ou Cypress
- [ ] Tester le flow complet: créer ticket → assigner au sprint → déplacer dans le board

**Fichiers à créer**:
- `frontend/src/app/core/tickets/ticket.store.spec.ts`
- `frontend/src/app/core/sprints/sprint.store.spec.ts`
- etc.

---

### 8. Optimisation des appels API
**Priorité**: Moyenne | **Effort**: Moyen

**Problème**: Certaines données sont rechargées plusieurs fois inutilement.

**Solution**:
- [x] Implémenter un cache avec TTL dans les stores
- [x] Ajouter un flag `lastFetched` pour éviter les rechargements
- [ ] Utiliser `distinctUntilChanged` dans les effects pour éviter les appels identiques
- [ ] Regrouper les appels API quand c'est possible (ex: charger sprints + tickets en un appel)

**Exemple d'implémentation**:
```typescript
// Dans le store
private lastLoadedProjectId: string | null = null;

loadBacklog: rxMethod<string>(
  pipe(
    filter(projectId => projectId !== this.lastLoadedProjectId),
    tap(projectId => this.lastLoadedProjectId = projectId),
    // ... reste du code
  )
)
```

---

### 9. Amélioration Auth Store
**Priorité**: Moyenne | **Effort**: Moyen

**Problème**: L'authentification pourrait être plus robuste.

**Solution**:
- [x] Ajouter un refresh token automatique avant expiration
- [x] Gérer la déconnexion automatique quand le token expire
- [x] Ajouter des computed signals: `isAuthenticated`, `currentUserId`, `userRole`
- [ ] Stocker le token de manière sécurisée (httpOnly cookie si possible)
- [x] Ajouter la gestion "Remember me"

**Fichiers concernés**:
- `frontend/src/app/core/auth/auth.store.ts`
- `frontend/src/app/core/auth/auth.interceptor.ts`
- `backend/app/api/v1/auth.py`

---

## 📋 Ordre de priorité suggéré

| # | Amélioration | Priorité | Effort | Dépendances |
|---|-------------|----------|--------|-------------|
| 1 | Refresh automatique backlog | Haute | Faible | - |
| 2 | Dropdown avec sélection visible | Haute | Faible | - |
| 3 | Gestion des sprints | Haute | Élevé | - |
| 4 | Tests unitaires (stores) | Haute | Élevé | - |
| 5 | Feedback visuel (Toast) | Moyenne | Moyen | - |
| 6 | Optimisation API | Moyenne | Moyen | - |
| 7 | Auth Store amélioré | Moyenne | Moyen | - |
| 8 | Drag & Drop | Moyenne | Moyen | CDK |
| 9 | Filtres avancés | Basse | Moyen | - |

---

## 🏁 Comment démarrer

1. Choisir une amélioration dans la liste
2. Créer une branche: `git checkout -b feature/nom-amelioration`
3. Implémenter en suivant les étapes décrites
4. Tester manuellement
5. Créer une PR avec description des changements

---

*Dernière mise à jour: Mai 2026*
