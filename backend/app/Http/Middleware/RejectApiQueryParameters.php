<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpFoundation\Response;

class RejectApiQueryParameters
{
    public function handle(Request $request, Closure $next): Response
    {
        app()->setLocale('fr');

        if ($request->query->count() > 0) {
            throw ValidationException::withMessages(['query' => ['Cette API ne prend pas en charge les paramètres de requête.']]);
        }

        return $next($request);
    }
}
