<?php

namespace Tests\Unit;

use App\Support\Hundredths;
use PHPUnit\Framework\TestCase;

class HundredthsTest extends TestCase
{
    public function test_amounts_are_rounded_half_up_per_line(): void
    {
        $this->assertSame(1, Hundredths::charge(Hundredths::parse('0.01'), Hundredths::parse('0.50')));
        $this->assertSame('0.02', Hundredths::format(Hundredths::charge(1, 50) + Hundredths::charge(1, 50)));
        $this->assertSame('1500.00', Hundredths::format(Hundredths::charge(500, 30000)));
        $this->assertSame('0.00', Hundredths::format(Hundredths::charge(175, 0)));
    }
}
