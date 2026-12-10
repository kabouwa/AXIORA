<?php

namespace App\Services;

use App\Models\User;
use App\Support\BusinessRule;
use Closure;
use Illuminate\Support\Facades\DB;

class BusinessWrite
{
    public function run(User $actor, Closure $operation): mixed
    {
        return DB::transaction(function () use ($actor, $operation) {
            // Serialize writes on the account rows, in primary-key order, before touching business records.
            $accounts = User::query()->orderBy('id')->lockForUpdate()->get()->keyBy('id');
            $current = $accounts->get($actor->getKey());

            BusinessRule::require(
                $current !== null && hash_equals($current->sessionFingerprint(), $actor->sessionFingerprint()),
                'AUTH_REQUIRED',
                'Veuillez vous reconnecter.',
                401,
            );

            return $operation($current, $accounts);
        }, 3);
    }
}
