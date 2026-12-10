<?php

namespace App\Http\Controllers\Api;

use App\Http\Requests\ResetUserPasswordRequest;
use App\Http\Requests\StoreUserRequest;
use App\Http\Requests\UpdateUserRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use App\Services\UserService;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class UserController
{
    use AuthorizesRequests;

    public function index(): JsonResponse
    {
        $this->authorize('viewAny', User::class);

        return response()->json([
            'success' => true,
            'message' => 'Comptes récupérés.',
            'data' => UserResource::collection(User::query()->orderBy('id')->get())->resolve(),
        ]);
    }

    public function show(User $user): JsonResponse
    {
        $this->authorize('view', $user);

        return response()->json([
            'success' => true,
            'message' => 'Compte récupéré.',
            'data' => new UserResource($user),
        ]);
    }

    public function store(StoreUserRequest $request, UserService $service): JsonResponse
    {
        $this->authorize('create', User::class);
        $user = $service->store($request->user(), $request->validated());

        return response()->json([
            'success' => true,
            'message' => 'Compte créé.',
            'data' => new UserResource($user),
        ], 201);
    }

    public function update(UpdateUserRequest $request, User $user, UserService $service): JsonResponse
    {
        $this->authorize('update', $user);
        $user = $service->update($request->user(), $user, $request->validated());

        return response()->json([
            'success' => true,
            'message' => 'Compte mis à jour.',
            'data' => new UserResource($user),
        ]);
    }

    public function destroy(Request $request, User $user, UserService $service): JsonResponse
    {
        $this->authorize('delete', $user);
        $service->destroy($request->user(), $user);

        return response()->json([
            'success' => true,
            'message' => 'Compte supprimé.',
            'data' => null,
        ]);
    }

    public function password(ResetUserPasswordRequest $request, User $user, UserService $service): JsonResponse
    {
        $this->authorize('resetPassword', $user);
        $user = $service->password($request->user(), $user, $request->validated());

        return response()->json([
            'success' => true,
            'message' => 'Mot de passe réinitialisé.',
            'data' => new UserResource($user),
        ]);
    }
}
