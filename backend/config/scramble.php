<?php

use App\Http\Middleware\EnsureScrambleDebugEnabled;
use Dedoc\Scramble\SecurityDocumentation\MiddlewareAuthSecurityStrategy;

return [
    'api_path' => 'api/v1',
    'security_strategy' => MiddlewareAuthSecurityStrategy::class,
    'info' => [
        'version' => '1.0.0',
        'description' => 'API de gestion du cabinet de conseil AXIORA.',
    ],
    'middleware' => ['web', EnsureScrambleDebugEnabled::class],
];
