<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return response()->json([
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
    ], 200);

})->middleware('throttle:30,1')->name('about');
