<?php

use Illuminate\Contracts\Http\Kernel;
use Illuminate\Http\Request;

require dirname(__DIR__, 2).'/vendor/autoload.php';
$app = require dirname(__DIR__, 2).'/bootstrap/app.php';
$kernel = $app->make(Kernel::class);
$kernel->bootstrap();
$app['config']->set('sanctum.stateful', ['localhost:5173']);

$job = json_decode(fgets(STDIN), true, flags: JSON_THROW_ON_ERROR);
$headers = [
    'HTTP_ORIGIN' => 'http://localhost:5173',
    'HTTP_ACCEPT' => 'application/json',
    'CONTENT_TYPE' => 'application/json',
];
$login = Request::create('/api/auth/login', 'POST', server: $headers, content: json_encode([
    'email' => $job['email'],
    'password' => 'password',
], JSON_THROW_ON_ERROR));
$response = $kernel->handle($login);
$kernel->terminate($login, $response);
if ($response->getStatusCode() !== 200) {
    throw new RuntimeException('The test account could not start a session.');
}
$cookies = [];
foreach ($response->headers->getCookies() as $cookie) {
    $cookies[$cookie->getName()] = $cookie->getValue();
}
$app['auth']->forgetGuards();

echo "READY\n";
flush();
fgets(STDIN);
$request = Request::create(
    $job['path'],
    $job['method'],
    cookies: $cookies,
    server: $headers,
    content: json_encode($job['body'], JSON_THROW_ON_ERROR),
);
$response = $kernel->handle($request);
$kernel->terminate($request, $response);

echo json_encode(['status' => $response->getStatusCode(), 'body' => json_decode($response->getContent(), true)], JSON_THROW_ON_ERROR).PHP_EOL;
