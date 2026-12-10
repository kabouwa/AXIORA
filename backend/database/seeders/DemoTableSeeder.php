<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use RuntimeException;

abstract class DemoTableSeeder extends Seeder
{
    final public function run(): void
    {
        if (! app()->environment('local', 'testing')) {
            throw new RuntimeException('Les données de démonstration sont réservées à un environnement local ou de test.');
        }

        DB::transaction(fn () => $this->seedTable());
    }

    abstract protected function seedTable(): void;
}
