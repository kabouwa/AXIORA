<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('assignments', function (Blueprint $table): void {
            $table->id();
            $table->uuid('uuid')->unique();
            $table->foreignId('mission_id')->constrained()->restrictOnDelete();
            $table->foreignId('consultant_id')->constrained('users')->restrictOnDelete();
            $table->decimal('hourly_rate', 10, 2);
            $table->unique(['mission_id', 'consultant_id']);
            $table->timestamps();
        });

        $connection = DB::connection();
        if ($connection->getDriverName() === 'mysql' && version_compare($connection->getServerVersion(), '8.0.16', '>=')) {
            DB::statement('ALTER TABLE assignments ADD CONSTRAINT assignments_valid_values CHECK (hourly_rate >= 0)');
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('assignments');
    }
};
