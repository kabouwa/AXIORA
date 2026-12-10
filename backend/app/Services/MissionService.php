<?php

namespace App\Services;

use App\Enums\MissionStatus;
use App\Enums\TimesheetStatus;
use App\Models\Customer;
use App\Models\Mission;
use App\Models\Timesheet;
use App\Models\User;
use App\Support\BusinessRule;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class MissionService
{
    public function store(User $actor, array $data): Mission
    {
        return DB::transaction(function () use ($actor, $data): Mission {
            $actor->lockForApiWrite();
            $this->checkDates($data['start_date'], $data['end_date']);
            $customer = Customer::query()->where('uuid', $data['customer_uuid'])->lockForUpdate()->first() ?? throw ValidationException::withMessages(['customer_uuid' => ['La ressource sélectionnée est introuvable.']]);
            unset($data['customer_uuid']);
            $mission = $customer->missions()->create($data + ['status' => MissionStatus::Planned]);

            return $mission->setRelation('customer', $customer);
        }, 3);
    }

    public function update(User $actor, Mission $mission, array $data): Mission
    {
        return DB::transaction(function () use ($actor, $mission, $data): Mission {
            $actor->lockForApiWrite();
            $mission = Mission::query()->lockForUpdate()->findOrFail($mission->id);
            $this->requireOpen($mission);
            $start = $data['start_date'] ?? $mission->start_date->toDateString();
            $end = $data['end_date'] ?? $mission->end_date->toDateString();
            $this->checkDates($start, $end);
            BusinessRule::require(
                ! $this->timesheets($mission)->where(fn ($q) => $q->whereDate('work_date', '<', $start)->orWhereDate('work_date', '>', $end))->exists(),
                'BR-02',
                'Les nouvelles dates excluent une déclaration existante.',
            );
            if (isset($data['customer_uuid'])) {
                $customer = Customer::query()->where('uuid', $data['customer_uuid'])->lockForUpdate()->first() ?? throw ValidationException::withMessages(['customer_uuid' => ['La ressource sélectionnée est introuvable.']]);
                BusinessRule::require($customer->id === $mission->customer_id || ! $mission->assignments()->exists(), 'BR-08', 'Le client ne peut plus être changé après une affectation.');
                $data['customer_id'] = $customer->id;
                unset($data['customer_uuid']);
            }
            $mission->update($data);

            return $mission->load('customer');
        }, 3);
    }

    public function status(User $actor, Mission $mission, MissionStatus $status): Mission
    {
        return DB::transaction(function () use ($actor, $mission, $status): Mission {
            $actor->lockForApiWrite();
            $mission = Mission::query()->lockForUpdate()->findOrFail($mission->id);
            $next = match ($mission->status) {
                MissionStatus::Planned => MissionStatus::InProgress,
                MissionStatus::InProgress => MissionStatus::Completed,
                MissionStatus::Completed => null,
            };
            BusinessRule::require($next === $status, 'BR-08', 'Cette transition de statut est interdite.');
            if ($status === MissionStatus::Completed) {
                BusinessRule::require(
                    ! $this->timesheets($mission)->where('status', TimesheetStatus::Pending)->exists(),
                    'BR-08',
                    'Validez ou refusez les déclarations en attente avant de clôturer cette mission.',
                );
            }
            $mission->update(['status' => $status]);

            return $mission->load('customer');
        }, 3);
    }

    public function destroy(User $actor, Mission $mission): void
    {
        DB::transaction(function () use ($actor, $mission): void {
            $actor->lockForApiWrite();
            $mission = Mission::query()->lockForUpdate()->findOrFail($mission->id);
            $this->requireOpen($mission);
            BusinessRule::require(! $mission->assignments()->exists(), 'BR-08', 'Cette mission possède des affectations.');
            $mission->delete();
        }, 3);
    }

    private function timesheets(Mission $mission): Builder
    {
        return Timesheet::query()->whereHas('assignment', fn ($query) => $query->whereBelongsTo($mission));
    }

    private function requireOpen(Mission $mission): void
    {
        BusinessRule::require($mission->status !== MissionStatus::Completed, 'BR-08', 'Cette mission est terminée.');
    }

    private function checkDates(string $start, string $end): void
    {
        BusinessRule::require($end >= $start, 'BR-02', 'La date de fin ne peut pas être antérieure à la date de début.', 422);
    }
}
