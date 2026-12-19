<?php

namespace App\Http\Requests;

use App\Enums\UserRole;
use App\Rules\PasswordByteLimit;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreUserRequest extends FormRequest
{
    use RejectsUnexpectedFields;

    protected function prepareForValidation(): void
    {
        if (is_string($this->input('email'))) {
            $this->merge(['email' => strtolower(trim($this->input('email')))]);
        }
    }

    public function rules(): array
    {
        $email = Rule::unique('users');

        return [
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', $email],
            'role' => ['required', Rule::enum(UserRole::class)],
            'specialty' => ['nullable', 'string', 'max:255'],
            'phone' => ['nullable', 'string', 'regex:/^0[567][0-9]{8}$/D'],
            'password' => ['required', 'string', 'confirmed', 'min:8', 'max:255', new PasswordByteLimit],
            'password_confirmation' => ['required', 'string'],
        ];
    }
}
