<?php

namespace Database\Seeders;

use App\Models\Customer;

class CustomerSeeder extends DemoTableSeeder
{
    protected function seedTable(): void
    {
        Customer::factory()->count(50)->create(fn () => [
            'contact_person' => fake()->name(),
            'phone' => fake()->regexify('0[567][0-9]{8}'),
            'address' => fake()->address(),
            'industry' => fake()->randomElement(['Conseil', 'Transport', 'Industrie', 'Énergie', 'Formation']),
        ]);
    }
}
