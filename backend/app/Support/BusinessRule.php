<?php

namespace App\Support;

use RuntimeException;

class BusinessRule extends RuntimeException
{
    public function __construct(public readonly string $rule, string $message, public readonly int $status = 409)
    {
        parent::__construct($message);
    }

    public static function require(bool $condition, string $rule, string $message, int $status = 409): void
    {
        if (! $condition) {
            throw new self($rule, $message, $status);
        }
    }
}
