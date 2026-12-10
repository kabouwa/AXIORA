<?php

namespace Tests\Feature;

use Tests\TestCase;

class ApiRoutingTest extends TestCase
{
    public function test_unsupported_method_returns_a_technical_message(): void
    {
        $this->getJson('/api/v1/auth/login')->assertMethodNotAllowed()
            ->assertJsonPath('code', 'METHOD_NOT_ALLOWED')
            ->assertJsonPath('message', 'This HTTP method is not supported for this endpoint.');
    }

    public function test_unknown_routes_return_json(): void
    {
        foreach (['/api/v1/missing', '/api/auth/me'] as $path) {
            $this->get($path)->assertNotFound()->assertExactJson([
                'success' => false,
                'message' => 'Route not found.',
                'code' => 'NOT_FOUND',
                'data' => [],
            ]);
        }
    }

    public function test_api_throttle_expires_after_one_minute(): void
    {
        $this->freezeTime();
        for ($request = 0; $request < 10; $request++) {
            $this->postJson('/api/v1/auth/login', [])->assertUnprocessable();
        }
        $this->postJson('/api/v1/auth/login', [])->assertTooManyRequests()->assertHeader('Retry-After');
        $this->travel(61)->seconds();
        $this->postJson('/api/v1/auth/login', [])->assertUnprocessable();
    }
}
