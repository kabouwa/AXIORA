<?php

namespace Database\Seeders;

use App\Models\Customer;
use App\Models\User;
use RuntimeException;

class DemoSeeder extends DemoTableSeeder
{
    protected function seedTable(): void
    {
        if (User::query()->exists() || Customer::query()->exists()) {
            throw new RuntimeException('Utilisez une base de démonstration vide.');
        }

        $this->call([
            UserSeeder::class,
            CustomerSeeder::class,
            MissionSeeder::class,
            AssignmentSeeder::class,
            TimesheetSeeder::class,
        ]);
    }
}
