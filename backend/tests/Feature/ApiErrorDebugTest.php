<?php

namespace Tests\Feature;

use Illuminate\Support\Facades\Route;
use RuntimeException;
use Tests\TestCase;

class ApiErrorDebugTest extends TestCase
{
    public function test_unexpected_errors_show_details_only_in_debug_mode(): void
    {
        Route::get('/api/test-error', fn () => throw new RuntimeException('Erreur de test'));

        config(['app.debug' => true]);
        $this->getJson('/api/test-error')->assertStatus(500)
            ->assertJsonPath('message', 'Erreur de test')
            ->assertJsonPath('exception', RuntimeException::class);

        config(['app.debug' => false]);
        $this->getJson('/api/test-error')->assertStatus(500)
            ->assertJsonPath('code', 'REQUEST_FAILED')
            ->assertJsonMissingPath('trace');
    }
}
