<?php

namespace App\Support;

final class Hundredths
{
    public static function parse(string|int|float $value): int
    {
        [$whole, $fraction] = array_pad(explode('.', (string) $value, 2), 2, '');

        return (int) $whole * 100 + (int) str_pad($fraction, 2, '0');
    }

    public static function format(int $value): string
    {
        return sprintf('%d.%02d', intdiv($value, 100), $value % 100);
    }

    public static function charge(int $hours, int $rate): int
    {
        return intdiv($hours * $rate + 50, 100);
    }
}
