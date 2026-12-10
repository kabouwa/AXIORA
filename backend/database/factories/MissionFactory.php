<?php

namespace Database\Factories;

use App\Enums\MissionStatus;
use App\Models\Customer;
use Illuminate\Database\Eloquent\Factories\Factory;

class MissionFactory extends Factory
{
    public function definition(): array
    {
        $date = now('Africa/Casablanca')->toDateString();

        return [
            'customer_id' => Customer::factory(),
            'title' => fake()->sentence(3),
            'start_date' => $date,
            'end_date' => $date,
            'status' => MissionStatus::Planned,
        ];
    }
}
