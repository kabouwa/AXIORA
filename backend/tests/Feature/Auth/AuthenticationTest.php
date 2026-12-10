<?php

namespace Tests\Feature\Auth;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthenticationTest extends TestCase
{
    use RefreshDatabase;

    public function test_bearer_login_and_logout_for_both_roles(): void
    {
        foreach (UserRole::cases() as $role) {
            $this->app['auth']->forgetGuards();
            $this->flushHeaders();
            $user = User::factory()->create(['role' => $role]);
            $token = $this->postJson('/api/v1/auth/login', ['email' => strtoupper($user->email), 'password' => 'password'])
                ->assertCreated()->assertJsonPath('success', true)->assertJsonPath('data.token_type', 'Bearer')
                ->assertJsonPath('data.user.uuid', $user->uuid)->assertJsonPath('data.user.role', $role->value)
                ->assertJsonMissingPath('data.user.id')->assertJsonMissingPath('data.user.password')->json('data.token');
            $other = $user->createToken('other-device')->plainTextToken;
            $this->app['auth']->forgetGuards();
            $this->withToken($token)->getJson('/api/v1/auth/me')->assertOk()->assertJsonPath('data.uuid', $user->uuid);
            $this->postJson('/api/v1/auth/logout')->assertOk()->assertJsonPath('data', null);
            $this->app['auth']->forgetGuards();
            $this->get('/api/v1/auth/me')->assertUnauthorized()->assertJsonPath('code', 'AUTH_REQUIRED');
            $this->app['auth']->forgetGuards();
            $this->withToken($other)->getJson('/api/v1/auth/me')->assertOk();
        }
    }

    public function test_invalid_credentials_are_throttled(): void
    {
        $user = User::factory()->create();
        $login = ['email' => $user->email, 'password' => 'wrong-password'];
        for ($attempt = 0; $attempt < 5; $attempt++) {
            $this->postJson('/api/v1/auth/login', $login)->assertUnprocessable()->assertJsonPath('code', 'INVALID_CREDENTIALS');
        }
        $this->postJson('/api/v1/auth/login', $login)->assertTooManyRequests();
        $this->assertGuest();
    }

    public function test_role_change_revokes_all_bearer_tokens(): void
    {
        $manager = User::factory()->create(['role' => UserRole::Manager]);
        $consultant = User::factory()->create();
        $tokens = [
            $consultant->createToken('first')->plainTextToken,
            $consultant->createToken('second')->plainTextToken,
        ];

        $this->withToken($manager->createToken('manager')->plainTextToken)
            ->patchJson('/api/v1/users/'.$consultant->uuid, ['role' => 'manager'])
            ->assertOk()->assertJsonPath('data.role', 'manager');

        foreach ($tokens as $token) {
            $this->app['auth']->forgetGuards();
            $this->withToken($token)->getJson('/api/v1/auth/me')->assertUnauthorized();
        }
    }

    public function test_expired_tokens_and_guest_access_are_refused(): void
    {
        $user = User::factory()->create();
        $token = $user->createToken('expired', ['*'], now()->subSecond())->plainTextToken;
        $this->withToken($token)->getJson('/api/v1/auth/me')->assertUnauthorized();
        $this->flushHeaders()->getJson('/api/v1/auth/me')->assertUnauthorized();
        $this->getJson('/sanctum/csrf-cookie')->assertNotFound();
    }
}
