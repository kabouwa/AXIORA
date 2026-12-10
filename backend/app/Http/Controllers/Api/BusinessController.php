<?php

namespace App\Http\Controllers\Api;

use App\Policies\AxioraPolicy;
use App\Services\BusinessWrite;
use App\Support\BusinessRule;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

abstract class BusinessController
{
    public function __construct(protected BusinessWrite $writes, protected AxioraPolicy $policy) {}

    protected function manager(Request $request, string $code = 'FORBIDDEN', string $message = 'Cette opération est réservée au responsable.'): void
    {
        BusinessRule::require($this->policy->manage($request->user()), $code, $message, 403);
    }

    protected function visible(Request $request, Model $record): void
    {
        $this->policy->view($request->user(), $record)->authorize();
    }

    protected function locked(Model $record): Model
    {
        return $record->newQuery()->lockForUpdate()->findOrFail($record->getKey());
    }

    protected function reference(string $model, string $field, string $uuid): Model
    {
        $record = $model::query()->where('uuid', $uuid)->lockForUpdate()->first();
        if (! $record) {
            throw ValidationException::withMessages([$field => ['La ressource sélectionnée est introuvable.']]);
        }

        return $record;
    }
}
