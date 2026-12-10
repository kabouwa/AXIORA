<?php

use Illuminate\Contracts\Http\Kernel;
use Illuminate\Http\Request;

require dirname(__DIR__, 2).'/vendor/autoload.php';
$app = require dirname(__DIR__, 2).'/bootstrap/app.php';
$kernel = $app->make(Kernel::class);
$kernel->bootstrap();

$job = json_decode(fgets(STDIN), true, flags: JSON_THROW_ON_ERROR);
$headers = ['HTTP_ACCEPT' => 'application/json', 'CONTENT_TYPE' => 'application/json'];
$login = Request::create('/api/v1/auth/login', 'POST', server: $headers, content: json_encode([
    'email' => $job['email'],
    'password' => 'password',
], JSON_THROW_ON_ERROR));
$response = $kernel->handle($login);
$kernel->terminate($login, $response);
if ($response->getStatusCode() !== 201) {
    throw new RuntimeException('The test account could not obtain a token.');
}
$token = json_decode($response->getContent(), true, flags: JSON_THROW_ON_ERROR)['data']['token'];
$app['auth']->forgetGuards();

echo "READY\n";
flush();
fgets(STDIN);
$request = Request::create(
    $job['path'],
    $job['method'],
    server: $headers + ['HTTP_AUTHORIZATION' => 'Bearer '.$token],
    content: json_encode($job['body'], JSON_THROW_ON_ERROR),
);
$response = $kernel->handle($request);
$kernel->terminate($request, $response);

echo json_encode(['status' => $response->getStatusCode(), 'body' => json_decode($response->getContent(), true)], JSON_THROW_ON_ERROR).PHP_EOL;
