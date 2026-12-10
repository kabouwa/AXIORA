<?php

namespace App\Http\Controllers\Api;

use App\Http\Requests\LoginRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use App\Support\BusinessRule;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;

class AuthController
{
    public function login(LoginRequest $request): JsonResponse
    {
        $credentials = $request->validated();
        $key = 'axiora-login:'.hash('sha256', Str::transliterate($credentials['email']).'|'.$request->ip());
        BusinessRule::require(! RateLimiter::tooManyAttempts($key, 5), 'TOO_MANY_ATTEMPTS', 'Trop de tentatives de connexion.', 429);

        $guard = Auth::guard('web');
        if (! $guard->once($credentials)) {
            RateLimiter::hit($key, 60);
            throw new BusinessRule('INVALID_CREDENTIALS', 'Adresse électronique ou mot de passe incorrect.', 422);
        }

        $authenticated = $guard->user();
        [$user, $token] = DB::transaction(function () use ($authenticated): array {
            $user = User::query()->lockForUpdate()->find($authenticated->id);
            BusinessRule::require($user && $user->password === $authenticated->password, 'INVALID_CREDENTIALS', 'Adresse électronique ou mot de passe incorrect.', 422);

            return [$user, $user->createToken('auth-token', ['*'], now()->addMinutes(config('session.lifetime')))->plainTextToken];
        }, 3);
        RateLimiter::clear($key);

        return response()->json([
            'success' => true,
            'message' => 'Connexion réussie.',
            'data' => [
                'token' => $token,
                'token_type' => 'Bearer',
                'user' => new UserResource($user),
            ],
        ], 201);
    }

    public function user(Request $request): JsonResponse
    {
        return response()->json([
            'success' => true,
            'message' => 'Profil récupéré.',
            'data' => new UserResource($request->user()),
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'success' => true,
            'message' => 'Déconnexion réussie.',
            'data' => null,
        ]);
    }
}
