<?php

namespace App\Http\Requests;

use App\Support\BusinessRule;
use Illuminate\Contracts\Validation\Validator;
use Illuminate\Foundation\Http\FormRequest;

class StoreAssignmentRequest extends FormRequest
{
    use RejectsUnexpectedFields;

    public function rules(): array
    {
        return [
            'mission_uuid' => ['required', 'uuid'],
            'consultant_uuid' => ['required', 'uuid'],
            'hourly_rate' => ['required', 'bail', 'string', 'decimal:0,2', 'numeric', 'between:0,99999999.99'],
        ];
    }

    protected function failedValidation(Validator $validator): void
    {
        if ($validator->errors()->has('hourly_rate')) {
            throw new BusinessRule('BR-09', 'Le tarif horaire doit être positif ou nul et comporter au plus deux décimales.', 422);
        }

        parent::failedValidation($validator);
    }
}
