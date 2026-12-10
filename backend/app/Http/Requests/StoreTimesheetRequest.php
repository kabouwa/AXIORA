<?php

namespace App\Http\Requests;

use App\Support\BusinessRule;
use Illuminate\Contracts\Validation\Validator;
use Illuminate\Foundation\Http\FormRequest;

class StoreTimesheetRequest extends FormRequest
{
    use RejectsUnexpectedFields;

    public function rules(): array
    {
        return [
            'assignment_uuid' => ['required', 'uuid'],
            'work_date' => ['required', 'date_format:Y-m-d'],
            'hours' => ['required', 'bail', 'string', 'decimal:0,2', 'numeric', 'between:0.01,24'],
            'description' => ['required', 'string', 'max:16000'],
        ];
    }

    protected function failedValidation(Validator $validator): void
    {
        if ($validator->errors()->has('hours')) {
            throw new BusinessRule('BR-05', 'La durée doit être comprise entre 0,01 et 24 heures et comporter au plus deux décimales.', 422);
        }

        parent::failedValidation($validator);
    }
}
