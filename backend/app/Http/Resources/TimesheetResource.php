<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class TimesheetResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'uuid' => $this->uuid,
            'assignment_uuid' => $this->assignment->uuid,
            'work_date' => $this->work_date->toDateString(),
            'hours' => $this->hours,
            'description' => $this->description,
            'status' => $this->status,
            'reviewer_uuid' => $this->reviewer?->uuid,
            'reviewed_at' => $this->reviewed_at?->toISOString(),
            'rejection_reason' => $this->rejection_reason,
            'created_at' => $this->created_at->toISOString(),
            'updated_at' => $this->updated_at->toISOString(),
        ];
    }
}
