<?php

namespace App\Http\Requests;

use App\Rules\PasswordByteLimit;
use Illuminate\Foundation\Http\FormRequest;

class ResetUserPasswordRequest extends FormRequest
{
    use RejectsUnexpectedFields;

    public function messages(): array
    {
        return [
            'current_password.required' => 'Veuillez saisir votre mot de passe actuel.',
            'current_password.string' => 'Votre mot de passe actuel est invalide.',
            'current_password.max' => 'Votre mot de passe actuel est invalide.',
        ];
    }

    public function rules(): array
    {
        return [
            'current_password' => ['required', 'string', 'max:255'],
            'password' => ['required', 'string', 'confirmed', 'min:12', 'max:255', new PasswordByteLimit],
            'password_confirmation' => ['required', 'string'],
        ];
    }
}
