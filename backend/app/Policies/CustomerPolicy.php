<?php

namespace App\Policies;

use App\Enums\UserRole;
use App\Models\Customer;
use App\Models\User;

class CustomerPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->role === UserRole::Manager;
    }

    public function view(User $user, Customer $customer): bool
    {
        return $user->role === UserRole::Manager;
    }

    public function create(User $user): bool
    {
        return $user->role === UserRole::Manager;
    }

    public function update(User $user, Customer $customer): bool
    {
        return $user->role === UserRole::Manager;
    }

    public function delete(User $user, Customer $customer): bool
    {
        return $user->role === UserRole::Manager;
    }
}
