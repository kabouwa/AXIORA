<?php

namespace App\Policies;

use App\Enums\UserRole;
use App\Models\Timesheet;
use App\Models\User;
use Illuminate\Auth\Access\Response;

class TimesheetPolicy
{
    public function viewAny(User $user): bool
    {
        return true;
    }

    public function view(User $user, Timesheet $timesheet): Response
    {
        return ($user->role === UserRole::Manager || $timesheet->assignment->consultant_id === $user->id) ? Response::allow() : Response::denyAsNotFound();
    }

    public function create(User $user): bool
    {
        return $user->role === UserRole::Consultant;
    }

    public function update(User $user, Timesheet $timesheet): Response
    {
        return $user->role !== UserRole::Consultant
            ? Response::deny()
            : ($timesheet->assignment->consultant_id === $user->id ? Response::allow() : Response::denyAsNotFound());
    }

    public function review(User $user, Timesheet $timesheet): Response
    {
        return $user->role === UserRole::Manager
            ? Response::allow()
            : Response::deny('Seul un responsable peut valider ou refuser une déclaration en attente.', 'BR-06');
    }
}
