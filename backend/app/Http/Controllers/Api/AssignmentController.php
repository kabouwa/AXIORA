<?php

namespace App\Http\Controllers\Api;

use App\Enums\MissionStatus;
use App\Enums\UserRole;
use App\Http\Requests\ApiInput;
use App\Http\Resources\AssignmentResource;
use App\Models\Assignment;
use App\Models\Mission;
use App\Models\User;
use App\Support\BusinessRule;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Http\Request;

class AssignmentController extends BusinessController
{
    public function index(Request $request)
    {
        $query = Assignment::query()->with(['mission', 'consultant'])->orderBy('id');
        if ($request->user()->role === UserRole::Consultant) {
            $query->whereBelongsTo($request->user(), 'consultant');
        }

        return AssignmentResource::collection($query->get());
    }

    public function show(Request $request, Assignment $assignment): AssignmentResource
    {
        $this->visible($request, $assignment);

        return $this->resource($assignment);
    }

    public function store(ApiInput $request): AssignmentResource
    {
        $this->manager($request);
        $data = $request->fields([
            'mission_uuid' => ['required', 'uuid'],
            'consultant_uuid' => ['required', 'uuid'],
            'hourly_rate' => $this->rateRules(),
        ]);

        return $this->writes->run($request->user(), function () use ($data) {
            $mission = $this->reference(Mission::class, 'mission_uuid', $data['mission_uuid']);
            $consultant = $this->reference(User::class, 'consultant_uuid', $data['consultant_uuid']);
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

            return $this->resource($assignment);
        });
    }

    public function update(ApiInput $request, Assignment $assignment): AssignmentResource
    {
        $this->manager($request);
        $data = $request->fields(['hourly_rate' => $this->rateRules()]);

        return $this->writes->run($request->user(), function () use ($assignment, $data) {
            $assignment = $this->editable($assignment);
            $assignment->update($data);

            return $this->resource($assignment);
        });
    }

    public function destroy(Request $request, Assignment $assignment)
    {
        $this->manager($request);

        return $this->writes->run($request->user(), function () use ($assignment) {
            $this->editable($assignment)->delete();

            return response()->noContent();
        });
    }

    private function editable(Assignment $assignment): Assignment
    {
        $mission = Mission::query()->lockForUpdate()->findOrFail($assignment->mission_id);
        $assignment = $this->locked($assignment);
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

    private function resource(Assignment $assignment): AssignmentResource
    {
        return new AssignmentResource($assignment->load(['mission', 'consultant']));
    }

    private function rateRules(): array
    {
        return ApiInput::decimal(0, 9999999999, 'BR-09', 'Le tarif horaire doit être compris entre 0 et 99 999 999,99 MAD, avec deux décimales au maximum.');
    }
}
