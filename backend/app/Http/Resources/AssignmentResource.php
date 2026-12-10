<?php

namespace App\Http\Resources;

use App\Enums\UserRole;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AssignmentResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'uuid' => $this->uuid,
            'mission_uuid' => $this->mission->uuid,
            'consultant_uuid' => $this->consultant->uuid,
            'hourly_rate' => $this->when($request->user()->role === UserRole::Manager, $this->hourly_rate),
            'created_at' => $this->created_at->toISOString(),
            'updated_at' => $this->updated_at->toISOString(),
        ];
    }
}
