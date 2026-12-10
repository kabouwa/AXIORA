<?php

namespace Tests\Feature\Auth;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Foundation\Http\Middleware\ValidateCsrfToken;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthenticationTest extends TestCase
{
    use RefreshDatabase;

    public function test_spa_login_and_logout_for_both_roles(): void
    {
        config(['sanctum.stateful' => ['localhost:5173']]);
        $this->withHeader('Origin', 'http://localhost:5173');

        foreach (UserRole::cases() as $role) {
            $this->app['auth']->forgetGuards();
            $user = User::factory()->create(['role' => $role]);
            $this->get('/sanctum/csrf-cookie')->assertNoContent()->assertCookie('XSRF-TOKEN');
            $this->postJson('/api/auth/login', ['email' => strtoupper($user->email), 'password' => 'password'])
                ->assertOk()->assertJsonPath('data.uuid', $user->uuid)->assertJsonPath('data.role', $role->value)
                ->assertJsonMissingPath('data.id')->assertJsonMissingPath('data.password');
            $this->getJson('/api/auth/me')->assertOk()->assertJsonPath('data.uuid', $user->uuid);
            $this->postJson('/api/auth/logout')->assertNoContent();
            $this->get('/api/auth/me')->assertUnauthorized()->assertJsonPath('code', 'AUTH_REQUIRED');
        }
    }

    public function test_invalid_credentials_are_throttled(): void
    {
        $user = User::factory()->create();
        config(['sanctum.stateful' => ['localhost:5173']]);
        $this->withHeader('Origin', 'http://localhost:5173');
        $login = ['email' => $user->email, 'password' => 'wrong-password'];
        for ($attempt = 0; $attempt < 5; $attempt++) {
            $this->postJson('/api/auth/login', $login)->assertUnprocessable()->assertJsonPath('code', 'INVALID_CREDENTIALS');
        }
        $this->postJson('/api/auth/login', $login)->assertTooManyRequests();
        $this->assertGuest();
    }

    public function test_spa_checks_csrf_token_before_login(): void
    {
        $user = User::factory()->create();
        config([
            'sanctum.stateful' => ['localhost:5173'],
            'sanctum.middleware.validate_csrf_token' => EnforcedCsrfForTest::class,
        ]);
        $this->withHeader('Origin', 'http://localhost:5173')->withCredentials();
        $data = ['email' => $user->email, 'password' => 'password'];
        $this->postJson('/api/auth/login', $data)->assertStatus(419)->assertJsonPath('code', 'CSRF_REQUIRED');
        $csrf = $this->get('/sanctum/csrf-cookie')->assertNoContent();
        $session = config('session.cookie');
        $this->withCookie($session, $csrf->getCookie($session)->getValue());
        $this->postJson('/api/auth/login', $data, ['X-XSRF-TOKEN' => $csrf->getCookie('XSRF-TOKEN', false)->getValue()])
            ->assertOk()->assertJsonPath('data.uuid', $user->uuid);
    }

    public function test_login_without_a_stateful_origin_is_refused(): void
    {
        $user = User::factory()->create();
        $this->postJson('/api/auth/login', ['email' => $user->email, 'password' => 'password'])
            ->assertStatus(419)->assertJsonPath('code', 'CSRF_REQUIRED');
    }
}

class EnforcedCsrfForTest extends ValidateCsrfToken
{
    protected function runningUnitTests(): bool
    {
        return false;
    }
}
