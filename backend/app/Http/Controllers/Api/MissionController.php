<?php

namespace App\Http\Controllers\Api;

use App\Enums\MissionStatus;
use App\Enums\TimesheetStatus;
use App\Enums\UserRole;
use App\Http\Requests\ApiInput;
use App\Http\Resources\MissionResource;
use App\Models\Customer;
use App\Models\Mission;
use App\Models\Timesheet;
use App\Services\MissionBilling;
use App\Support\BusinessRule;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class MissionController extends BusinessController
{
    public function index(Request $request)
    {
        $query = Mission::query()->with('customer')->orderBy('id');
        if ($request->user()->role === UserRole::Consultant) {
            $query->whereHas('assignments', fn ($query) => $query->where('consultant_id', $request->user()->id));
        }

        return MissionResource::collection($query->get());
    }

    public function show(Request $request, Mission $mission): MissionResource
    {
        $this->visible($request, $mission);

        return new MissionResource($mission->load('customer'));
    }

    public function store(ApiInput $request): MissionResource
    {
        $this->manager($request);
        $data = $this->input($request);

        return $this->writes->run($request->user(), function () use ($data) {
            $this->checkDates($data['start_date'], $data['end_date']);
            $customer = $this->reference(Customer::class, 'customer_uuid', $data['customer_uuid']);
            unset($data['customer_uuid']);
            $mission = $customer->missions()->create($data + ['status' => MissionStatus::Planned]);

            return new MissionResource($mission->setRelation('customer', $customer));
        });
    }

    public function update(ApiInput $request, Mission $mission): MissionResource
    {
        $this->manager($request);
        $data = $this->input($request, true);

        return $this->writes->run($request->user(), function () use ($mission, $data) {
            $mission = $this->locked($mission);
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
                $customer = $this->reference(Customer::class, 'customer_uuid', $data['customer_uuid']);
                BusinessRule::require($customer->id === $mission->customer_id || ! $mission->assignments()->exists(), 'BR-08', 'Le client ne peut plus être changé après une affectation.');
                $data['customer_id'] = $customer->id;
                unset($data['customer_uuid']);
            }
            $mission->update($data);

            return new MissionResource($mission->load('customer'));
        });
    }

    public function status(ApiInput $request, Mission $mission): MissionResource
    {
        $this->manager($request);
        $status = MissionStatus::from($request->fields(['status' => ['required', Rule::enum(MissionStatus::class)]])['status']);

        return $this->writes->run($request->user(), function () use ($mission, $status) {
            $mission = $this->locked($mission);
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

            return new MissionResource($mission->load('customer'));
        });
    }

    public function destroy(Request $request, Mission $mission)
    {
        $this->manager($request);

        return $this->writes->run($request->user(), function () use ($mission) {
            $mission = $this->locked($mission);
            $this->requireOpen($mission);
            BusinessRule::require(! $mission->assignments()->exists(), 'BR-08', 'Cette mission possède des affectations.');
            $mission->delete();

            return response()->noContent();
        });
    }

    public function billing(Request $request, Mission $mission, MissionBilling $billing)
    {
        $this->manager($request);

        return response()->json(['data' => $billing->calculate($mission)]);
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

    private function input(ApiInput $request, bool $partial = false): array
    {
        $required = $partial ? ['sometimes', 'required'] : ['required'];

        return $request->fields([
            'customer_uuid' => [...$required, 'uuid'],
            'title' => [...$required, 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:16000'],
            'start_date' => [...$required, 'date_format:Y-m-d'],
            'end_date' => [...$required, 'date_format:Y-m-d'],
        ]);
    }
}
