<?php

namespace Database\Seeders;

use App\Enums\UserRole;
use App\Models\Assignment;
use App\Models\Mission;
use App\Models\User;

class AssignmentSeeder extends DemoTableSeeder
{
    protected function seedTable(): void
    {
        $consultants = User::where('role', UserRole::Consultant)->orderBy('id')->get();
        $rates = ['300.00', '225.50', '0.00', '450.00'];

        foreach (Mission::orderBy('id')->get() as $index => $mission) {
            $consultant = $consultants[$index % $consultants->count()];
            Assignment::factory()->for($mission)->for($consultant, 'consultant')->create([
                'hourly_rate' => $rates[$index % count($rates)],
            ]);
        }
    }
}
