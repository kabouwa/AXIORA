<?php

namespace Database\Seeders;

use App\Enums\MissionStatus;
use App\Enums\TimesheetStatus;
use App\Enums\UserRole;
use App\Models\Assignment;
use App\Models\Customer;
use App\Models\Mission;
use App\Models\Timesheet;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class DemoSeeder extends Seeder
{
    public function run(): void
    {
        if (! app()->environment('local', 'testing')) {
            throw new \RuntimeException('Les données de démonstration sont réservées à un environnement local ou de test.');
        }

        DB::transaction(function (): void {
            if (User::query()->exists() || Customer::query()->exists()) {
                throw new \RuntimeException('Utilisez une base de démonstration vide.');
            }
            $password = 'Axiora-Demo-2026!';
            $manager = User::create(['name' => 'Responsable Démo', 'email' => 'manager@example.test', 'role' => UserRole::Manager, 'password' => $password]);
            $consultants = [];
            foreach (['A', 'B'] as $suffix) {
                $consultants[] = User::create([
                    'name' => 'Consultant '.$suffix,
                    'email' => 'consultant-'.strtolower($suffix).'@example.test',
                    'role' => UserRole::Consultant,
                    'password' => $password,
                ]);
            }

            $date = now('Africa/Casablanca')->subDay()->toDateString();
            $customers = [
                Customer::create(['name' => 'Atlas Démo', 'email' => 'atlas@example.test']),
                Customer::create(['name' => 'Rif Démo', 'email' => 'rif@example.test']),
            ];

            foreach (MissionStatus::cases() as $index => $status) {
                $mission = Mission::create([
                    'customer_id' => $customers[$index % 2]->id,
                    'title' => ['Cadrage de projet', 'Étude des processus', 'Audit des données'][$index],
                    'start_date' => $date,
                    'end_date' => $date,
                    'status' => $status,
                ]);
                foreach ($consultants as $position => $consultant) {
                    $assignment = Assignment::create([
                        'mission_id' => $mission->id,
                        'consultant_id' => $consultant->id,
                        'hourly_rate' => $position === 0 ? '300.00' : '0.00',
                    ]);
                    if ($status === MissionStatus::Planned) {
                        continue;
                    }
                    $review = match (true) {
                        $status === MissionStatus::Completed => TimesheetStatus::Approved,
                        $position === 1 => TimesheetStatus::Rejected,
                        default => TimesheetStatus::Pending,
                    };
                    Timesheet::create([
                        'assignment_id' => $assignment->id,
                        'work_date' => $date,
                        'hours' => '2.50',
                        'description' => 'Analyse et synthèse des résultats.',
                        'status' => $review,
                        'reviewed_by' => $review === TimesheetStatus::Pending ? null : $manager->id,
                        'reviewed_at' => $review === TimesheetStatus::Pending ? null : now(),
                        'rejection_reason' => $review === TimesheetStatus::Rejected ? 'Précisez le travail réalisé.' : null,
                    ]);
                }
            }
        });
    }
}
