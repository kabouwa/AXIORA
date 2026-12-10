<?php

namespace Database\Seeders;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends DemoTableSeeder
{
    protected function seedTable(): void
    {
        $password = Hash::make('Axiora-Demo-2026!');
        $password = Hash::make('password');
        User::create(['name' => 'Mohammed', 'email' => 'mohammed@mail.com', 'role' => UserRole::Manager, 'password' => $password]);
        User::create(['name' => 'Consultant A', 'email' => 'consultant@mail.com', 'role' => UserRole::Consultant, 'password' => $password]);

        User::factory()->count(2)->create(['role' => UserRole::Manager, 'password' => $password]);
        User::factory()->count(11)->create(['role' => UserRole::Consultant, 'password' => $password]);
    }
}
