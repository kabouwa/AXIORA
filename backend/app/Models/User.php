<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use App\Enums\UserRole;
use App\Models\Concerns\HasPublicUuid;
use App\Support\BusinessRule;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

#[Fillable(['name', 'email', 'password', 'role', 'specialty', 'phone'])]
#[Hidden(['password', 'remember_token'])]
class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasApiTokens, HasFactory, HasPublicUuid, Notifiable;

    public function assignments(): HasMany
    {
        return $this->hasMany(Assignment::class, 'consultant_id');
    }

    public function reviewedTimesheets(): HasMany
    {
        return $this->hasMany(Timesheet::class, 'reviewed_by');
    }

    /**
     * Lock account rows in the same order for mutations that share role and time limits.
     * The caller must be inside a transaction.
     */
    public function lockForApiWrite(): self
    {
        $current = self::query()->orderBy('id')->lockForUpdate()->get()->find($this->id);
        $token = $this->currentAccessToken();

        BusinessRule::require(
            $current && $current->role === $this->role
                && $token && $current->tokens()->whereKey($token->getKey())->lockForUpdate()->first() !== null,
            'AUTH_REQUIRED',
            'Veuillez vous reconnecter.',
            401,
        );

        return $current;
    }

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'role' => UserRole::class,
        ];
    }
}
