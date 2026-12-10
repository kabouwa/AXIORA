<?php

namespace App\Http\Requests;

use App\Rules\PasswordByteLimit;
use Illuminate\Foundation\Http\FormRequest;

class ResetUserPasswordRequest extends FormRequest
{
    use RejectsUnexpectedFields;

    public function rules(): array
    {
        return [
            'password' => ['required', 'string', 'confirmed', 'min:12', 'max:255', new PasswordByteLimit],
            'password_confirmation' => ['required', 'string'],
        ];
    }
}
