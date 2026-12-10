<?php

namespace Database\Seeders;

use App\Enums\MissionStatus;
use App\Models\Customer;
use App\Models\Mission;

class MissionSeeder extends DemoTableSeeder
{
    protected function seedTable(): void
    {
        $today = today('Africa/Casablanca')->toImmutable();
        foreach (Customer::orderBy('id')->get() as $customer) {
            foreach (MissionStatus::cases() as $status) {
                $start = match ($status) {
                    MissionStatus::Planned => $today->addDays(7),
                    MissionStatus::InProgress => $today->subDays(7),
                    MissionStatus::Completed => $today->subDays(35),
                };
                Mission::factory()->for($customer)->create([
                    'description' => fake()->paragraph(),
                    'start_date' => $start->toDateString(),
                    'end_date' => $start->addDays(14)->toDateString(),
                    'status' => $status,
                ]);
            }
        }
    }
}
