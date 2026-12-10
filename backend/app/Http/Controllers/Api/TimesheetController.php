<?php

namespace App\Http\Controllers\Api;

use App\Enums\TimesheetStatus;
use App\Enums\UserRole;
use App\Http\Requests\ApiInput;
use App\Http\Resources\TimesheetResource;
use App\Models\Assignment;
use App\Models\Timesheet;
use App\Models\User;
use App\Services\TimesheetWorkflow;
use App\Support\BusinessRule;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class TimesheetController extends BusinessController
{
    public function index(Request $request)
    {
        $query = Timesheet::query()->with(['assignment', 'reviewer'])->orderBy('id');
        if ($request->user()->role === UserRole::Consultant) {
            $query->whereHas('assignment', fn ($query) => $query->whereBelongsTo($request->user(), 'consultant'));
        }

        return TimesheetResource::collection($query->get());
    }

    public function show(Request $request, Timesheet $timesheet): TimesheetResource
    {
        $this->visible($request, $timesheet);

        return $this->resource($timesheet);
    }

    public function store(ApiInput $request, TimesheetWorkflow $workflow): TimesheetResource
    {
        $this->consultant($request);
        $data = $request->fields($this->rules() + ['assignment_uuid' => ['required', 'uuid']]);

        return $this->writes->run($request->user(), function (User $actor) use ($workflow, $data) {
            $assignment = Assignment::query()->where('uuid', $data['assignment_uuid'])->whereBelongsTo($actor, 'consultant')->first();
            BusinessRule::require($assignment !== null, 'BR-04', 'Vous ne pouvez pas déclarer des heures pour cette mission ou pour un autre consultant.', 404);
            unset($data['assignment_uuid']);

            return $this->resource($workflow->save($actor, $assignment, $data, null));
        });
    }

    public function update(ApiInput $request, Timesheet $timesheet, TimesheetWorkflow $workflow): TimesheetResource
    {
        $this->consultant($request);
        $this->visible($request, $timesheet);
        $data = $request->fields($this->rules(true));

        return $this->writes->run($request->user(), fn (User $actor) => $this->resource($workflow->save($actor, $timesheet->assignment, $data, $timesheet)));
    }

    public function review(ApiInput $request, Timesheet $timesheet, TimesheetWorkflow $workflow): TimesheetResource
    {
        $this->manager($request, 'BR-06', 'Seul un responsable peut valider ou refuser une déclaration en attente.');
        $data = $request->fields([
            'status' => ['required', Rule::in(['approved', 'rejected'])],
            'rejection_reason' => ['required_if:status,rejected', 'nullable', 'string', 'max:16000'],
        ]);

        return $this->writes->run($request->user(), fn (User $actor) => $this->resource(
            $workflow->review($actor, $timesheet, TimesheetStatus::from($data['status']), $data['rejection_reason'] ?? null),
        ));
    }

    private function consultant(Request $request): void
    {
        BusinessRule::require($request->user()->role === UserRole::Consultant, 'BR-04', 'Seul un consultant peut déclarer ou corriger ses heures.', 403);
    }

    private function rules(bool $partial = false): array
    {
        $required = $partial ? ['sometimes', 'required'] : ['required'];
        $hours = ApiInput::decimal(1, 2400, 'BR-05', 'La durée doit être strictement positive, au plus égale à 24 heures et avoir deux décimales au maximum.');
        if ($partial) {
            array_unshift($hours, 'sometimes');
        }

        return [
            'work_date' => [...$required, 'date_format:Y-m-d'],
            'hours' => $hours,
            'description' => [...$required, 'string', 'max:16000'],
        ];
    }

    private function resource(Timesheet $timesheet): TimesheetResource
    {
        return new TimesheetResource($timesheet->load(['assignment', 'reviewer']));
    }
}
