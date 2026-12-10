<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class RequireSpaSession
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = Auth::guard('web')->user();
        if (! $request->hasSession() || ! $user || ! hash_equals($user->sessionFingerprint(), (string) $request->session()->get('axiora_fingerprint'))) {
            if ($request->hasSession()) {
                Auth::guard('web')->logoutCurrentDevice();
                $request->session()->invalidate();
                $request->session()->regenerateToken();
            }

            return response()->json(['message' => 'Veuillez vous reconnecter.', 'code' => 'AUTH_REQUIRED'], 401);
        }

        return $next($request);
    }
}
