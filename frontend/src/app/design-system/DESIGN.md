# Design System Taskflow – v0.1

Ce document sert de référence pour tous les écrans (dashboard, backlog, board, rapports, équipe…).

## 1. Couleurs

### 1.1. Backgrounds
- **App background**: `#020617` (slate-950)
- **Surface principale** (cards, panneaux): `#020617` – `#020617` avec bordure
- **Surface secondaire** (détail, hover clair): `#020617` / `#0f172a` (slate-900)

### 1.2. Bordures
- **Bordure principale**: `#1f2937` (slate-700)
- **Bordure claire (hover/focus)**: `#eab308` (amber-400)

### 1.3. Texte
- **Texte fort**: `#f9fafb` (slate-50)
- **Texte normal**: `#e5e7eb` (slate-200)
- **Texte faible / helper**: `#9ca3af` (slate-400)

### 1.4. Actions & états
- **Accent primaire** (CTA, liens forts): `#22c55e` (emerald-500) ou `#eab308` (amber-400) selon le contexte.
- **Accent secondaire** (tags, badges): `#1d4ed8` (blue-700) / `#0284c7` (cyan-600).
- **Danger**: `#f97373` (red-400).

> Implémentation Tailwind recommandée : définir ces couleurs dans `tailwind.config.js` en tant que `primary`, `accent`, `border`, `surface` plutôt que d’utiliser directement les classes par défaut.

---

## 2. Typographie

- **Police**: système sans‑serif (Inter / system) tant qu’aucune font custom n’est imposée.
- **Titres page**: `text-2xl md:text-3xl`, `font-semibold`, `tracking-tight`, couleur `text-slate-50`.
- **Sous‑titres / helpers**: `text-xs` ou `text-sm`, `text-slate-400`.
- **Labels**: `text-[11px]` à `text-xs`, `font-semibold`, majuscules possibles pour les petites légendes.

---

## 3. Rayons, ombres, espacements

- **Rayon par défaut**: `rounded-xl` (12px) pour la majorité des blocs.
- **Rayon large (cards globales)**: `rounded-2xl`.
- **Boutons pill**: `rounded-full`.
- **Espacements internes**:
  - Cards: `px-4 py-3` ou `px-5 py-5` pour les gros panneaux.
  - Sections page: `px-6 py-6` depuis le haut de la page.

---

## 4. Composants UI (vague 1)

### 4.1. Boutons

- **Primaires (CTA forts)**  
  - Classe de base: `inline-flex items-center rounded-xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-400 transition-colors`.
- **Secondaires (bordure)**  
  - `inline-flex items-center rounded-xl border border-slate-600 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800`.
- **Ghost / pill**  
  - `rounded-full bg-slate-800 px-3 py-1.5 text-[11px] font-medium text-slate-50 hover:bg-slate-700`.

À terme, créer un composant `AppButton` Angular avec `variant="primary|secondary|ghost"`.

### 4.2. Cards

Base commune (utilisée pour backlog, sprint, rapports, équipe) :

- Conteneur: `rounded-xl border border-slate-700/80 bg-slate-900/50`.
- Padding: `px-4 py-3` (ou `px-5 py-5` pour les gros panneaux).

Composant futur: `AppCard` avec slots pour `header`, `body`, `footer`.

### 4.3. Badges / Tags

- **Statuts** (Ex: sprint actif, priorité)  
  - `text-[10px] uppercase tracking-wide px-2 py-0.5 rounded-full`.
  - Couleurs par statut:  
    - planned: `bg-slate-800 text-slate-200`  
    - active: `bg-emerald-600/80 text-slate-50`  
    - completed: `bg-slate-700/80 text-slate-100`

---

## 5. Règles de mise en page générales

- **Colonnes principales**  
  - Dashboard projet: layout max en `max-w-6xl mx-auto`, marges `px-6`.
  - Section centrale: toujours alignée avec le header (mêmes `px`).

- **Onglets locaux (Tableau / Backlog / Rapports / Objectifs)**  
  - Barre d’onglets horizontale, `text-xs font-medium`, soulignement via `border-b-2` et couleur `border-emerald-400`.

---

## 6. I18n

- Aucun texte en dur dans les templates.  
- Chaque nouveau label / message doit être ajouté dans `public/assets/i18n/fr.json` sous un namespace clair (`projects.*`, `backlog.*`, `reports.*`, `team.*`, etc.).

---

## 7. Prochaines étapes

1. Créer les composants `AppButton` et `AppCard` sous `shared/ui/` en appliquant ces tokens.  
2. Refactorer progressivement les pages (`project-dashboard`, `project-backlog`, `ticket-create`, `reports`, `team`) pour utiliser ces composants.  
3. Quand on aura stabilisé la palette, synchroniser Tailwind (`tailwind.config`) avec ces valeurs pour simplifier encore les classes.

