<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

Artisan::command('s', function () {
    $this->call('serve',[
        '--host' => 'localhost',
        '--port' => '80',
    ]);
})->purpose('Quick serve of application on the PHP development server (localhost:80)');
