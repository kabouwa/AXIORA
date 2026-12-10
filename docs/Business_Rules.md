# AXIORA — Règles métier

**Projet :** Gestion d’un cabinet de conseil

> Document de conception — version 0.2, proposition à valider.

## 1. Objectif

AXIORA vise à centraliser la gestion des clients, des missions, des consultants, des affectations et des feuilles de temps afin de savoir qui travaille sur quoi et de calculer correctement les montants facturables.

Les règles ci-dessous définissent le comportement métier de l’application indépendamment des technologies utilisées. Les identifiants techniques sont en anglais ; les messages destinés aux utilisateurs sont en français.

## 2. Acteurs

| Acteur | Responsabilités |
|---|---|
| Responsable (`manager`) | Gérer les clients, les consultants, les missions et les affectations ; valider les feuilles de temps ; consulter les montants facturables. |
| Consultant (`consultant`) | Consulter ses missions et déclarer ses propres heures de travail. |
| Client (`Client`) | Bénéficiaire des prestations ; ne possède pas de compte dans le périmètre proposé. |

## 3. Règles métier

### BR-01 — Suppression d’un client (`Client`)

- **Règle :** un client associé à au moins une mission ne peut pas être supprimé, quel que soit le statut de cette mission.
- **Objectif :** préserver l’historique des prestations.
- **Message :** « Impossible de supprimer ce client : il possède des missions associées. »
- **Exemple :** un client ayant une mission terminée ne peut pas être supprimé.

### BR-02 — Cohérence des dates d’une mission (`Mission`)

- **Règle :** la date de fin prévue doit être supérieure ou égale à la date de début.
- **Objectif :** garantir une période de mission cohérente.
- **Message :** « La date de fin ne peut pas être antérieure à la date de début. »
- **Exemple :** une mission du 10 au 5 décembre est refusée ; une mission d’une seule journée est autorisée.

### BR-03 — Unicité d’une affectation (`Assignment`)

- **Règle :** un consultant ne peut être affecté qu’une seule fois à une même mission. Il peut cependant être affecté à plusieurs missions différentes.
- **Objectif :** éviter les doublons d’affectation.
- **Message :** « Ce consultant est déjà affecté à cette mission. »

### BR-04 — Déclaration réservée aux consultants affectés (`Timesheet`)

- **Règle :** un consultant ne peut déclarer des heures que pour une mission à laquelle il est affecté et uniquement pour son propre compte.
- **Objectif :** garantir que les heures déclarées correspondent à une affectation réelle.
- **Message :** « Vous ne pouvez pas déclarer des heures pour cette mission ou pour un autre consultant. »

### BR-05 — Validité d’une déclaration de temps (`Timesheet`)

- **Règle :** une déclaration doit correspondre à une date comprise dans la période de la mission, non future, et à une durée strictement positive. Le total déclaré par un consultant pour une journée, toutes missions confondues et hors déclarations refusées, ne doit pas dépasser 24 heures. Lors d’une modification, l’ancienne durée de la déclaration est exclue du calcul.
- **Objectif :** empêcher les déclarations de temps incohérentes.
- **Messages :** « La date de travail doit appartenir à la période de la mission et ne peut pas être future. » ; « La durée doit être strictement positive. » ; « Le total des heures déclarées pour cette journée ne peut pas dépasser 24 heures. »

### BR-06 — Validation des feuilles de temps (`Timesheet`)

- **Règle :** une nouvelle déclaration possède le statut `pending`. Seul un responsable peut approuver (`approved`) ou refuser (`rejected`) une déclaration en attente. Une déclaration refusée peut être corrigée par son auteur et repasse alors à `pending`.
- **Objectif :** contrôler les heures avant leur prise en compte dans la facturation.
- **Message :** « Seul un responsable peut valider ou refuser une déclaration en attente. »

### BR-07 — Protection des heures approuvées (`Timesheet`)

- **Règle :** une déclaration approuvée ne peut être ni modifiée ni supprimée, y compris par le responsable, dans le périmètre de cette version.
- **Objectif :** préserver la fiabilité des heures validées et des montants facturables.
- **Message :** « Une déclaration approuvée ne peut plus être modifiée ou supprimée. »

### BR-08 — Statut et clôture d’une mission (`Mission`)

- **Règle :** seules les missions en cours (`in_progress`) acceptent de nouvelles déclarations ou des corrections. Une mission ne peut être clôturée tant qu’elle possède des déclarations en attente. Une mission terminée (`completed`) ne peut pas être rouverte dans cette version.
- **Objectif :** empêcher les nouvelles déclarations après clôture et traiter les heures en attente avant la fin de la mission.
- **Messages :** « La mission doit être en cours pour déclarer ou corriger des heures. » ; « Validez ou refusez les déclarations en attente avant de clôturer cette mission. »
- **Conséquence :** les déclarations refusées restant à la clôture ne sont pas facturables et ne sont plus corrigibles.

### BR-09 — Tarif horaire et conservation de l’historique (`Assignment`)

- **Règle :** chaque affectation possède un tarif horaire de facturation strictement positif, exprimé en MAD. Ce tarif ne peut plus être modifié dès qu’une déclaration de temps existe pour cette affectation. Une affectation ayant des déclarations ne peut pas être supprimée.
- **Objectif :** conserver le tarif convenu et éviter de modifier rétroactivement les montants facturables.
- **Messages :** « Le tarif horaire doit être strictement positif. » ; « Cette affectation possède des déclarations de temps : son tarif ne peut plus être modifié et elle ne peut pas être supprimée. »

### BR-10 — Calcul du montant facturable (`Billing`)

- **Règle :** seules les heures approuvées sont facturables. Le montant d'une déclaration approuvée est égal à sa durée multipliée par le tarif horaire de son affectation. Le montant facturable d'une mission correspond à la somme de ces montants.
- **Objectif :** garantir une facturation exacte des prestations validées, en excluant les heures en attente ou refusées.
- **Exemple :** 5 heures approuvées à 300 MAD/h donnent 1 500 MAD facturables. Une affectation dont le tarif horaire est de 0 MAD/h ne génère aucun montant facturable.
- **Précision :** le montant facturable est un montant hors taxes calculé, et non une facture émise, un paiement encaissé, un salaire ou un bénéfice.

### BR-11 — Modification des informations utilisateur (`User Management`)

- **Règle :** seul le responsable (`manager`) est autorisé à modifier les informations des utilisateurs (nom, email, spécialité, rôle, mot de passe, etc.). Il peut réinitialiser leur mot de passe sans fournir l'ancien. Un consultant ne peut modifier aucune information de son compte.
- **Objectif :** centraliser la gestion des comptes et empêcher toute modification non autorisée.
- **Message de refus :** « Vous n'êtes pas autorisé à modifier ces informations. »
- **Exemple :** lorsqu'un consultant oublie son mot de passe, il doit contacter le responsable pour le réinitialiser.
- **Sécurité :** les mots de passe sont stockés sous forme de hash et ne sont consultables par aucun utilisateur, y compris le responsable.

## 4. Statuts proposés

### Mission

```text
planned → in_progress → completed
```

Le responsable effectue les changements de statut dans cet ordre. Une mission peut être créée avec le statut `planned`. Les dates prévues ne déclenchent pas automatiquement un changement de statut.

### Timesheet

```text
pending → approved
pending → rejected → pending (après correction)
```

Les heures approuvées sont définitives dans cette version.

## 5. Scénarios de test prioritaires

| Test | Règle | Résultat attendu |
|---|---|---|
| Supprimer un client ayant une mission | BR-01 | Refus |
| Créer une mission dont la fin précède le début | BR-02 | Refus |
| Affecter deux fois le même consultant à une mission | BR-03 | Refus |
| Déclarer des heures sans affectation | BR-04 | Refus |
| Déclarer une durée nulle | BR-05 | Refus |
| Approuver une déclaration en tant que consultant | BR-06 | Refus |
| Modifier une déclaration approuvée | BR-07 | Refus |
| Clôturer une mission ayant des déclarations en attente | BR-08 | Refus |
| Modifier le tarif d’une affectation ayant des déclarations | BR-09 | Refus |
| Calculer 5 h approuvées à 300 MAD/h avec 2 h en attente | BR-10 | 1 500 MAD |

Ces scénarios constituent un plan de tests, et non des tests déjà exécutés.

## 6. Application des règles

- Le backend Laravel doit contrôler les règles métier et les autorisations, même lorsqu’une requête ne provient pas de l’interface React.
- Le frontend peut anticiper les erreurs, afficher les messages retournés par l’API et masquer ou désactiver les actions non autorisées.
- Les montants facturables et les indicateurs dérivés sont calculés à partir des données sources ; ils ne sont pas des valeurs saisies manuellement.
- La suppression des autres entités liées devra préserver l’intégrité des données ; ses modalités exactes seront définies pendant la modélisation.
- Les modifications des dates d’une mission ne doivent pas rendre incohérentes les déclarations de temps déjà enregistrées.
- La précision des durées, l’arrondi monétaire et le fuseau horaire de référence restent à définir avant l’implémentation.

## 7. Hors périmètre proposé

- Émission de factures officielles, TVA et comptabilité.
- Encaissements et suivi des paiements.
- Gestion des salaires et des bénéfices.
- Portail client.
- Facturation au forfait ou à la journée.
- Réouverture des missions et correction administrative des heures déjà approuvées.

## 8. Source et décisions de conception

**Source :** cahier des charges OFPPT, M204 / C12 « Développer en front end », page 1 (sujet et exigences fonctionnelles), page 2 (§ 4.1, document de conception).

Le cahier des charges exige au minimum trois règles métier pouvant refuser une opération avec un message clair. Il ne prescrit pas les dix règles détaillées ci-dessus. La facturation horaire, les rôles, les statuts, la limite de 24 heures, le verrouillage des tarifs et les conditions de clôture sont des choix de conception proposés pour ce mini-projet, à valider avant la modélisation et l’implémentation.
