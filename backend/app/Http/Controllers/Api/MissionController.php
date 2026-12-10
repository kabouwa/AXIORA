<?php

namespace App\Http\Controllers\Api;

use App\Enums\MissionStatus;
use App\Enums\UserRole;
use App\Http\Requests\ChangeMissionStatusRequest;
use App\Http\Requests\StoreMissionRequest;
use App\Http\Requests\UpdateMissionRequest;
use App\Http\Resources\MissionResource;
use App\Models\Mission;
use App\Services\BillingService;
use App\Services\MissionService;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class MissionController
{
    use AuthorizesRequests;

    public function index(Request $request): JsonResponse
    {
        $this->authorize('viewAny', Mission::class);
        $query = Mission::query()->with('customer')->orderBy('id');
        if ($request->user()->role === UserRole::Consultant) {
            $query->whereHas('assignments', fn ($query) => $query->where('consultant_id', $request->user()->id));
        }

        return response()->json([
            'success' => true,
            'message' => 'Missions récupérées.',
            'data' => MissionResource::collection($query->get())->resolve(),
        ]);
    }

    public function show(Mission $mission): JsonResponse
    {
        $this->authorize('view', $mission);

        return response()->json([
            'success' => true,
            'message' => 'Mission récupérée.',
            'data' => new MissionResource($mission->load('customer')),
        ]);
    }

    public function store(StoreMissionRequest $request, MissionService $service): JsonResponse
    {
        $this->authorize('create', Mission::class);
        $mission = $service->store($request->user(), $request->validated());

        return response()->json([
            'success' => true,
            'message' => 'Mission créée.',
            'data' => new MissionResource($mission),
        ], 201);
    }

    public function update(UpdateMissionRequest $request, Mission $mission, MissionService $service): JsonResponse
    {
        $this->authorize('update', $mission);
        $mission = $service->update($request->user(), $mission, $request->validated());

        return response()->json([
            'success' => true,
            'message' => 'Mission mise à jour.',
            'data' => new MissionResource($mission),
        ]);
    }

    public function destroy(Request $request, Mission $mission, MissionService $service): JsonResponse
    {
        $this->authorize('delete', $mission);
        $service->destroy($request->user(), $mission);

        return response()->json([
            'success' => true,
            'message' => 'Mission supprimée.',
            'data' => null,
        ]);
    }

    public function status(ChangeMissionStatusRequest $request, Mission $mission, MissionService $service): JsonResponse
    {
        $this->authorize('changeStatus', $mission);
        $mission = $service->status($request->user(), $mission, MissionStatus::from($request->validated('status')));

        return response()->json([
            'success' => true,
            'message' => 'Statut mis à jour.',
            'data' => new MissionResource($mission),
        ]);
    }

    public function billing(Mission $mission, BillingService $billing): JsonResponse
    {
        $this->authorize('billing', $mission);

        return response()->json([
            'success' => true,
            'message' => 'Facturation calculée.',
            'data' => $billing->calculate($mission),
        ]);
    }
}
