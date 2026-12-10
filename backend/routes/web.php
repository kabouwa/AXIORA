<?php

use Illuminate\Support\Facades\Route;

const REQ_PER_MINUTES = 10;

Route::middleware('throttle:'.REQ_PER_MINUTES.',1')->group(function () {
    Route::any('/', fn () => response()->json([
        'success' => true,
        'message' => 'Welcome to '.config('app.name').' API V1 !',
        'data' => [
            'app_name' => config('app.name'),
            'version' => config('app.version'),
            'api_url' => config('app.url'),
            'app_url' => config('app.frontend_url'),
            'debug' => config('app.debug'),
            'status' => 'operational',
        ],
    ], 200))->name('about');

    Route::any('/health', fn () => response()->json([
        'success' => true,
        'message' => 'Service disponible.',
        'data' => [
            'status' => 'ok'
        ],
    ], 200))->name('health');
});
