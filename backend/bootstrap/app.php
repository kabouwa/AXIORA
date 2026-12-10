<?php

use App\Http\ApiErrors;
use App\Http\Middleware\EnsureEmailIsVerified;
use App\Http\Middleware\RejectApiQueryParameters;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;
use Laravel\Sanctum\Http\Middleware\EnsureFrontendRequestsAreStateful;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->redirectGuestsTo(fn () => null);
        $middleware->api(prepend: [
            EnsureFrontendRequestsAreStateful::class,
        ], append: [RejectApiQueryParameters::class]);

        $middleware->alias([
            'verified' => EnsureEmailIsVerified::class,
        ]);

        //
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->render([ApiErrors::class, 'render']);
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('*') || $request->expectsJson(),
        );
    })->create();
