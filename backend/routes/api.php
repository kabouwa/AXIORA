<?php

use App\Http\Controllers\Api\AssignmentController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CustomerController;
use App\Http\Controllers\Api\MissionController;
use App\Http\Controllers\Api\TimesheetController;
use App\Http\Controllers\Api\UserController;
use App\Http\Middleware\RequireSpaSession;
use Illuminate\Support\Facades\Route;

Route::get('/health', fn () => ['data' => ['status' => 'ok']]);
Route::post('/auth/login', [AuthController::class, 'login']);

Route::middleware(['auth:sanctum', RequireSpaSession::class])->group(function (): void {
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::get('/auth/me', [AuthController::class, 'me']);
    Route::patch('/users/{user}/password', [UserController::class, 'password']);
    Route::patch('/missions/{mission}/status', [MissionController::class, 'status']);
    Route::get('/missions/{mission}/billing', [MissionController::class, 'billing']);
    Route::patch('/timesheets/{timesheet}/review', [TimesheetController::class, 'review']);

    Route::patch('/users/{user}', [UserController::class, 'update'])->name('users.update');
    Route::patch('/customers/{customer}', [CustomerController::class, 'update'])->name('customers.update');
    Route::patch('/missions/{mission}', [MissionController::class, 'update'])->name('missions.update');
    Route::patch('/assignments/{assignment}', [AssignmentController::class, 'update'])->name('assignments.update');
    Route::patch('/timesheets/{timesheet}', [TimesheetController::class, 'update'])->name('timesheets.update');

    Route::apiResource('users', UserController::class)->except('update');
    Route::apiResource('customers', CustomerController::class)->except('update');
    Route::apiResource('missions', MissionController::class)->except('update');
    Route::apiResource('assignments', AssignmentController::class)->except('update');
    Route::apiResource('timesheets', TimesheetController::class)->except(['update', 'destroy']);
});
