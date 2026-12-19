<?php

namespace Database\Seeders;

use App\Enums\MissionStatus;
use App\Enums\TimesheetStatus;
use App\Enums\UserRole;
use App\Models\Assignment;
use App\Models\Timesheet;
use App\Models\User;

class TimesheetSeeder extends DemoTableSeeder
{
    protected function seedTable(): void
    {
        $managers = User::where('role', UserRole::Manager)->orderBy('id')->get();
        $assignments = Assignment::with('mission')->whereHas('mission', fn ($query) => $query->where('status', '!=', MissionStatus::Planned))->orderBy('id')->get();

        $statuses = [TimesheetStatus::Approved, TimesheetStatus::Pending, TimesheetStatus::Rejected];
        for ($index = 0; $index < 50; $index++) {
            $assignment = $assignments[$index % $assignments->count()];
            $day = intdiv($index, $assignments->count());
            $hours = fake()->randomElement(['1.50', '1.75', '2.00', '3.25', '4.00']);
            $status = $assignment->mission->status === MissionStatus::Completed
                ? TimesheetStatus::Approved
                : $statuses[$index % count($statuses)];
            $reviewer = $status === TimesheetStatus::Pending ? null : $managers[$index % $managers->count()];
            Timesheet::factory()->for($assignment)->create([
                'work_date' => $assignment->mission->start_date->copy()->addDays($day)->toDateString(),
                'hours' => $hours,
                'status' => $status,
                'reviewed_by' => $reviewer?->id,
                'reviewed_at' => $reviewer ? now() : null,
                'rejection_reason' => $status === TimesheetStatus::Rejected ? 'Précisez le travail réalisé.' : null,
            ]);
        }
    }
}
