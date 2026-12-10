<?php

namespace App\Http\Controllers\Api;

use App\Http\Requests\ApiInput;
use App\Http\Resources\UserResource;
use App\Support\BusinessRule;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;

class AuthController
{
    public function login(ApiInput $request): UserResource
    {
        $credentials = $request->fields([
            'email' => ['required', 'email', 'max:255'],
            'password' => ['required', 'string', 'max:255'],
        ]);
        BusinessRule::require($request->hasSession(), 'CSRF_REQUIRED', 'Initialisez la session et le jeton CSRF.', 419);
        $key = 'axiora-login:'.hash('sha256', Str::transliterate($credentials['email']).'|'.$request->ip());
        BusinessRule::require(! RateLimiter::tooManyAttempts($key, 5), 'TOO_MANY_ATTEMPTS', 'Trop de tentatives de connexion.', 429);

        $guard = Auth::guard('web');
        if (! $guard->once($credentials)) {
            RateLimiter::hit($key, 60);
            throw new BusinessRule('INVALID_CREDENTIALS', 'Adresse électronique ou mot de passe incorrect.', 422);
        }

        $guard->login($guard->user());
        RateLimiter::clear($key);
        $request->session()->regenerate();
        $request->session()->put('axiora_fingerprint', $guard->user()->sessionFingerprint());

        return new UserResource($guard->user());
    }

    public function me(Request $request): UserResource
    {
        return new UserResource($request->user());
    }

    public function logout(Request $request): Response
    {
        Auth::guard('web')->logoutCurrentDevice();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return response()->noContent();
    }
}
