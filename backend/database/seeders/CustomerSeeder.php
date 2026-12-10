<?php

namespace Database\Seeders;

use App\Models\Customer;

class CustomerSeeder extends DemoTableSeeder
{
    protected function seedTable(): void
    {
        Customer::factory()->count(12)->create(fn () => [
            'contact_person' => fake()->name(),
            'phone' => fake()->numerify('05########'),
            'address' => fake()->address(),
            'industry' => fake()->randomElement(['Conseil', 'Transport', 'Industrie', 'Énergie', 'Formation']),
        ]);
    }
}
