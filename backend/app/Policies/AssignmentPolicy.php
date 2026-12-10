<?php

namespace App\Policies;

use App\Enums\UserRole;
use App\Models\Assignment;
use App\Models\User;
use Illuminate\Auth\Access\Response;

class AssignmentPolicy
{
    public function viewAny(User $user): bool
    {
        return true;
    }

    public function view(User $user, Assignment $assignment): bool
    {
        return $user->role === UserRole::Manager || $assignment->consultant_id === $user->id;
    }

    public function create(User $user): bool
    {
        return $user->role === UserRole::Manager;
    }

    public function update(User $user, Assignment $assignment): bool
    {
        return $user->role === UserRole::Manager;
    }

    public function delete(User $user, Assignment $assignment): bool
    {
        return $user->role === UserRole::Manager;
    }
}
