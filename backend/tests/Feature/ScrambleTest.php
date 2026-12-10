<?php

namespace Tests\Feature;

use Tests\TestCase;

class ScrambleTest extends TestCase
{
    public function test_both_scramble_endpoints_are_hidden_without_debug(): void
    {
        config(['app.debug' => false]);

        $this->get('/docs/api')->assertNotFound();
        $this->getJson('/docs/api.json')->assertNotFound();
    }

    public function test_debug_mode_exposes_the_documentation_and_bearer_scheme(): void
    {
        config(['app.debug' => true]);

        $this->get('/docs/api')->assertOk()->assertSee('AXIORA');
        $response = $this->getJson('/docs/api.json')->assertOk();
        $response->assertJsonStructure(['openapi', 'paths', 'security', 'components' => ['securitySchemes']]);
        $this->assertStringEndsWith('/api/v1', $response->json('servers.0.url'));
        $this->assertContains('bearer', array_column($response->json('components.securitySchemes'), 'scheme'));
        $this->assertSame([], $response->json('paths')['/auth/login']['post']['security']);
    }
}
