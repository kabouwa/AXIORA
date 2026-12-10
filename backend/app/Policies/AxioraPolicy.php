<?php

namespace App\Policies;

use App\Enums\UserRole;
use App\Models\Assignment;
use App\Models\Mission;
use App\Models\Timesheet;
use App\Models\User;
use Illuminate\Auth\Access\Response;
use Illuminate\Database\Eloquent\Model;

class AxioraPolicy
{
    public function manage(User $user): bool
    {
        return $user->role === UserRole::Manager;
    }

    public function view(User $user, Model $record): Response
    {
        if ($this->manage($user)) {
            return Response::allow();
        }

        $owns = match (true) {
            $record instanceof Mission => $record->assignments()->whereBelongsTo($user, 'consultant')->exists(),
            $record instanceof Assignment => $record->consultant_id === $user->id,
            $record instanceof Timesheet => $record->assignment->consultant_id === $user->id,
            default => false,
        };

        return $owns ? Response::allow() : Response::denyAsNotFound('Ressource introuvable.');
    }
}
