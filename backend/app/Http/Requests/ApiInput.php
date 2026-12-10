<?php

namespace App\Http\Requests;

use App\Support\BusinessRule;
use App\Support\Hundredths;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class ApiInput extends FormRequest
{
    public function fields(array $rules): array
    {
        $input = $this->all();
        if (array_diff_key($input, $rules)) {
            throw ValidationException::withMessages(['request' => ['La requête contient des champs non autorisés.']]);
        }

        if ($this->isJson()) {
            $input = $this->preserveDecimals($input);
        }

        if (is_string($input['email'] ?? null)) {
            $input['email'] = Str::lower(trim($input['email']));
        }

        $translator = app('translator');
        $locale = $translator->getLocale();
        $translator->setLocale('fr');
        try {
            return Validator::make($input, $rules)->validate();
        } finally {
            $translator->setLocale($locale);
        }
    }

    private function preserveDecimals(array $input): array
    {
        $fields = array_filter(array_intersect_key($input, ['hours' => true, 'hourly_rate' => true]),
            fn (mixed $value): bool => is_int($value) || is_float($value));
        if ($fields === []) {
            return $input;
        }

        // Preserve each number's original spelling before PHP can round a JSON float.
        $pattern = <<<'REGEX'
        /"(?:[^"\\]++|\\.)*"|-?(?:0|[1-9][0-9]*)(?:\.[0-9]+)?(?:[eE][+-]?[0-9]+)?/s
        REGEX;
        $quoted = preg_replace_callback($pattern, fn (array $token): string => str_starts_with($token[0], '"')
            ? $token[0]
            : '"'.$token[0].'"', $this->getContent());
        $numbers = json_decode($quoted ?? '', true);

        return array_replace($input, array_intersect_key($numbers ?? [], $fields));
    }

    public static function decimal(int $minimum, int $maximum, string $rule, string $message): array
    {
        return ['required', function (string $attribute, mixed $value) use ($minimum, $maximum, $rule, $message): void {
            $valid = (is_string($value) || is_int($value) || is_float($value))
                && preg_match('/^\d{1,8}(?:\.\d{1,2})?$/D', (string) $value)
                && ($scaled = Hundredths::parse($value)) >= $minimum
                && $scaled <= $maximum;
            BusinessRule::require((bool) $valid, $rule, $message, 422);
        }];
    }

    public static function password(): array
    {
        return ['required', 'string', 'confirmed', 'min:12', 'max:255',
            function (string $attribute, mixed $value, \Closure $fail): void {
                if (is_string($value) && config('hashing.driver', 'bcrypt') === 'bcrypt' && strlen($value) > 72) {
                    $fail('Le mot de passe ne peut pas dépasser 72 octets.');
                }
            },
        ];
    }
}
