# Contrat HTTP AXIORA

## Authentification Bearer

La connexion à `POST /api/v1/auth/login` renvoie `201` avec `token`, `token_type` et `user` dans `data`. Envoyer `Authorization: Bearer <token>` et `Accept: application/json` sur les routes protégées. Le jeton expire selon `SESSION_LIFETIME` en minutes. La déconnexion révoque le jeton présenté. Un changement de rôle ou une réinitialisation du mot de passe révoque tous les jetons du compte concerné.

Pour Vite, définir `FRONTEND_URL=http://localhost:5173` dans le backend. En production, définir l’origine HTTPS réelle du frontend et conserver `APP_DEBUG=false`. L’API utilise l’en-tête Authorization.

Exemple Bash avec le compte de démonstration :

```bash
api=http://localhost:8000
token=$(curl -fsS "$api/api/v1/auth/login" \
  -H 'Accept: application/json' -H 'Content-Type: application/json' \
  -d '{"email":"mohammed@mail.com","password":"password"}' | jq -r '.data.token')
curl -fsS "$api/api/v1/auth/me" -H 'Accept: application/json' -H "Authorization: Bearer $token"
curl -fsS -X POST "$api/api/v1/auth/logout" -H 'Accept: application/json' -H "Authorization: Bearer $token"
```

## Documentation interactive

Avec `APP_DEBUG=true`, Scramble expose l’interface à `/docs/api` et le document OpenAPI à `/docs/api.json`. Les deux routes renvoient `404` lorsque le mode debug est désactivé.

Les routes sous /api/v1 partagent une limite de 10 requêtes par minute. Au dépassement, le serveur renvoie HTTP 429 et un en-tête Retry-After.

## Routes

Le téléphone des utilisateurs et des clients est facultatif. Lorsqu’il est renseigné, il doit contenir dix chiffres et commencer par 05, 06 ou 07.

Les noms entre accolades représentent toujours des UUID et les collections sont ordonnées de façon déterministe. M désigne le responsable, C le consultant. Le périmètre du consultant se limite à ses propres affectations, missions associées et déclarations.

| Méthode | Route | Accès | Corps ou résultat |
| --- | --- | --- | --- |
| GET | `/health` | Public | `status` |
| POST | `/api/v1/auth/login` | Public | `email`, `password` |
| POST | `/api/v1/auth/logout` | M/C | Jeton présenté révoqué |
| GET | `/api/v1/auth/me` | M/C | Compte courant |
| GET / POST | `/api/v1/users` | M | Liste / `name`, `email`, `role`, `specialty?`, `phone?`, `password`, `password_confirmation` |
| GET / PUT / PATCH / DELETE | `/api/v1/users/{user}` | M | Détail / nom, email, rôle, spécialité ou téléphone / suppression sous conditions |
| PATCH | `/api/v1/users/{user}/password` | M | `current_password` du responsable connecté, `password` et `password_confirmation` du compte cible |
| GET / POST | `/api/v1/customers` | M | Liste / `name`, `email`, `phone?`, `address?`, `contact_person?`, `industry?` |
| GET / PUT / PATCH / DELETE | `/api/v1/customers/{customer}` | M | Détail / champs du client / suppression sous conditions |
| GET | `/api/v1/missions` | M/C | Liste |
| POST | `/api/v1/missions` | M | `customer_uuid`, `title`, `description?`, `start_date`, `end_date` |
| GET | `/api/v1/missions/{mission}` | M/C | Détail |
| PUT / PATCH / DELETE | `/api/v1/missions/{mission}` | M | Champs de création / suppression sous conditions |
| PATCH | `/api/v1/missions/{mission}/status` | M | `status` |
| GET | `/api/v1/missions/{mission}/billing` | M | `mission_uuid`, `approved_hours`, `billable_amount`, `currency` |
| GET | `/api/v1/assignments` | M/C | Liste |
| POST | `/api/v1/assignments` | M | `mission_uuid`, `consultant_uuid`, `hourly_rate` |
| GET | `/api/v1/assignments/{assignment}` | M/C | Détail |
| PUT / PATCH / DELETE | `/api/v1/assignments/{assignment}` | M | `hourly_rate` / suppression sous conditions |
| GET | `/api/v1/timesheets` | M/C | Liste |
| POST | `/api/v1/timesheets` | C | `assignment_uuid`, `work_date`, `hours`, `description` |
| GET | `/api/v1/timesheets/{timesheet}` | M/C | Détail |
| PUT / PATCH | `/api/v1/timesheets/{timesheet}` | C | `work_date`, `hours`, `description` |
| PATCH | `/api/v1/timesheets/{timesheet}/review` | M | `status` approuvé ou refusé, `rejection_reason` obligatoire pour `rejected` |

Les rôles sont `manager` et `consultant`. Les missions utilisent `planned`, `in_progress`, `completed`. Les déclarations utilisent `pending`, `approved`, `rejected`. Les créations définissent le statut côté serveur. Les champs suivis de `?` sont facultatifs et acceptent `null`. Pour les mises à jour partielles, envoyer seulement les champs à modifier.

## Réponses et conventions

Les réponses réussies contiennent `success: true`, `message` et `data`. La connexion et les créations renvoient `201`. Les autres opérations réussies renvoient `200`. Une liste vide contient `data: []`. Les suppressions et la déconnexion renvoient `data: null`.

Exemple de création d’une affectation :

```json
{"mission_uuid":"a5225153-9ac0-443a-a8d6-10a1db1089b8","consultant_uuid":"fd6b1028-71ab-440d-97a3-3e0a89e8dc89","hourly_rate":"300.00"}
```

Exemple de réponse de facturation :

```json
{"success":true,"message":"Facturation calculée.","data":{"mission_uuid":"a5225153-9ac0-443a-a8d6-10a1db1089b8","approved_hours":"5.00","billable_amount":"1500.00","currency":"MAD"}}
```

Les dates métier sont au format `YYYY-MM-DD` dans le fuseau `Africa/Casablanca`. Les horodatages ISO 8601 sont en UTC. Les champs décimaux acceptent une chaîne JSON décimale, par exemple `"2.50"`, avec deux décimales au maximum. Pour les calculs, convertir heures et tarifs en centièmes d’heure et centimes. Pour chaque déclaration approuvée, multiplier ces entiers, ajouter 50, puis diviser par 100 avec troncature entière. Additionner les montants arrondis par ligne. Les déclarations en attente ou refusées contribuent zéro. Les montants et durées sont rendus sous forme de chaînes à deux décimales.

Les ressources renvoient leurs champs publics et les horodatages. Une mission inclut `customer_uuid` et le résumé `customer` avec `uuid` et `name`. Une affectation inclut `mission_uuid` et `consultant_uuid`. `hourly_rate` est réservé au responsable. Une déclaration inclut `assignment_uuid`, `reviewer_uuid` et `reviewed_at`, les deux derniers étant nuls avant l’examen. Le consultant n’a accès ni aux listes globales des comptes et clients ni aux coordonnées et montants de facturation.

Les réponses d’erreur contiennent `success: false`, `data: null`, `message`, `code` et, pour la validation par champ, `errors`. Exemple :

```json
{"success":false,"data":null,"message":"Impossible de supprimer ce client : il possède des missions associées.","code":"BR-01"}
```

| Code HTTP | Signification |
| --- | --- |
| 401 | Session absente ou expirée |
| 403 | Opération interdite pour ce rôle |
| 404 | Ressource absente ou hors périmètre |
| 405 | Méthode indisponible |
| 409 | Conflit de données ou d’état |
| 422 | Corps invalide ou règle de saisie non satisfaite |
| 429 | Limite de tentatives de connexion atteinte |
