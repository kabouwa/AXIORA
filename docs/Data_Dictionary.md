# AXIORA — Dictionnaire de données

**Projet :** Gestion d’un cabinet de conseil  
**Version :** 1.0 — Proposition de conception

## Conventions

- `PK` : clé primaire ; `FK` : clé étrangère ; `UK` : contrainte d’unicité.
- Les clés internes sont de type `BIGINT UNSIGNED` auto-incrémenté pour les clés primaires.
- Chaque ressource possède un `uuid` v4 unique, obligatoire, généré côté serveur (`CHAR(36)` sous MySQL).
- Seuls les UUID sont exposés par l’API ; les identifiants numériques internes restent privés.
- Les noms techniques sont en anglais et les descriptions en français.
- Les champs obligatoires sont non nullables, sauf indication contraire.

## 1. `users` — Utilisateurs

| Champ | Type | Obligatoire | Contraintes | Description |
|---|---|---|---|---|
| `id` | BIGINT UNSIGNED | Oui | PK, AUTO_INCREMENT | Identifiant interne de l’utilisateur. |
| `uuid` | CHAR(36) | Oui | UK | Identifiant public de l’utilisateur. |
| `name` | VARCHAR(255) | Oui | — | Nom complet de l’utilisateur. |
| `email` | VARCHAR(255) | Oui | UK | Adresse électronique utilisée pour la connexion. |
| `phone` | VARCHAR(30) | Non | NULL | Numéro de téléphone de l’utilisateur. |
| `password` | VARCHAR(255) | Oui | Jamais exposé | Empreinte (hash) du mot de passe. |
| `role` | ENUM | Oui | `manager`, `consultant` | Rôle déterminant les droits d’accès. |
| `specialty` | VARCHAR(255) | Non | NULL | Domaine de spécialisation du consultant. |

## 2. `customers` — Clients

| Champ | Type | Obligatoire | Contraintes | Description |
|---|---|---|---|---|
| `id` | BIGINT UNSIGNED | Oui | PK, AUTO_INCREMENT | Identifiant interne du client. |
| `uuid` | CHAR(36) | Oui | UK | Identifiant public du client. |
| `name` | VARCHAR(255) | Oui | — | Nom ou raison sociale du client. |
| `email` | VARCHAR(255) | Oui | — | Adresse électronique de contact. |
| `phone` | VARCHAR(30) | Non | NULL | Numéro de téléphone. |
| `address` | TEXT | Non | NULL | Adresse du client. |
| `contact_person` | VARCHAR(255) | Non | NULL | Nom de l’interlocuteur principal. |
| `industry` | VARCHAR(150) | Non | NULL | Secteur d’activité du client. |

## 3. `missions` — Missions

| Champ | Type | Obligatoire | Contraintes | Description |
|---|---|---|---|---|
| `id` | BIGINT UNSIGNED | Oui | PK, AUTO_INCREMENT | Identifiant interne de la mission. |
| `uuid` | CHAR(36) | Oui | UK | Identifiant public de la mission. |
| `customer_id` | BIGINT UNSIGNED | Oui | FK → `customers.id` | Client bénéficiaire de la mission. |
| `title` | VARCHAR(255) | Oui | — | Intitulé de la mission. |
| `description` | TEXT | Non | NULL | Description de la prestation. |
| `start_date` | DATE | Oui | — | Date de début de la mission. |
| `end_date` | DATE | Oui | ≥ `start_date` | Date de fin prévue. |
| `status` | ENUM | Oui | `planned`, `in_progress`, `completed` ; défaut `planned` | État d’avancement de la mission. |

## 4. `assignments` — Affectations

| Champ | Type | Obligatoire | Contraintes | Description |
|---|---|---|---|---|
| `id` | BIGINT UNSIGNED | Oui | PK, AUTO_INCREMENT | Identifiant interne de l’affectation. |
| `uuid` | CHAR(36) | Oui | UK | Identifiant public de l’affectation. |
| `mission_id` | BIGINT UNSIGNED | Oui | FK → `missions.id` | Mission concernée. |
| `consultant_id` | BIGINT UNSIGNED | Oui | FK → `users.id` ; rôle `consultant` | Consultant affecté à la mission. |
| `hourly_rate` | DECIMAL(10,2) | Oui | >= 0 | Tarif horaire facturable en MAD, figé dès la première déclaration de temps. |

**Contrainte composite :** `UNIQUE(mission_id, consultant_id)` (BR-03).

## 5. `timesheets` — Feuilles de temps

| Champ | Type | Obligatoire | Contraintes | Description |
|---|---|---|---|---|
| `id` | BIGINT UNSIGNED | Oui | PK, AUTO_INCREMENT | Identifiant interne de la déclaration. |
| `uuid` | CHAR(36) | Oui | UK | Identifiant public de la déclaration. |
| `assignment_id` | BIGINT UNSIGNED | Oui | FK → `assignments.id` | Affectation à laquelle se rapporte le travail. |
| `work_date` | DATE | Oui | Dans la période de la mission ; non future | Date de réalisation du travail. |
| `hours` | DECIMAL(4,2) | Oui | > 0 et ≤ 24 | Durée travaillée en heures décimales (1,50 = 1 h 30). |
| `description` | TEXT | Oui | — | Description du travail effectué. |
| `status` | ENUM | Oui | `pending`, `approved`, `rejected` ; défaut `pending` | État de validation de la déclaration. |
| `reviewed_by` | BIGINT UNSIGNED | Non | FK → `users.id` ; rôle `manager` | Responsable ayant traité la déclaration. |
| `reviewed_at` | TIMESTAMP | Non | NULL | Date et heure de la décision. |
| `rejection_reason` | TEXT | Non | NULL | Motif du refus, le cas échéant. |

## 6. Champs communs

| Champ | Type | Description |
|---|---|---|
| `created_at` | TIMESTAMP | Date et heure de création de l’enregistrement. |
| `updated_at` | TIMESTAMP | Date et heure de dernière modification. |

Ces deux champs sont présents dans les cinq tables et gérés par Laravel.

## 7. Relations et intégrité référentielle

| Clé étrangère | Référence | Cardinalité (parent → enfants) | Suppression du parent |
|---|---|---|---|
| `missions.customer_id` | `customers.id` | 1 → 0..N | RESTRICT |
| `assignments.mission_id` | `missions.id` | 1 → 0..N | RESTRICT |
| `assignments.consultant_id` | `users.id` | 1 → 0..N | RESTRICT |
| `timesheets.assignment_id` | `assignments.id` | 1 → 0..N | RESTRICT |
| `timesheets.reviewed_by` | `users.id` | 1 → 0..N | RESTRICT |

Chaque enfant référence exactement un parent, sauf `reviewed_by`, qui peut être NULL (0..1 responsable par déclaration).

## 8. Correspondance des identifiants API

| Champ interne | Champ public |
|---|---|
| `id` | `uuid` |
| `customer_id` | `customer_uuid` |
| `mission_id` | `mission_uuid` |
| `consultant_id` | `consultant_uuid` |
| `assignment_id` | `assignment_uuid` |
| `reviewed_by` | `reviewer_uuid` |

## 9. Contraintes métier complémentaires

- BR-05 : total journalier par consultant ≤ 24 h, toutes missions confondues, hors déclarations refusées.
- BR-06 / BR-07 : validation réservée aux responsables ; déclarations approuvées non modifiables et non supprimables.
- BR-08 : saisie et correction uniquement sur une mission en cours ; clôture interdite si des déclarations restent en attente.
- BR-09 : tarif non modifiable et affectation non supprimable dès qu’une déclaration existe.
- BR-10 : montant facturable hors taxes calculé uniquement à partir des heures approuvées et du tarif de leur affectation ; aucun champ de montant stocké.

## 10. Sources et décisions de conception

- `Business_Rules.md`, version 0.2, BR-01 à BR-10.
- MLD AXIORA v2 et convention de nommage `customers` / `customer_id`.
- Le dictionnaire reprend les types et contraintes proposés dans le MLD ; les longueurs, la précision décimale et les valeurs par défaut constituent des choix de conception, non des exigences OFPPT.
- La méthode d’arrondi monétaire, le fuseau horaire métier et l’obligation éventuelle de renseigner un motif de refus restent à valider. Le verrouillage du tarif suit BR-09 (dès toute déclaration, et non uniquement après approbation).
