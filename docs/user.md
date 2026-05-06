# PRD – Création d’Organisme + Invitation Responsable (sans mot de passe en clair)

## 1. Contexte & Problème

Quand un **Admin plateforme** crée une nouvelle organisation (organisme) dans TaskFlow Pro, il doit désigner un **responsable** (owner / OrgAdmin) via son email.

Problème actuel / naïf :
- Générer un mot de passe,
- Le stocker, et l’envoyer dans l’email de bienvenue.

Limites :
- Mot de passe envoyé en clair par email → mauvaise pratique de sécurité.
- Oblige à implémenter un flow “changer le mot de passe au premier login”.
- Si l’email est compromis, le compte l’est aussi.

Objectif : proposer un flow moderne, inspiré de Jira / Notion / Linear :
- L’admin saisit l’email du responsable,
- Le système crée (si nécessaire) un compte “en attente”,
- Génère un **lien d’invitation à usage unique**,
- L’email de bienvenue contient **uniquement un lien sécurisé**,
- Le responsable choisit lui‑même son mot de passe lors de la première connexion.

---

## 2. Objectifs

### 2.1. Objectifs Produit

- Permettre à un **Admin plateforme** :
  - De créer une nouvelle organisation,
  - De saisir l’email d’un responsable (OrgAdmin),
  - De déclencher automatiquement un texte d’invitation.

- Permettre au **responsable d’organisation** :
  - De recevoir un email clair et sécurisé,
  - De compléter son compte (nom + mot de passe) depuis une page dédiée,
  - D’accéder directement à son espace d’organisation après activation.

### 2.2. Objectifs Sécurité & UX

- Ne jamais envoyer de mot de passe en clair par email.
- Lien d’invitation **à usage unique**, avec **date d’expiration**.
- Expérience fluide : depuis l’email jusqu’à la première connexion, sans étapes inutiles.

---

## 3. Portée (Scope)

### 3.1. Inclus dans cette itération

- Modèle d’**Invitation** persistant (ex: table `Invitation` ou équivalent).
- Génération de **tokens d’invitation** signés / aléatoires.
- API permettant à l’Admin :
  - de créer une organisation,
  - de renseigner l’email d’un responsable,
  - de générer et stocker l’invitation,
  - d’envoyer l’email avec lien.
- Page d’acceptation d’invitation (`/invite/[token]`) :
  - vérifie et consomme le token,
  - permet de définir nom + mot de passe,
  - active le compte user et marque l’invitation comme acceptée.
- Gestion des cas :
  - email déjà lié à un user existant,
  - token invalide ou expiré,
  - tentative de réutilisation.

### 3.2. Hors scope

- Gestion avancée des emails (templates multi‑langues très riches, tracking d’ouverture, etc.).
- Policies de mot de passe complexes (minimum pour cette itération : longueur / confirmation).
- Gestion des invitations multiples pour le même email dans plusieurs organisations (support minimal OK, ergonomie avancée à venir).
- Intégration avec SSO / IdP externe (future itération).

---

## 4. Personas & Cas d’Usage

### 4.1. Admin Plateforme – “Luc”

- Rôle : Super admin (User.role = ADMIN).
- Besoin :
  - Créer des organisations pour des clients (Acme, BetaCorp…),
  - Nommer un Responsable (OrgAdmin) pour chaque orga,
  - Déléguer ensuite la gestion de l’organisation à ce responsable.

### 4.2. Responsable d’Organisation – “Claire”

- Rôle : OrgAdmin (OrgMember.role = ORG_ADMIN).
- Besoin :
  - Recevoir un email “Vous avez été invité à gérer l’organisation Acme”,
  - Cliquer sur un lien, choisir un mot de passe, accéder à son espace,
  - Continuer ensuite à inviter ses collègues.

---

## 5. Flows Fonctionnels

### 5.1. Flow principal – Création Organisation + Invitation Responsable

1. **Admin** va sur `/admin/organizations`.
2. Clique sur “Nouvelle organisation”.
3. Remplit le formulaire :
   - Nom : “Acme Corp”
   - Slug : `acme`
   - Email du responsable : `claire@acme.com`
4. Soumet le formulaire.
5. Backend :
   1. Crée l’`Organization`.
   2. Vérifie si un `User` existe avec `claire@acme.com`.
      - **Si oui** :
        - Crée un `OrgMember` (ORG_ADMIN) pour cette Organization.
        - Crée un token d’invitation lié au user/org.
      - **Si non** :
        - Crée un `User` minimal avec `email = claire@acme.com`, `name` par défaut, **sans mot de passe**.
        - Crée un `OrgMember` (ORG_ADMIN).
        - Crée une `Invitation`.
   3. Crée une **Team par défaut** dans l’orga (ex: “General”).
   4. (Optionnel) Crée un **projet de démo** dans cette team.
   5. Envoie un email d’invitation à `claire@acme.com` avec un lien du type :
      - `https://app.taskflow.com/fr/invite/<token>`

### 5.2. Flow – Acceptation de l’invitation

1. Claire ouvre son email.
2. Clique sur “Accepter l’invitation” → `https://app.taskflow.com/fr/invite/<token>`.
3. La page d’invitation :
   - Vérifie le `token` côté serveur :
     - Existe‑t‑il ?
     - Est‑il lié à une organisation ?
     - Est‑il encore valide (expiresAt > now) ?
     - N’a‑t‑il pas déjà été consommé (acceptedAt non défini) ?
   - Si invalide → affiche une page d’erreur (token invalide / expiré) avec possibilité de demander une nouvelle invitation.
4. Si valide, la page affiche un formulaire :
   - Nom complet (prérenseigné si on a un `User.name`),
   - Mot de passe,
   - Confirmation mot de passe.
5. Claire remplit et soumet.
6. Backend :
   - Hash le mot de passe,
   - Met à jour le `User` (name + password),
   - Marque l’invitation comme `acceptedAt = now()`,
   - (Optionnel) Connecte automatiquement Claire (NextAuth) et la redirige vers le Dashboard de l’organisation.

---

## 6. Spécifications Fonctionnelles

### 6.1. Modèle `Invitation`

Champs principaux :

- `id` : identifiant unique.
- `email` : email du futur utilisateur.
- `organizationId` : organisation ciblée.
- `token` : chaîne aléatoire unique (non prédictible).
- `role` : `ORG_ADMIN` par défaut (plus tard, peut être ORG_MANAGER/USER pour d’autres invitations).
- `expiresAt` : date d’expiration (ex: 7 jours après création).
- `acceptedAt` : date à laquelle l’invitation a été consommée (null sinon).
- `createdAt`, `updatedAt`.

### 6.2. États d’une invitation

- **PENDING** : `acceptedAt == null` et `expiresAt > now`.
- **ACCEPTED** : `acceptedAt != null`.
- **EXPIRED** : `acceptedAt == null` et `expiresAt <= now`.

Comportement :

- Un token **PENDING** est accepté une seule fois.
- Un token **ACCEPTED** ou **EXPIRED** ne doit plus permettre de définir un mot de passe.

### 6.3. Gestion des cas particuliers

- Si l’email du responsable correspond déjà à un user qui a **déjà un mot de passe** :
  - L’invitation sert surtout à informer de son nouveau rôle dans l’orga.
  - On peut :
    - soit rediriger vers `/login` après avoir validé l’invitation,
    - soit logguer directement s’il est déjà connecté.
- Si plusieurs invitations existent pour la même adresse email (plusieurs orgs) :
  - Chaque token est indépendant.
  - L’utilisateur pourra rejoindre plusieurs organisations via plusieurs liens.

---

## 7. Spécifications techniques (haut niveau)

### 7.1. Backend

#### 7.1.1. Prisma

Ajouter un modèle `Invitation` :

```prisma
model Invitation {
  id             String   @id @default(cuid())
  email          String
  organizationId String
  token          String   @unique
  role           OrgRole  @default(ORG_ADMIN)
  expiresAt      DateTime
  acceptedAt     DateTime?

  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  organization Organization @relation(fields: [organizationId], references: [id], onDelete: Cascade)
}

7.1.2. API – Création d’organisation (Admin) – **Version FastAPI actuelle**
Route : `POST /api/v1/organizations`

- Authentification via JWT (`get_app_admin`) : l’utilisateur doit avoir `is_app_admin = true`.
- Payload : `OrganizationCreate { name, slug, description? }` et, côté frontend, un champ optionnel `managerEmail`.
- Logique actuelle backend + frontend :
  1. Le backend crée l’`Organization` et un `OrganizationMember` avec `role=ADMIN` pour l’admin applicatif (owner).
  2. Si le frontend a fourni `managerEmail`, il enchaîne un appel `POST /organizations/{slug}/members/invite` avec :
     - `email = managerEmail`,
     - `role = MANAGER`.
  3. L’endpoint d’invitation crée une `Invitation` (`email`, `org_id`, `role`, `token`, `expires_at`) et envoie l’email avec le lien d’acceptation.

7.1.3. API – Compléter l’invitation – **Version FastAPI actuelle**
Routes :

- `GET /api/v1/invitations/{token}` → renvoie les infos publiques de l’invitation (email, organisation, expiry).
- `POST /api/v1/invitations/{token}/accept` avec `{ first_name, last_name, password }`.

Logique :

1. Chercher `Invitation` par `token`.
2. Vérifier l’état :
   - existe,
   - `expires_at > now`,
   - `accepted_at` encore null.
3. Récupérer ou créer le `User` :
   - si un user existe déjà avec cet email → on le réutilise,
   - sinon on crée un `User` avec `email`, `first_name`, `last_name`, `password_hash`.
4. Créer (si besoin) un `OrganizationMember` pour cette org avec le `role` stocké sur l’invitation.
5. Marquer l’invitation comme acceptée (`accepted_at = now()`).
6. Renvoyer un `UserResponse` ; le frontend stocke les tokens et redirige vers le dashboard.

> Remarque : ce flow remplace l’ancien design “Prisma / NextAuth” tout en respectant exactement les objectifs de sécurité et d’UX décrits plus haut (pas de mot de passe en clair, lien unique, expiration).

7.2. Frontend – **Version Angular actuelle**

7.2.1. Page `accept-invitation/:token`

- Route Angular dédiée qui :
  - lit le `token` depuis l’URL,
  - appelle `GET /api/v1/invitations/{token}` pour valider l’invitation,
  - si invalide → affiche un message d’erreur (token expiré / déjà utilisé),
  - si valide → affiche un formulaire :
    - prénom,
    - nom,
    - mot de passe,
    - confirmation mot de passe.

7.2.2. Soumission du formulaire

- Le formulaire envoie `POST /api/v1/invitations/{token}/accept` avec `{ first_name, last_name, password }`.
- En cas de succès :
  - le backend met à jour/crée l’utilisateur, marque l’invitation comme acceptée,
  - le frontend peut enchaîner sur un login automatique ou rediriger vers la page de connexion pré-remplie.

7.2.3. Validation formulaire
Mot de passe :
longueur minimale (ex: 8),
confirmation identique.
Nom :
non vide, longueur min (ex: 2 caractères).
Affichage d’erreurs inline (sous les champs).

8. Email d’invitation
8.1. Contenu minimum (FR)
Objet :
Vous avez été désigné responsable de l’organisation {{organizationName}} sur TaskFlow Pro

Corps :

Bonjour {{email ou prénom}},
Vous avez été invité à gérer l’organisation {{organizationName}} sur TaskFlow Pro.
Cliquez sur le bouton ci-dessous pour activer votre compte et définir votre mot de passe :
Bouton “Activer mon compte” → lien /invite/<token>
Lien valide pendant 7 jours.
Si vous n’êtes pas à l’origine de cette demande, ignorez cet email.
8.2. Localisation
Prévoir au minimum FR/EN en clé i18n :
emails.invitation.subject
emails.invitation.body.intro
etc. (détails techniques hors scope du PRD).
9. Sécurité
Aucun mot de passe ne transite par email.
Les tokens sont :
longs (ex: 32 bytes random → hex),
stockés en base,
expirables,
invalidés après usage.
Les endpoints sensibles :
POST /api/admin/organizations : réservé aux Platform Admin (User.role = ADMIN).
POST /api/auth/complete-invite : idempotence et contrôles stricts.
10. KPIs & Suivi
% d’invitations acceptées (acceptedAt non null / total invitations).
Temps moyen entre la création de l’invitation et l’acceptation.
Taux d’erreurs “token invalide / expiré”.
Nombre d’organisations actives (au moins 1 login sur les 30 derniers jours).
