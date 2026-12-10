<?php

namespace App\Http\Requests;

use Illuminate\Validation\Validator;

trait RejectsUnexpectedFields
{
    public function withValidator(Validator $validator): void
    {
        if (array_diff_key($this->all(), $this->rules())) {
            $validator->after(function (Validator $validator): void {
                $validator->errors()->add('request', 'La requête contient des champs non autorisés.');
            });
        }
    }
}
