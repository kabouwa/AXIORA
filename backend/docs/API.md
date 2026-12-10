# Contrat HTTP AXIORA

## Session SPA

Les requêtes utilisent `Accept: application/json`. En développement, utiliser `http://localhost:5173` pour Vite et `http://localhost:8000` pour l’API, avec le même nom d’hôte. Configurer `FRONTEND_URL=http://localhost:5173` et `SANCTUM_STATEFUL_DOMAINS=localhost:5173,localhost:8000`.

En production, utiliser HTTPS et un proxy de même origine ou des sous-domaines du même site. Par exemple, avec `app.example.com` et `api.example.com`, configurer `FRONTEND_URL=https://app.example.com`, `SANCTUM_STATEFUL_DOMAINS=app.example.com,api.example.com`, `SESSION_DOMAIN=.example.com`, `SESSION_SECURE_COOKIE=true`, `SESSION_SAME_SITE=lax` et `APP_DEBUG=false`. Pour une seule origine, omettre `SESSION_DOMAIN` afin de limiter le cookie à l’hôte. Le pilote de session se configure avec `SESSION_DRIVER`. La session est régénérée à la connexion et invalidée à la déconnexion. Un changement de rôle ou de mot de passe invalide les anciennes sessions du compte au prochain accès, et révoque ses anciens jetons.

1. Appeler `GET /sanctum/csrf-cookie` avec les cookies.
2. Envoyer le cookie et le contenu URL-décodé de `XSRF-TOKEN` dans l’en-tête `X-XSRF-TOKEN` lors de `POST /api/auth/login`.
3. Conserver les cookies sur les requêtes suivantes et utiliser la valeur courante de `XSRF-TOKEN` pour chaque mutation. Après un `419`, réinitialiser le cookie CSRF. Après un `401`, ouvrir une nouvelle session.

Avec Fetch, utiliser `credentials: 'include'` et renseigner `X-XSRF-TOKEN` sur les mutations. Avec Axios, utiliser `withCredentials: true` et `withXSRFToken: true`.

Exemple Bash avec le compte de démonstration :

```bash
api=http://localhost:8000
origin=http://localhost:5173
cookies=$(mktemp)
curl -sS -c "$cookies" -H "Origin: $origin" "$api/sanctum/csrf-cookie"
xsrf=$(awk '$6 == "XSRF-TOKEN" {print $7}' "$cookies" | python -c 'import sys, urllib.parse; print(urllib.parse.unquote(sys.stdin.read().strip()))')
curl -sS -b "$cookies" -c "$cookies" -H "Origin: $origin" \
  -H 'Accept: application/json' -H 'Content-Type: application/json' \
  -H "X-XSRF-TOKEN: $xsrf" \
  -d '{"email":"manager@example.test","password":"Axiora-Demo-2026!"}' "$api/api/auth/login"
curl -sS -b "$cookies" -H "Origin: $origin" -H 'Accept: application/json' "$api/api/auth/me"
rm -f "$cookies"
```

## Routes

Les noms entre accolades représentent toujours des UUID et les collections sont ordonnées de façon déterministe. M désigne le responsable, C le consultant. Le périmètre du consultant se limite à ses propres affectations, missions associées et déclarations.

| Méthode | Route | Accès | Corps ou résultat |
| --- | --- | --- | --- |
| GET | `/api/health` | Public | `status` |
| POST | `/api/auth/login` | Public | `email`, `password` |
| POST | `/api/auth/logout` | M/C | Session invalidée |
| GET | `/api/auth/me` | M/C | Compte courant |
| GET / POST | `/api/users` | M | Liste / `name`, `email`, `role`, `specialty?`, `password`, `password_confirmation` |
| GET / PATCH / DELETE | `/api/users/{user}` | M | Détail / nom, email, rôle ou spécialité / suppression sous conditions |
| PATCH | `/api/users/{user}/password` | M | `password`, `password_confirmation` |
| GET / POST | `/api/customers` | M | Liste / `name`, `email`, `phone?`, `address?`, `contact_person?`, `industry?` |
| GET / PATCH / DELETE | `/api/customers/{customer}` | M | Détail / champs du client / suppression sous conditions |
| GET | `/api/missions` | M/C | Liste |
| POST | `/api/missions` | M | `customer_uuid`, `title`, `description?`, `start_date`, `end_date` |
| GET | `/api/missions/{mission}` | M/C | Détail |
| PATCH / DELETE | `/api/missions/{mission}` | M | Champs de création / suppression sous conditions |
| PATCH | `/api/missions/{mission}/status` | M | `status` |
| GET | `/api/missions/{mission}/billing` | M | `mission_uuid`, `approved_hours`, `billable_amount`, `currency` |
| GET | `/api/assignments` | M/C | Liste |
| POST | `/api/assignments` | M | `mission_uuid`, `consultant_uuid`, `hourly_rate` |
| GET | `/api/assignments/{assignment}` | M/C | Détail |
| PATCH / DELETE | `/api/assignments/{assignment}` | M | `hourly_rate` / suppression sous conditions |
| GET | `/api/timesheets` | M/C | Liste |
| POST | `/api/timesheets` | C | `assignment_uuid`, `work_date`, `hours`, `description` |
| GET | `/api/timesheets/{timesheet}` | M/C | Détail |
| PATCH | `/api/timesheets/{timesheet}` | C | `work_date`, `hours`, `description` |
| PATCH | `/api/timesheets/{timesheet}/review` | M | `status` approuvé ou refusé, `rejection_reason` obligatoire pour `rejected` |

Les rôles sont `manager` et `consultant`. Les missions utilisent `planned`, `in_progress`, `completed`. Les déclarations utilisent `pending`, `approved`, `rejected`. Les créations définissent le statut côté serveur. Les champs suivis de `?` sont facultatifs et acceptent `null`. Pour les mises à jour partielles, envoyer seulement les champs à modifier.

## Réponses et conventions

Une création renvoie `201`. Les lectures et mises à jour renvoient `200` avec une enveloppe `data`. Une liste vide renvoie `{"data":[]}`. Les suppressions et la déconnexion renvoient `204`.

Exemple de création d’une affectation :

```json
{"mission_uuid":"a5225153-9ac0-443a-a8d6-10a1db1089b8","consultant_uuid":"fd6b1028-71ab-440d-97a3-3e0a89e8dc89","hourly_rate":"300.00"}
```

Exemple de réponse de facturation :

```json
{"data":{"mission_uuid":"a5225153-9ac0-443a-a8d6-10a1db1089b8","approved_hours":"5.00","billable_amount":"1500.00","currency":"MAD"}}
```

Les dates métier sont au format `YYYY-MM-DD` dans le fuseau `Africa/Casablanca`. Les horodatages ISO 8601 sont en UTC. Les champs décimaux acceptent un nombre JSON ou une chaîne à deux décimales au maximum. Pour les calculs, convertir heures et tarifs en centièmes d’heure et centimes. Pour chaque déclaration approuvée, multiplier ces entiers, ajouter 50, puis diviser par 100 avec troncature entière. Additionner les montants arrondis par ligne. Les déclarations en attente ou refusées contribuent zéro. Les montants et durées sont rendus sous forme de chaînes à deux décimales.

Les ressources renvoient leurs champs publics et les horodatages. Une mission inclut `customer_uuid` et le résumé `customer` avec `uuid` et `name`. Une affectation inclut `mission_uuid` et `consultant_uuid`. `hourly_rate` est réservé au responsable. Une déclaration inclut `assignment_uuid`, `reviewer_uuid` et `reviewed_at`, les deux derniers étant nuls avant l’examen. Le consultant n’a accès ni aux listes globales des comptes et clients ni aux coordonnées et montants de facturation.

Les réponses d’erreur contiennent `message`, `code` et, pour la validation par champ, `errors`. Exemple :

```json
{"message":"Impossible de supprimer ce client : il possède des missions associées.","code":"BR-01"}
```

| Code HTTP | Signification |
| --- | --- |
| 401 | Session absente ou expirée |
| 403 | Opération interdite pour ce rôle |
| 404 | Ressource absente ou hors périmètre |
| 405 | Méthode indisponible |
| 409 | Conflit de données ou d’état |
| 419 | Jeton CSRF absent ou expiré |
| 422 | Corps invalide ou règle de saisie non satisfaite |
| 429 | Limite de tentatives de connexion atteinte |
