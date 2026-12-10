<?php

namespace App\Http\Controllers\Api;

use App\Http\Requests\ApiInput;
use App\Http\Resources\CustomerResource;
use App\Models\Customer;
use App\Support\BusinessRule;
use Illuminate\Http\Request;

class CustomerController extends BusinessController
{
    public function index(Request $request)
    {
        $this->manager($request);

        return CustomerResource::collection(Customer::query()->orderBy('id')->get());
    }

    public function show(Request $request, Customer $customer): CustomerResource
    {
        $this->manager($request);

        return new CustomerResource($customer);
    }

    public function store(ApiInput $request)
    {
        $this->manager($request);
        $data = $this->input($request);

        return $this->writes->run($request->user(), fn () => new CustomerResource(Customer::create($data)));
    }

    public function update(ApiInput $request, Customer $customer): CustomerResource
    {
        $this->manager($request);
        $data = $this->input($request, true);

        return $this->writes->run($request->user(), function () use ($customer, $data) {
            $customer = $this->locked($customer);
            $customer->update($data);

            return new CustomerResource($customer);
        });
    }

    public function destroy(Request $request, Customer $customer)
    {
        $this->manager($request);

        return $this->writes->run($request->user(), function () use ($customer) {
            $customer = $this->locked($customer);
            BusinessRule::require(! $customer->missions()->exists(), 'BR-01', 'Impossible de supprimer ce client : il possède des missions associées.');
            $customer->delete();

            return response()->noContent();
        });
    }

    private function input(ApiInput $request, bool $partial = false): array
    {
        $required = $partial ? ['sometimes', 'required'] : ['required'];

        return $request->fields([
            'name' => [...$required, 'string', 'max:255'],
            'email' => [...$required, 'email', 'max:255'],
            'phone' => ['nullable', 'string', 'max:30'],
            'address' => ['nullable', 'string', 'max:16000'],
            'contact_person' => ['nullable', 'string', 'max:255'],
            'industry' => ['nullable', 'string', 'max:150'],
        ]);
    }
}
