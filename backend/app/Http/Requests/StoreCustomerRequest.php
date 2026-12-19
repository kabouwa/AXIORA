<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreCustomerRequest extends FormRequest
{
    use RejectsUnexpectedFields;

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255'],
            'phone' => ['nullable', 'string', 'regex:/^0[567][0-9]{8}$/D'],
            'address' => ['nullable', 'string', 'max:16000'],
            'contact_person' => ['nullable', 'string', 'max:255'],
            'industry' => ['nullable', 'string', 'max:150'],
        ];
    }
}
