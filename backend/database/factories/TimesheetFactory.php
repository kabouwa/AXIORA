<?php

namespace Database\Factories;

use App\Enums\MissionStatus;
use App\Enums\TimesheetStatus;
use App\Models\Assignment;
use App\Models\Mission;
use Illuminate\Database\Eloquent\Factories\Factory;

class TimesheetFactory extends Factory
{
    public function definition(): array
    {
        return [
            'assignment_id' => Assignment::factory()->for(
                Mission::factory()->state(['status' => MissionStatus::InProgress]),
            ),
            'work_date' => now('Africa/Casablanca')->toDateString(),
            'hours' => '2.00',
            'description' => fake()->sentence(),
            'status' => TimesheetStatus::Pending,
        ];
    }
}
