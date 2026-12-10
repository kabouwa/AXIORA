<?php

namespace App\Http\Requests;

use App\Enums\MissionStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ChangeMissionStatusRequest extends FormRequest
{
    use RejectsUnexpectedFields;

    public function rules(): array
    {
        return [
            'status' => ['required', Rule::enum(MissionStatus::class)],
        ];
    }
}
