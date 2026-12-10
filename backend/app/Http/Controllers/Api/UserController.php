<?php

namespace App\Http\Controllers\Api;

use App\Enums\UserRole;
use App\Http\Requests\ApiInput;
use App\Http\Resources\UserResource;
use App\Models\User;
use App\Support\BusinessRule;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class UserController extends BusinessController
{
    public function index(Request $request)
    {
        $this->authorizeManagement($request);

        return UserResource::collection(User::query()->orderBy('id')->get());
    }

    public function show(Request $request, User $user): UserResource
    {
        $this->authorizeManagement($request);

        return new UserResource($user);
    }

    public function store(ApiInput $request): UserResource
    {
        $this->authorizeManagement($request);

        return $this->writes->run($request->user(), function () use ($request) {
            $data = $request->fields($this->rules() + $this->passwordRules());
            unset($data['password_confirmation']);

            return new UserResource(User::create($data));
        });
    }

    public function update(ApiInput $request, User $user): UserResource
    {
        $this->authorizeManagement($request);

        return $this->writes->run($request->user(), function (User $actor) use ($request, $user) {
            $user = $this->locked($user);
            $data = $request->fields($this->rules($user));
            $roleChanged = isset($data['role']) && $data['role'] !== $user->role->value;
            if ($roleChanged) {
                BusinessRule::require(! $actor->is($user), 'BR-11', 'Vous ne pouvez pas modifier votre propre rôle.');
                $this->requireUnlinked($user);
            }
            $user->update($data);
            if ($roleChanged) {
                $this->revoke($user);
            }

            return new UserResource($user);
        });
    }

    public function password(ApiInput $request, User $user): UserResource
    {
        $this->authorizeManagement($request);
        $data = $request->fields($this->passwordRules());

        return $this->writes->run($request->user(), function () use ($user, $data) {
            $user = $this->locked($user);
            $user->update(['password' => Hash::make($data['password'])]);
            $this->revoke($user);

            return new UserResource($user);
        });
    }

    public function destroy(Request $request, User $user)
    {
        $this->authorizeManagement($request);

        return $this->writes->run($request->user(), function (User $actor) use ($user) {
            $user = $this->locked($user);
            BusinessRule::require(! $actor->is($user), 'BR-11', 'Vous ne pouvez pas supprimer votre propre compte.');
            $this->requireUnlinked($user);
            $this->revoke($user);
            $user->delete();

            return response()->noContent();
        });
    }

    private function rules(?User $user = null): array
    {
        $required = $user ? ['sometimes', 'required'] : ['required'];
        $email = Rule::unique('users', 'email');
        if ($user) {
            $email->ignore($user);
        }

        return [
            'name' => [...$required, 'string', 'max:255'],
            'email' => [...$required, 'email', 'max:255', $email],
            'role' => [...$required, Rule::enum(UserRole::class)],
            'specialty' => ['nullable', 'string', 'max:255'],
        ];
    }

    private function passwordRules(): array
    {
        return ['password' => ApiInput::password(), 'password_confirmation' => ['required', 'string']];
    }

    private function requireUnlinked(User $user): void
    {
        BusinessRule::require(
            ! $user->assignments()->exists() && ! $user->reviewedTimesheets()->exists(),
            'BR-11',
            'Ce compte est associé à des affectations ou à des déclarations examinées.',
        );
    }

    private function revoke(User $user): void
    {
        $user->setRememberToken(Str::random(60));
        $user->save();

        DB::table('personal_access_tokens')->where('tokenable_type', $user->getMorphClass())->where('tokenable_id', $user->id)->delete();
    }

    private function authorizeManagement(Request $request): void
    {
        $this->manager($request, 'BR-11', "Vous n'êtes pas autorisé à modifier ces informations.");
    }
}
