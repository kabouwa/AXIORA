<?php

namespace App\Policies;

use App\Enums\UserRole;
use App\Models\Mission;
use App\Models\User;
use Illuminate\Auth\Access\Response;

class MissionPolicy
{
    public function viewAny(User $user): bool
    {
        return true;
    }

    public function view(User $user, Mission $mission): Response
    {
        return ($user->role === UserRole::Manager || $mission->assignments()->whereBelongsTo($user, 'consultant')->exists()) ? Response::allow() : Response::denyAsNotFound();
    }

    public function create(User $user): bool
    {
        return $user->role === UserRole::Manager;
    }

    public function update(User $user, Mission $mission): bool
    {
        return $user->role === UserRole::Manager;
    }

    public function delete(User $user, Mission $mission): bool
    {
        return $user->role === UserRole::Manager;
    }

    public function changeStatus(User $user, Mission $mission): bool
    {
        return $user->role === UserRole::Manager;
    }

    public function billing(User $user, Mission $mission): bool
    {
        return $user->role === UserRole::Manager;
    }
}
