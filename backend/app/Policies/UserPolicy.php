<?php

namespace App\Policies;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Auth\Access\Response;

class UserPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->role === UserRole::Manager;
    }

    public function view(User $user, User $account): bool
    {
        return $user->role === UserRole::Manager;
    }

    public function create(User $user): bool
    {
        return $user->role === UserRole::Manager;
    }

    public function update(User $user, User $account): bool
    {
        return $user->role === UserRole::Manager;
    }

    public function delete(User $user, User $account): bool
    {
        return $user->role === UserRole::Manager;
    }

    public function resetPassword(User $user, User $account): bool
    {
        return $this->update($user, $account);
    }
}
