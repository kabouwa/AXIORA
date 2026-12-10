<?php

namespace App\Services;

use App\Enums\MissionStatus;
use App\Enums\TimesheetStatus;
use App\Models\Assignment;
use App\Models\Mission;
use App\Models\Timesheet;
use App\Models\User;
use App\Support\BusinessRule;
use App\Support\Hundredths;
use Illuminate\Support\Facades\DB;

class TimesheetService
{
    public function store(User $actor, array $data): Timesheet
    {
        return DB::transaction(function () use ($actor, $data): Timesheet {
            $actor = $actor->lockForApiWrite();
            $assignment = $actor->assignments()->where('uuid', $data['assignment_uuid'])->first();
            BusinessRule::require($assignment !== null, 'BR-04', 'Vous ne pouvez pas déclarer des heures pour cette mission ou pour un autre consultant.', 404);
            unset($data['assignment_uuid']);

            return $this->save($actor, $assignment, $data, null);
        }, 3);
    }

    public function update(User $actor, Timesheet $timesheet, array $data): Timesheet
    {
        return DB::transaction(function () use ($actor, $timesheet, $data): Timesheet {
            $actor = $actor->lockForApiWrite();

            return $this->save($actor, $timesheet->assignment, $data, $timesheet);
        }, 3);
    }

    public function review(User $actor, Timesheet $timesheet, TimesheetStatus $status, ?string $reason): Timesheet
    {
        return DB::transaction(function () use ($actor, $timesheet, $status, $reason): Timesheet {
            return $this->applyReview($actor->lockForApiWrite(), $timesheet, $status, $reason);
        }, 3);
    }

    private function save(User $consultant, Assignment $assignment, array $data, ?Timesheet $existing): Timesheet
    {
        $mission = Mission::query()->lockForUpdate()->findOrFail($assignment->mission_id);
        $assignment = Assignment::query()->lockForUpdate()->findOrFail($assignment->id);
        BusinessRule::require($assignment->consultant_id === $consultant->id, 'BR-04', 'Vous ne pouvez pas déclarer des heures pour cette mission ou pour un autre consultant.', 403);
        if ($existing) {
            $existing = Timesheet::query()->lockForUpdate()->findOrFail($existing->id);
            $this->requireMutable($existing);
        }

        BusinessRule::require($mission->status === MissionStatus::InProgress, 'BR-08', 'La mission doit être en cours pour déclarer ou corriger des heures.');
        $date = $data['work_date'] ?? $existing->work_date->toDateString();
        $hours = $data['hours'] ?? $existing->hours;
        BusinessRule::require(
            $date >= $mission->start_date->toDateString() && $date <= $mission->end_date->toDateString()
                && $date <= now('Africa/Casablanca')->toDateString(),
            'BR-05',
            'La date de travail doit appartenir à la période de la mission et ne peut pas être future.',
            422,
        );
        $daily = Timesheet::query()->whereDate('work_date', $date)
            ->whereIn('status', [TimesheetStatus::Pending, TimesheetStatus::Approved])
            ->whereHas('assignment', fn ($query) => $query->whereBelongsTo($consultant, 'consultant'));
        if ($existing) {
            $daily->whereKeyNot($existing->id);
        }
        $total = Hundredths::parse($hours) + $daily->get(['hours'])->sum(fn (Timesheet $line): int => Hundredths::parse($line->hours));
        BusinessRule::require($total <= 2400, 'BR-05', 'Le total des heures déclarées pour cette journée ne peut pas dépasser 24 heures.', 422);

        $data += ['status' => TimesheetStatus::Pending, 'reviewed_by' => null, 'reviewed_at' => null, 'rejection_reason' => null];
        if ($existing) {
            $existing->update($data);

            return $existing;
        }

        return $assignment->timesheets()->create($data);
    }

    private function applyReview(User $manager, Timesheet $timesheet, TimesheetStatus $status, ?string $reason): Timesheet
    {
        $assignment = $timesheet->assignment;
        Mission::query()->lockForUpdate()->findOrFail($assignment->mission_id);
        Assignment::query()->lockForUpdate()->findOrFail($assignment->id);
        $timesheet = Timesheet::query()->lockForUpdate()->findOrFail($timesheet->id);
        $this->requireMutable($timesheet);
        BusinessRule::require($timesheet->status === TimesheetStatus::Pending, 'BR-06', 'Seul un responsable peut valider ou refuser une déclaration en attente.');
        $timesheet->update([
            'status' => $status,
            'reviewed_by' => $manager->id,
            'reviewed_at' => now(),
            'rejection_reason' => $status === TimesheetStatus::Rejected ? $reason : null,
        ]);

        return $timesheet;
    }

    private function requireMutable(Timesheet $timesheet): void
    {
        BusinessRule::require($timesheet->status !== TimesheetStatus::Approved, 'BR-07', 'Une déclaration approuvée ne peut plus être modifiée ou supprimée.');
    }
}
