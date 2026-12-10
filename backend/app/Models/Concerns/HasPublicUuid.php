<?php

namespace App\Models\Concerns;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Support\Str;

trait HasPublicUuid
{
    use HasUuids;

    public static function bootHasPublicUuid(): void
    {
        static::updating(function (self $model): void {
            if ($model->isDirty('uuid')) {
                throw new \LogicException('A public UUID cannot be changed.');
            }
        });
    }

    public function uniqueIds(): array
    {
        return ['uuid'];
    }

    public function newUniqueId(): string
    {
        return (string) Str::uuid();
    }

    public function getRouteKeyName(): string
    {
        return 'uuid';
    }
}
