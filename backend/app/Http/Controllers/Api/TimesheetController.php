<?php

namespace App\Http\Controllers\Api;

use App\Enums\TimesheetStatus;
use App\Enums\UserRole;
use App\Http\Requests\ReviewTimesheetRequest;
use App\Http\Requests\StoreTimesheetRequest;
use App\Http\Requests\UpdateTimesheetRequest;
use App\Http\Resources\TimesheetResource;
use App\Models\Timesheet;
use App\Services\TimesheetService;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class TimesheetController
{
    use AuthorizesRequests;

    public function index(Request $request): JsonResponse
    {
        $this->authorize('viewAny', Timesheet::class);
        $query = Timesheet::query()->with(['assignment', 'reviewer'])->orderBy('id');
        if ($request->user()->role === UserRole::Consultant) {
            $query->whereHas('assignment', fn ($query) => $query->whereBelongsTo($request->user(), 'consultant'));
        }

        return response()->json([
            'success' => true,
            'message' => 'Déclarations récupérées.',
            'data' => TimesheetResource::collection($query->get())->resolve(),
        ]);
    }

    public function show(Timesheet $timesheet): JsonResponse
    {
        $this->authorize('view', $timesheet);

        return response()->json([
            'success' => true,
            'message' => 'Déclaration récupérée.',
            'data' => new TimesheetResource($timesheet->load(['assignment', 'reviewer'])),
        ]);
    }

    public function store(StoreTimesheetRequest $request, TimesheetService $service): JsonResponse
    {
        $this->authorize('create', Timesheet::class);
        $timesheet = $service->store($request->user(), $request->validated());

        return response()->json([
            'success' => true,
            'message' => 'Déclaration créée.',
            'data' => new TimesheetResource($timesheet->load(['assignment', 'reviewer'])),
        ], 201);
    }

    public function update(UpdateTimesheetRequest $request, Timesheet $timesheet, TimesheetService $service): JsonResponse
    {
        $this->authorize('update', $timesheet);
        $timesheet = $service->update($request->user(), $timesheet, $request->validated());

        return response()->json([
            'success' => true,
            'message' => 'Déclaration corrigée.',
            'data' => new TimesheetResource($timesheet->load(['assignment', 'reviewer'])),
        ]);
    }

    public function review(ReviewTimesheetRequest $request, Timesheet $timesheet, TimesheetService $service): JsonResponse
    {
        $this->authorize('review', $timesheet);
        $timesheet = $service->review(
            $request->user(), $timesheet, TimesheetStatus::from($request->validated('status')),
            $request->validated('rejection_reason'),
        );

        return response()->json([
            'success' => true,
            'message' => 'Déclaration examinée.',
            'data' => new TimesheetResource($timesheet->load(['assignment', 'reviewer'])),
        ]);
    }
}
