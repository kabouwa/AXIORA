<?php

namespace App\Services;

use App\Models\User;
use App\Support\BusinessRule;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class UserService
{
    public function store(User $actor, array $data): User
    {
        return DB::transaction(function () use ($actor, $data): User {
            $actor->lockForApiWrite();
            unset($data['password_confirmation']);

            return User::create($data);
        }, 3);
    }

    public function update(User $actor, User $user, array $data): User
    {
        return DB::transaction(function () use ($actor, $user, $data): User {
            $actor = $actor->lockForApiWrite();
            $user = User::query()->lockForUpdate()->findOrFail($user->id);

            $roleChanged = isset($data['role']) && $data['role'] !== $user->role->value;
            if ($roleChanged) {
                BusinessRule::require(! $actor->is($user), 'BR-11', 'Vous ne pouvez pas modifier votre propre rôle.');
                $this->requireUnlinked($user);
            }
            $user->update($data);
            if ($roleChanged) {
                $user->tokens()->delete();
            }

            return $user;
        }, 3);
    }

    public function password(User $actor, User $user, array $data): User
    {
        return DB::transaction(function () use ($actor, $user, $data): User {
            $actor = $actor->lockForApiWrite();
            if (! Hash::check($data['current_password'], $actor->password)) {
                throw ValidationException::withMessages([
                    'current_password' => 'Votre mot de passe actuel est incorrect.',
                ]);
            }

            $user = User::query()->lockForUpdate()->findOrFail($user->id);
            $user->update(['password' => Hash::make($data['password'])]);
            $user->tokens()->delete();

            return $user;
        }, 3);
    }

    public function destroy(User $actor, User $user): void
    {
        DB::transaction(function () use ($actor, $user): void {
            $actor = $actor->lockForApiWrite();
            $user = User::query()->lockForUpdate()->findOrFail($user->id);
            BusinessRule::require(! $actor->is($user), 'BR-11', 'Vous ne pouvez pas supprimer votre propre compte.');
            $this->requireUnlinked($user);
            $user->tokens()->delete();
            $user->delete();
        }, 3);
    }

    private function requireUnlinked(User $user): void
    {
        BusinessRule::require(
            ! $user->assignments()->exists() && ! $user->reviewedTimesheets()->exists(),
            'BR-11',
            'Ce compte est associé à des affectations ou à des déclarations examinées.',
        );
    }
}
