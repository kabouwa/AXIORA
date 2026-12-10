<?php

use App\Http\Controllers\Api\AssignmentController;
use App\Http\Controllers\Api\CustomerController;
use App\Http\Controllers\Api\MissionController;
use App\Http\Controllers\Api\TimesheetController;
use App\Http\Controllers\Api\UserController;
use Illuminate\Support\Facades\Route;


Route::prefix('v1')->middleware('throttle:10,1')->group(function (): void {
    require __DIR__.'/auth.php';

    Route::middleware('auth:sanctum')->group(function (): void {
        // Users
        Route::apiResource('users', UserController::class);
        Route::patch('/users/{user}/password', [UserController::class, 'password']);

        // Customers
        Route::apiResource('customers', CustomerController::class);

        // Missions
        Route::apiResource('missions', MissionController::class);
        Route::patch('/missions/{mission}/status', [MissionController::class, 'status']);
        Route::get('/missions/{mission}/billing', [MissionController::class, 'billing']);

        // Assignments
        Route::apiResource('assignments', AssignmentController::class);

        // Timesheets
        Route::apiResource('timesheets', TimesheetController::class)->except('destroy');
        Route::patch('/timesheets/{timesheet}/review', [TimesheetController::class, 'review']);
    });
});
