<?php

namespace Tests\Feature;

use App\Enums\MissionStatus;
use App\Enums\TimesheetStatus;
use App\Enums\UserRole;
use App\Models\Assignment;
use App\Models\Customer;
use App\Models\Mission;
use App\Models\User;
use Database\Seeders\DemoSeeder;
use Illuminate\Database\QueryException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class BusinessApiTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        config(['sanctum.stateful' => ['localhost:5173']]);
        $this->withHeader('Origin', 'http://localhost:5173');
        $this->freezeTime();
    }

    public function test_customer_and_mission_crud_and_private_identifiers(): void
    {
        $this->asUser(User::factory()->create(['role' => UserRole::Manager]));
        $this->getJson('/api/customers')->assertExactJson(['data' => []]);
        $this->getJson('/api/customers?customer_id=1')->assertUnprocessable();
        $data = ['name' => 'Atlas', 'email' => 'atlas@example.test'];
        $this->postJson('/api/customers', $data + ['uuid' => 'spoofed'])->assertUnprocessable()->assertJsonMissingPath('errors.uuid');
        $customer = $this->postJson('/api/customers', $data)->assertCreated()->assertJsonMissingPath('data.id')->json('data.uuid');
        $this->getJson('/api/customers/1')->assertNotFound();
        $this->getJson('/api/customers/'.$customer)->assertOk()->assertJsonPath('data.name', 'Atlas');
        $this->patchJson('/api/customers/'.$customer, ['phone' => '0522000000'])->assertOk()->assertJsonPath('data.phone', '0522000000');
        $date = $this->date();
        $base = ['customer_uuid' => $customer, 'title' => 'Étude', 'start_date' => $date];
        $this->postJson('/api/missions', $base + ['end_date' => '2000-01-01'])->assertUnprocessable()->assertJsonPath('code', 'BR-02');
        $this->postJson('/api/missions', ['customer_uuid' => 1] + $base + ['end_date' => $date])->assertUnprocessable();
        $mission = $this->postJson('/api/missions', $base + ['end_date' => $date])->assertCreated()
            ->assertJsonPath('data.customer_uuid', $customer)->assertJsonMissingPath('data.customer_id')->json('data.uuid');
        $this->getJson('/api/missions/'.$mission)->assertOk();
        $this->patchJson('/api/missions/'.$mission, ['title' => 'Audit'])->assertOk()->assertJsonPath('data.title', 'Audit');
        $this->deleteJson('/api/customers/'.$customer)->assertConflict()->assertJsonPath('code', 'BR-01');
        $this->deleteJson('/api/missions/'.$mission)->assertNoContent();
        $this->deleteJson('/api/customers/'.$customer)->assertNoContent();

        $completed = Mission::factory()->create(['status' => MissionStatus::Completed]);
        $this->deleteJson('/api/customers/'.$completed->customer->uuid)->assertConflict();
        $this->asUser(User::factory()->create());
        $this->getJson('/api/customers')->assertForbidden();
        $this->postJson('/api/customers', $data)->assertForbidden();
        $this->postJson('/api/missions', $base + ['end_date' => $date])->assertForbidden();
    }

    public function test_account_management_and_session_revocation(): void
    {
        $manager = User::factory()->create(['role' => UserRole::Manager]);
        $this->asUser($manager);
        $input = ['name' => 'Consultante', 'email' => 'TEST@EXAMPLE.TEST', 'role' => 'consultant'];
        $password = ['password' => 'my-test-password-1', 'password_confirmation' => 'my-test-password-1'];
        $uuid = $this->postJson('/api/users', $input + $password)->assertCreated()->assertJsonPath('data.email', 'test@example.test')
            ->assertJsonMissingPath('data.password')->json('data.uuid');
        $target = User::where('uuid', $uuid)->firstOrFail();
        $this->assertTrue(Hash::check($password['password'], $target->password));
        $oldFingerprint = $target->sessionFingerprint();
        $this->getJson('/api/users/'.$uuid)->assertOk();
        $this->patchJson('/api/users/'.$uuid, ['specialty' => 'Audit'])->assertOk()->assertJsonPath('data.specialty', 'Audit');
        $this->patchJson('/api/users/'.$manager->uuid, ['role' => 'consultant'])->assertConflict()->assertJsonPath('code', 'BR-11');
        $this->deleteJson('/api/users/'.$manager->uuid)->assertConflict();
        $new = ['password' => 'my-test-password-2', 'password_confirmation' => 'my-test-password-2'];
        $this->patchJson('/api/users/'.$uuid.'/password', $new)->assertOk();
        $target->refresh();

        $this->asUser($target);
        $this->withSession(['axiora_fingerprint' => $oldFingerprint]);
        $this->getJson('/api/auth/me')->assertUnauthorized();
        $this->app['auth']->forgetGuards();
        $this->postJson('/api/auth/login', ['email' => $target->email, 'password' => $password['password']])->assertUnprocessable();
        $this->postJson('/api/auth/login', ['email' => $target->email, 'password' => $new['password']])->assertOk();
        $this->patchJson('/api/users/'.$uuid, ['name' => 'Interdit'])->assertForbidden()->assertJsonPath('code', 'BR-11');
        $this->patchJson('/api/users/'.$manager->uuid.'/password', $new)->assertForbidden();

        $this->asUser($manager);
        $this->deleteJson('/api/users/'.$uuid)->assertNoContent();
        $linked = Assignment::factory()->create()->consultant;
        $this->patchJson('/api/users/'.$linked->uuid, ['role' => 'manager'])->assertConflict();
        $this->deleteJson('/api/users/'.$linked->uuid)->assertConflict();
    }

    public function test_assignment_rates_and_consultant_scope(): void
    {
        $manager = User::factory()->create(['role' => UserRole::Manager]);
        $consultant = User::factory()->create();
        $other = Assignment::factory()->create();
        $mine = Mission::factory()->create();
        $this->asUser($manager);
        $base = ['mission_uuid' => $mine->uuid, 'consultant_uuid' => $consultant->uuid];
        $this->postJson('/api/assignments', $base + ['hourly_rate' => '-1'])->assertUnprocessable()->assertJsonPath('code', 'BR-09');
        $this->postJson('/api/assignments', $base + ['hourly_rate' => '1.234'])->assertUnprocessable();
        $this->postJson('/api/assignments', ['consultant_uuid' => $manager->uuid] + $base + ['hourly_rate' => '0'])->assertUnprocessable()->assertJsonPath('code', 'BR-03');
        $uuid = $this->postJson('/api/assignments', $base + ['hourly_rate' => 0])->assertCreated()
            ->assertJsonPath('data.hourly_rate', '0.00')->json('data.uuid');
        $this->postJson('/api/assignments', $base + ['hourly_rate' => 0])->assertConflict()->assertJsonPath('code', 'BR-03');
        $this->patchJson('/api/assignments/'.$uuid, ['mission_uuid' => $other->mission->uuid, 'hourly_rate' => 1])->assertUnprocessable();
        $this->patchJson('/api/assignments/'.$uuid, ['hourly_rate' => '12.30'])->assertOk()->assertJsonPath('data.hourly_rate', '12.30');
        $this->deleteJson('/api/missions/'.$mine->uuid)->assertConflict();

        $this->asUser($consultant);
        $this->getJson('/api/missions')->assertJsonCount(1, 'data')->assertJsonMissingPath('data.0.customer.email');
        $this->getJson('/api/assignments')->assertJsonCount(1, 'data')->assertJsonMissingPath('data.0.hourly_rate');
        $this->getJson('/api/assignments/'.$other->uuid)->assertNotFound();
        $this->getJson('/api/missions/'.$mine->uuid.'/billing')->assertForbidden();

        $this->asUser($manager);
        $this->deleteJson('/api/assignments/'.$uuid)->assertNoContent();
    }

    public function test_daily_total_across_missions_and_rejected_correction(): void
    {
        $a = $this->activeAssignment();
        $b = $this->activeAssignment($a->consultant);
        $foreign = $this->activeAssignment();
        $manager = User::factory()->create(['role' => UserRole::Manager]);
        $this->asUser($a->consultant);
        $this->declare($foreign, '1')->assertNotFound()->assertJsonPath('code', 'BR-04');
        foreach (['0', '-1', '1.001', '24.01'] as $invalid) {
            $this->declare($a, $invalid)->assertUnprocessable()->assertJsonPath('code', 'BR-05');
        }
        $this->call('POST', '/api/timesheets', [], [], [], [
            'CONTENT_TYPE' => 'application/json',
            'HTTP_ORIGIN' => 'http://localhost:5173',
            'HTTP_ACCEPT' => 'application/json',
        ], '{"assignment_uuid":"'.$a->uuid.'","work_date":"'.$this->date().'","hours":1.00000000000000001,"description":"Analyse"}')
            ->assertUnprocessable()->assertJsonPath('code', 'BR-05');
        $this->declare($a, '1', ['work_date' => '2000-01-01'])->assertUnprocessable();
        $this->declare($a, '1', ['work_date' => now('Africa/Casablanca')->addDay()->toDateString()])->assertUnprocessable();
        $this->declare($a, '1', ['status' => 'approved'])->assertUnprocessable();
        $first = $this->declare($a, '20.00')->assertCreated()->assertJsonPath('data.status', 'pending')->json('data.uuid');
        $second = $this->declare($b, '4.00')->assertCreated()->json('data.uuid');
        $this->declare($b, '0.01')->assertUnprocessable();
        $this->patchJson('/api/timesheets/'.$second, ['hours' => '4'])->assertOk();
        $this->patchJson('/api/timesheets/'.$second, ['hours' => '4.01'])->assertUnprocessable();
        $yesterday = now('Africa/Casablanca')->subDay()->toDateString();
        $this->patchJson('/api/timesheets/'.$second, ['work_date' => $yesterday])->assertOk();
        $third = $this->declare($b, '4')->assertCreated()->json('data.uuid');
        $this->patchJson('/api/timesheets/'.$second, ['work_date' => $this->date()])->assertUnprocessable();
        $this->patchJson('/api/timesheets/'.$third, ['work_date' => $yesterday])->assertOk();
        $this->patchJson('/api/timesheets/'.$second, ['work_date' => $this->date()])->assertOk();
        $this->patchJson('/api/timesheets/'.$first.'/review', ['status' => 'approved'])->assertForbidden();

        $this->asUser($manager);
        $this->patchJson('/api/timesheets/'.$first.'/review', ['status' => 'rejected', 'rejection_reason' => '  '])->assertUnprocessable();
        $this->patchJson('/api/timesheets/'.$first.'/review', ['status' => 'rejected', 'rejection_reason' => 'À vérifier'])
            ->assertOk()->assertJsonPath('data.reviewer_uuid', $manager->uuid)->assertJsonMissingPath('data.reviewed_by');
        $this->patchJson('/api/assignments/'.$a->uuid, ['hourly_rate' => 0])->assertConflict()->assertJsonPath('code', 'BR-09');
        $this->deleteJson('/api/assignments/'.$a->uuid)->assertConflict();

        $this->asUser($a->consultant);
        $this->declare($b, '20')->assertCreated();
        $this->patchJson('/api/timesheets/'.$first, ['hours' => '1'])->assertUnprocessable();
        $this->patchJson('/api/timesheets/'.$second, ['hours' => '3'])->assertOk();
        $this->patchJson('/api/timesheets/'.$first, ['hours' => '1'])->assertOk()
            ->assertJsonPath('data.status', 'pending')->assertJsonPath('data.reviewer_uuid', null)
            ->assertJsonPath('data.reviewed_at', null)->assertJsonPath('data.rejection_reason', null);

        $this->asUser($foreign->consultant);
        $this->getJson('/api/timesheets/'.$first)->assertNotFound();
        $this->patchJson('/api/timesheets/'.$first, ['hours' => '1'])->assertNotFound();
        $this->getJson('/api/timesheets')->assertExactJson(['data' => []]);
    }

    public function test_lifecycle_review_and_exact_billing(): void
    {
        $a = Assignment::factory()->create();
        $mission = $a->mission;
        $manager = User::factory()->create(['role' => UserRole::Manager]);
        $this->asUser($a->consultant);
        $this->declare($a, '5')->assertConflict()->assertJsonPath('code', 'BR-08');

        $this->asUser($manager);
        $status = '/api/missions/'.$mission->uuid.'/status';
        $billing = '/api/missions/'.$mission->uuid.'/billing';
        $this->getJson($billing)->assertJsonPath('data.billable_amount', '0.00');
        $this->patchJson($status, ['status' => 'completed'])->assertConflict();
        $this->patchJson($status, ['status' => 'in_progress'])->assertOk();
        $zero = Assignment::factory()->for($mission)->create(['hourly_rate' => '0.00']);
        $half = Assignment::factory()->for($mission)->create(['hourly_rate' => '0.50']);

        $this->asUser($a->consultant);
        $approved = $this->declare($a, '5')->assertCreated()->json('data.uuid');
        $pending = $this->declare($a, '2')->assertCreated()->json('data.uuid');
        $this->asUser($manager);
        $this->patchJson($status, ['status' => 'completed'])->assertConflict();
        $this->patchJson('/api/timesheets/'.$approved.'/review', ['status' => 'approved'])->assertOk();
        $this->patchJson('/api/timesheets/'.$approved.'/review', ['status' => 'approved'])->assertConflict()->assertJsonPath('code', 'BR-07');
        $this->getJson($billing)->assertJsonPath('data.billable_amount', '1500.00');
        $this->patchJson('/api/timesheets/'.$pending.'/review', ['status' => 'rejected', 'rejection_reason' => 'Incomplet'])->assertOk();
        $tomorrow = now('Africa/Casablanca')->addDay()->toDateString();
        $this->patchJson('/api/missions/'.$mission->uuid, ['start_date' => $tomorrow, 'end_date' => $tomorrow])->assertConflict()->assertJsonPath('code', 'BR-02');

        foreach ([[$zero, '2'], [$half, '0.01'], [$half, '0.01']] as [$assignment, $hours]) {
            $this->asUser($assignment->consultant);
            $uuid = $this->declare($assignment, $hours)->assertCreated()->json('data.uuid');
            $this->asUser($manager);
            $this->patchJson('/api/timesheets/'.$uuid.'/review', ['status' => 'approved'])->assertOk();
        }

        $this->getJson($billing)->assertJsonPath('data.billable_amount', '1500.02')->assertJsonPath('data.approved_hours', '7.02');
        $this->patchJson($status, ['status' => 'completed'])->assertOk();
        $this->patchJson($status, ['status' => 'in_progress'])->assertConflict();
        $this->patchJson('/api/missions/'.$mission->uuid, ['title' => 'Interdit'])->assertConflict();
        $this->asUser($a->consultant);
        $this->patchJson('/api/timesheets/'.$approved, ['hours' => '1'])->assertConflict()->assertJsonPath('code', 'BR-07');
        $this->patchJson('/api/timesheets/'.$pending, ['hours' => '1'])->assertConflict()->assertJsonPath('code', 'BR-08');
        $this->declare($a, '1')->assertConflict();
        $this->deleteJson('/api/timesheets/'.$approved)->assertMethodNotAllowed();
        $this->assertDatabaseCount('timesheets', 5);
    }

    public function test_demo_seed_preserves_review_states_and_restricts_foreign_keys(): void
    {
        $this->seed(DemoSeeder::class);
        $this->assertDatabaseCount('users', 3);
        $this->assertDatabaseCount('missions', 3);
        $this->assertDatabaseHas('timesheets', ['status' => TimesheetStatus::Approved->value]);
        $this->assertDatabaseHas('timesheets', ['status' => TimesheetStatus::Rejected->value]);
        $this->expectException(QueryException::class);
        Customer::query()->firstOrFail()->delete();
    }

    private function asUser(User $user): void
    {
        $this->app['auth']->forgetGuards();
        session()->forget('password_hash_web');
        $this->actingAs($user, 'web')->withSession(['axiora_fingerprint' => $user->sessionFingerprint(), 'password_hash_web' => $this->app['auth']->guard('web')->hashPasswordForCookie($user->password)]);
    }

    private function activeAssignment(?User $user = null): Assignment
    {
        return Assignment::factory()->for(Mission::factory()->state([
            'status' => MissionStatus::InProgress,
            'start_date' => now('Africa/Casablanca')->subDay()->toDateString(),
        ]))
            ->for($user ?? User::factory(), 'consultant')->create();
    }

    private function declare(Assignment $assignment, string $hours, array $overrides = [])
    {
        return $this->postJson('/api/timesheets', $overrides + [
            'assignment_uuid' => $assignment->uuid,
            'work_date' => $this->date(),
            'hours' => $hours,
            'description' => 'Analyse',
        ]);
    }

    private function date(): string
    {
        return now('Africa/Casablanca')->toDateString();
    }
}
