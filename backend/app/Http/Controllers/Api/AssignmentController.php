<?php

namespace App\Http\Controllers\Api;

use App\Enums\UserRole;
use App\Http\Requests\StoreAssignmentRequest;
use App\Http\Requests\UpdateAssignmentRequest;
use App\Http\Resources\AssignmentResource;
use App\Models\Assignment;
use App\Services\AssignmentService;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AssignmentController
{
    use AuthorizesRequests;

    public function index(Request $request): JsonResponse
    {
        $this->authorize('viewAny', Assignment::class);
        $query = Assignment::query()->with(['mission', 'consultant'])->orderBy('id');
        if ($request->user()->role === UserRole::Consultant) {
            $query->whereBelongsTo($request->user(), 'consultant');
        }

        return response()->json([
            'success' => true,
            'message' => 'Affectations récupérées.',
            'data' => AssignmentResource::collection($query->get())->resolve(),
        ]);
    }

    public function show(Assignment $assignment): JsonResponse
    {
        $this->authorize('view', $assignment);

        return response()->json([
            'success' => true,
            'message' => 'Affectation récupérée.',
            'data' => new AssignmentResource($assignment->load(['mission', 'consultant'])),
        ]);
    }

    public function store(StoreAssignmentRequest $request, AssignmentService $service): JsonResponse
    {
        $this->authorize('create', Assignment::class);
        $assignment = $service->store($request->user(), $request->validated());

        return response()->json([
            'success' => true,
            'message' => 'Affectation créée.',
            'data' => new AssignmentResource($assignment),
        ], 201);
    }

    public function update(UpdateAssignmentRequest $request, Assignment $assignment, AssignmentService $service): JsonResponse
    {
        $this->authorize('update', $assignment);
        $assignment = $service->update($request->user(), $assignment, $request->validated());

        return response()->json([
            'success' => true,
            'message' => 'Tarif mis à jour.',
            'data' => new AssignmentResource($assignment),
        ]);
    }

    public function destroy(Request $request, Assignment $assignment, AssignmentService $service): JsonResponse
    {
        $this->authorize('delete', $assignment);
        $service->destroy($request->user(), $assignment);

        return response()->json([
            'success' => true,
            'message' => 'Affectation supprimée.',
            'data' => null,
        ]);
    }
}
