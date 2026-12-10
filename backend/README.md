# AXIORA — API du cabinet de conseil

API JSON pour gérer les comptes, les clients, les missions, les affectations et les déclarations de temps. Le responsable traite les déclarations et consulte la facturation calculée en MAD. Le consultant consulte son périmètre et déclare ses heures.

## Démarrage local

Prérequis vérifiés pendant le développement : PHP 8.5 64 bits, Composer 2, Laravel 13 et Sanctum 4. Utiliser MySQL 8.0.16 ou ultérieur avec `pdo_mysql`. Les tests ordinaires utilisent `pdo_sqlite`.

Depuis `backend/`, en PowerShell :

```powershell
composer install
Copy-Item .env.example .env
php artisan key:generate
```

Créer une base MySQL vide et renseigner ses paramètres `DB_*` dans `.env`. Lancer ensuite :

```powershell
php artisan migrate
php artisan db:seed
php artisan serve --host=localhost --port=8000
```

Créer `.env` uniquement s’il est absent. Le seeder est facultatif, réservé à `local` ou `testing`, et exige une base métier vide. Utiliser la base appropriée avant d’exécuter les commandes. La définition des colonnes utilisateur est dans la migration de création. Une base déjà migrée avec l’ancien schéma doit être remplacée par une base locale vide pour démarrer avec ce schéma.

| Compte de démonstration | Rôle |
| --- | --- |
| `manager@example.test` | Responsable |
| `consultant-a@example.test` | Consultant |

Les deux comptes fixes et les treize comptes générés utilisent `Axiora-Demo-2026!`. Les comptes de production doivent être provisionnés séparément avec des mots de passe propres à l’environnement.

## Organisation

- `routes/api.php` déclare le contrat HTTP. `app/Http` contient les contrôleurs, la validation, les ressources JSON et l’authentification Bearer.
- `app/Models`, `app/Enums` et `app/Policies` contiennent les relations, les statuts et les contrôles d’accès.
- `app/Services` coordonne les transactions, la validation métier des déclarations et le calcul facturable.
- `database/` contient les migrations, les factories et le seeder explicite. `tests/` contient les suites HTTP, arithmétique et de concurrence.

Relations : client → missions → affectations → déclarations. Un utilisateur consultant possède des affectations et un utilisateur responsable peut examiner des déclarations. Les suppressions de lignes référencées sont restreintes par les clés étrangères. Les réponses utilisent des UUID v4 publics.

## Règles métier

| Code | Mise en œuvre |
| --- | --- |
| BR-01 | Suppression d’un client refusée dès qu’une mission le référence. |
| BR-02 | Dates inclusives et cohérentes. Toute déclaration existante doit rester dans la période. |
| BR-03 | Affectation réservée aux consultants et paire mission–consultant unique. |
| BR-04 | Déclaration et correction réservées au consultant propriétaire. |
| BR-05 | Date métier et total journalier de 24 h sur toutes les missions, hors refus. |
| BR-06 | Examen par un responsable et motif obligatoire en cas de refus. La correction remet la déclaration en attente. |
| BR-07 | Déclaration approuvée figée. |
| BR-08 | Transitions explicites planifiée → en cours → terminée, avec clôture impossible tant qu’une déclaration est en attente. |
| BR-09 | Tarif positif ou nul, identité fixe et tarif/suppression bloqués dès la première déclaration. |
| BR-10 | Somme des montants approuvés, arrondis ligne par ligne. |
| BR-11 | Gestion des comptes par un responsable, avec révocation après changement de rôle ou réinitialisation du mot de passe. |

Choix v1 : dates métier à Casablanca, horodatages UTC, décimales sérialisées à deux chiffres, historique conservé sans suppression de déclaration. Une mission terminée est figée, la réaffectation d’un client est bloquée dès la première affectation et la suppression d’une mission exige qu’elle soit ouverte et sans affectations. Un responsable ne peut ni se supprimer ni changer son propre rôle, ce qui protège aussi le dernier responsable. Les comptes liés à des affectations ou examens sont protégés. Les mots de passe exigent confirmation et au moins 12 caractères, dans la limite de 72 octets avec bcrypt.

Les mutations verrouillent d’abord les comptes dans l’ordre de leur clé primaire. Ce verrou commun privilégie la simplicité pour le volume du projet et couvre le total journalier entre missions et les changements de rôle. Les opérations verrouillent ensuite les lignes métier concernées et revalident leur état dans la transaction. Les transactions sont réessayées jusqu’à trois fois en cas d’interblocage. MySQL applique aussi les contraintes numériques et de dates. Les mêmes valeurs sont vérifiées dans le code pour les tests SQLite.

## Documentation interactive

Avec `APP_DEBUG=true`, ouvrir `/docs/api`. Le document OpenAPI est disponible à `/docs/api.json`. Les deux routes renvoient `404` lorsque le mode debug est désactivé.

## Vérification

```powershell
php artisan route:list --path=api
php artisan test
php vendor/bin/pint --test
```

Pour les tests concurrents, utiliser une **base MySQL jetable** nommée `axiora_test` ou `axiora_test_<suffixe>`. Chaque test recrée les tables de cette base. Dans un terminal de test, définir `DB_CONNECTION=mysql`, `DB_DATABASE=axiora_test`, `DB_HOST`, `DB_PORT`, `DB_USERNAME`, `DB_PASSWORD` et laisser `DB_URL` vide, puis lancer :

```powershell
$env:AXIORA_MYSQL_RACE_TESTS = '1'
php artisan test tests/Integration/MySqlConcurrencyTest.php
```

Le contrat HTTP, la configuration Bearer et les exemples sont dans [docs/API.md](docs/API.md). Les tests backend ne remplacent pas les six tests frontend requis par le projet OFPPT.
