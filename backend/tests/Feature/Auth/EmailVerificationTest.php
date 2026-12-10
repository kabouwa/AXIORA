<?php

namespace Tests\Feature\Auth;

use Tests\TestCase;

class EmailVerificationTest extends TestCase
{
    public function test_public_verification_routes_are_unavailable(): void
    {
        $this->getJson('/api/v1/verify-email/1/hash')->assertNotFound();
        $this->postJson('/api/v1/email/verification-notification')->assertNotFound();
    }
}
