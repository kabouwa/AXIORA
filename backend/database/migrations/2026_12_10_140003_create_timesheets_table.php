<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('timesheets', function (Blueprint $table): void {
            $table->id();
            $table->uuid('uuid')->unique();
            $table->foreignId('assignment_id')->constrained()->restrictOnDelete();
            $table->date('work_date')->index();
            $table->decimal('hours', 4, 2);
            $table->text('description');
            $table->enum('status', ['pending', 'approved', 'rejected'])->default('pending')->index();
            $table->foreignId('reviewed_by')->nullable()->constrained('users')->restrictOnDelete();
            $table->timestamp('reviewed_at')->nullable();
            $table->text('rejection_reason')->nullable();
            $table->timestamps();
        });

        $connection = DB::connection();
        if ($connection->getDriverName() === 'mysql' && version_compare($connection->getServerVersion(), '8.0.16', '>=')) {
            DB::statement('ALTER TABLE timesheets ADD CONSTRAINT timesheets_valid_values CHECK (hours > 0 AND hours <= 24)');
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('timesheets');
    }
};
