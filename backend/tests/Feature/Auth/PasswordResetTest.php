<?php

namespace Tests\Feature\Auth;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PasswordResetTest extends TestCase
{
    use RefreshDatabase;

    public function test_self_service_password_reset_is_unavailable(): void
    {
        foreach (['forgot-password', 'reset-password'] as $path) {
            $this->postJson('/api/v1/'.$path)->assertNotFound();
            $this->postJson('/'.$path)->assertNotFound();
        }
    }
}
