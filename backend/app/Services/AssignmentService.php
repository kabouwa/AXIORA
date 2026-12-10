<?php

namespace App\Services;

use App\Enums\MissionStatus;
use App\Enums\UserRole;
use App\Models\Assignment;
use App\Models\Mission;
use App\Models\User;
use App\Support\BusinessRule;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class AssignmentService
{
    public function store(User $actor, array $data): Assignment
    {
        return DB::transaction(function () use ($actor, $data): Assignment {
            $actor->lockForApiWrite();
            $mission = Mission::query()->where('uuid', $data['mission_uuid'])->lockForUpdate()->first() ?? throw ValidationException::withMessages(['mission_uuid' => ['La ressource sélectionnée est introuvable.']]);
            $consultant = User::query()->where('uuid', $data['consultant_uuid'])->lockForUpdate()->first() ?? throw ValidationException::withMessages(['consultant_uuid' => ['La ressource sélectionnée est introuvable.']]);
            $this->requireOpen($mission);
            BusinessRule::require($consultant->role === UserRole::Consultant, 'BR-03', 'Seul un consultant peut être affecté.', 422);
            $duplicate = 'Ce consultant est déjà affecté à cette mission.';
            BusinessRule::require(! $mission->assignments()->whereBelongsTo($consultant, 'consultant')->exists(), 'BR-03', $duplicate);
            try {
                $assignment = $mission->assignments()->create([
                    'consultant_id' => $consultant->id,
                    'hourly_rate' => $data['hourly_rate'],
                ]);
            } catch (UniqueConstraintViolationException) {
                throw new BusinessRule('BR-03', $duplicate);
            }

            return $assignment->load(['mission', 'consultant']);
        }, 3);
    }

    public function update(User $actor, Assignment $assignment, array $data): Assignment
    {
        return DB::transaction(function () use ($actor, $assignment, $data): Assignment {
            $actor->lockForApiWrite();
            $assignment = $this->editable($assignment);
            $assignment->update($data);

            return $assignment->load(['mission', 'consultant']);
        }, 3);
    }

    public function destroy(User $actor, Assignment $assignment): void
    {
        DB::transaction(function () use ($actor, $assignment): void {
            $actor->lockForApiWrite();
            $this->editable($assignment)->delete();
        }, 3);
    }

    private function editable(Assignment $assignment): Assignment
    {
        $mission = Mission::query()->lockForUpdate()->findOrFail($assignment->mission_id);
        $assignment = Assignment::query()->lockForUpdate()->findOrFail($assignment->id);
        $this->requireOpen($mission);
        BusinessRule::require(
            ! $assignment->timesheets()->exists(),
            'BR-09',
            'Cette affectation possède des déclarations de temps : son tarif ne peut plus être modifié et elle ne peut pas être supprimée.',
        );

        return $assignment;
    }

    private function requireOpen(Mission $mission): void
    {
        BusinessRule::require($mission->status !== MissionStatus::Completed, 'BR-08', 'Cette mission est terminée.');
    }
}
