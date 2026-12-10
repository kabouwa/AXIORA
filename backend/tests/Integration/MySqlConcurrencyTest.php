<?php

namespace Tests\Integration;

use App\Enums\MissionStatus;
use App\Enums\UserRole;
use App\Models\Assignment;
use App\Models\Mission;
use App\Models\Timesheet;
use App\Models\User;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Support\Facades\DB;
use Symfony\Component\Process\InputStream;
use Symfony\Component\Process\Process;
use Tests\TestCase;

class MySqlConcurrencyTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        if (getenv('AXIORA_MYSQL_RACE_TESTS') !== '1') {
            $this->markTestSkipped('Ce test exige une base MySQL jetable et une activation explicite.');
        }

        $connection = DB::connection();
        $this->assertSame('mysql', $connection->getDriverName());
        $this->assertMatchesRegularExpression('/^axiora_test(?:_[a-z0-9]+)?$/D', $connection->getDatabaseName());
        $this->assertSame('', (string) config('database.connections.mysql.url'));
        $this->artisan('migrate:fresh')->assertSuccessful();
    }

    public function test_daily_total_is_shared_between_simultaneous_requests(): void
    {
        $a = $this->assignment();
        $b = $this->assignment($a->consultant);
        $responses = $this->race($this->declaration($a, '13'), $this->declaration($b, '13'));

        $this->assertStatuses([201, 422], $responses);
        $this->assertDatabaseCount('timesheets', 1);
    }

    public function test_duplicate_simultaneous_assignment_is_rejected(): void
    {
        $manager = $this->manager();
        $mission = Mission::factory()->create();
        $consultant = User::factory()->create();
        $job = $this->job($manager, 'POST', '/api/v1/assignments', [
            'mission_uuid' => $mission->uuid, 'consultant_uuid' => $consultant->uuid, 'hourly_rate' => '100',
        ]);

        $this->assertStatuses([201, 409], $this->race($job, $job));
        $this->assertDatabaseCount('assignments', 1);
    }

    public function test_closure_and_submission_cannot_both_succeed(): void
    {
        $assignment = $this->assignment();
        $close = $this->job($this->manager(), 'PATCH', '/api/v1/missions/'.$assignment->mission->uuid.'/status', ['status' => 'completed']);
        [$submitted, $closed] = $this->race($this->declaration($assignment), $close);

        if ($submitted['status'] === 201) {
            $this->assertSame(409, $closed['status']);
            $this->assertDatabaseCount('timesheets', 1);
        } else {
            $this->assertSame(409, $submitted['status']);
            $this->assertSame(200, $closed['status']);
            $this->assertDatabaseCount('timesheets', 0);
        }
    }

    public function test_rate_update_and_first_declaration_are_serialized(): void
    {
        $assignment = $this->assignment();
        $change = $this->job($this->manager(), 'PATCH', '/api/v1/assignments/'.$assignment->uuid, ['hourly_rate' => '75']);
        [$submitted, $changed] = $this->race($this->declaration($assignment), $change);

        $this->assertSame(201, $submitted['status']);
        $this->assertContains($changed['status'], [200, 409]);
        $this->assertSame($changed['status'] === 200 ? '75.00' : '300.00', $assignment->fresh()->hourly_rate);
    }

    public function test_only_one_of_two_competing_reviews_succeeds(): void
    {
        $timesheet = Timesheet::factory()->for($this->assignment())->create();
        $url = '/api/v1/timesheets/'.$timesheet->uuid.'/review';
        $approve = $this->job($this->manager(), 'PATCH', $url, ['status' => 'approved']);
        $reject = $this->job($this->manager(), 'PATCH', $url, ['status' => 'rejected', 'rejection_reason' => 'Incomplet']);
        $this->assertStatuses([200, 409], $this->race($approve, $reject));
        $this->assertNotNull($timesheet->fresh()->reviewed_by);
    }

    public function test_mysql_checks_and_unique_constraint_are_installed(): void
    {
        foreach (['missions' => 'missions_valid_values', 'assignments' => 'assignments_valid_values', 'timesheets' => 'timesheets_valid_values'] as $table => $check) {
            $ddl = (array) DB::selectOne('SHOW CREATE TABLE '.$table);
            $this->assertStringContainsString($check, implode(' ', $ddl));
        }

        $assignment = $this->assignment();
        $this->expectException(UniqueConstraintViolationException::class);
        Assignment::factory()->for($assignment->mission)->for($assignment->consultant, 'consultant')->create();
    }

    private function race(array ...$jobs): array
    {
        $workers = [];
        try {
            foreach ($jobs as $job) {
                $input = new InputStream;
                $input->write(json_encode($job, JSON_THROW_ON_ERROR)."\n");
                $database = config('database.connections.mysql');
                $process = new Process([PHP_BINARY, __DIR__.'/mysql-request-worker.php'], base_path(), [
                    'APP_ENV' => 'testing',
                    'APP_KEY' => config('app.key'),
                    'SESSION_DRIVER' => 'array',
                    'CACHE_STORE' => 'array',
                    'DB_CONNECTION' => 'mysql',
                    'DB_URL' => '',
                    'DB_HOST' => $database['host'],
                    'DB_PORT' => (string) $database['port'],
                    'DB_DATABASE' => $database['database'],
                    'DB_USERNAME' => $database['username'],
                    'DB_PASSWORD' => (string) $database['password'],
                ], $input, 15);
                $process->start();
                $workers[] = [$process, $input];
            }

            foreach ($workers as [$process]) {
                $this->assertTrue($process->waitUntil(fn ($type, $output) => str_contains($output, 'READY')), $process->getErrorOutput());
            }
            foreach ($workers as [, $input]) {
                $input->write("GO\n");
                $input->close();
            }

            $responses = [];
            foreach ($workers as [$process]) {
                $this->assertSame(0, $process->wait(), $process->getErrorOutput());
                $lines = explode("\n", trim($process->getOutput()));
                $responses[] = json_decode(end($lines), true, flags: JSON_THROW_ON_ERROR);
            }

            return $responses;
        } finally {
            foreach ($workers as [$process]) {
                $process->stop();
            }
        }
    }

    private function assignment(?User $consultant = null): Assignment
    {
        $mission = Mission::factory()->create([
            'status' => MissionStatus::InProgress,
            'start_date' => now('Africa/Casablanca')->subDay()->toDateString(),
            'end_date' => now('Africa/Casablanca')->toDateString(),
        ]);

        return Assignment::factory()->for($mission)->for($consultant ?? User::factory(), 'consultant')->create();
    }

    private function manager(): User
    {
        return User::factory()->create(['role' => UserRole::Manager]);
    }

    private function declaration(Assignment $assignment, string $hours = '1'): array
    {
        return $this->job($assignment->consultant, 'POST', '/api/v1/timesheets', [
            'assignment_uuid' => $assignment->uuid,
            'work_date' => now('Africa/Casablanca')->subDay()->toDateString(),
            'hours' => $hours,
            'description' => 'Analyse',
        ]);
    }

    private function job(User $user, string $method, string $path, array $body): array
    {
        return ['email' => $user->email, 'method' => $method, 'path' => $path, 'body' => $body];
    }

    private function assertStatuses(array $expected, array $responses): void
    {
        $actual = array_column($responses, 'status');
        sort($actual);
        $this->assertSame($expected, $actual, json_encode($responses, JSON_THROW_ON_ERROR));
    }
}
