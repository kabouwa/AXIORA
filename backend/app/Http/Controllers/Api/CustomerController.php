<?php

namespace App\Http\Controllers\Api;

use App\Http\Requests\StoreCustomerRequest;
use App\Http\Requests\UpdateCustomerRequest;
use App\Http\Resources\CustomerResource;
use App\Models\Customer;
use App\Services\CustomerService;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CustomerController
{
    use AuthorizesRequests;

    public function index(): JsonResponse
    {
        $this->authorize('viewAny', Customer::class);

        return response()->json([
            'success' => true,
            'message' => 'Clients récupérés.',
            'data' => CustomerResource::collection(Customer::query()->orderBy('id')->get())->resolve(),
        ]);
    }

    public function show(Customer $customer): JsonResponse
    {
        $this->authorize('view', $customer);

        return response()->json([
            'success' => true,
            'message' => 'Client récupéré.',
            'data' => new CustomerResource($customer),
        ]);
    }

    public function store(StoreCustomerRequest $request, CustomerService $service): JsonResponse
    {
        $this->authorize('create', Customer::class);
        $customer = $service->store($request->user(), $request->validated());

        return response()->json([
            'success' => true,
            'message' => 'Client créé.',
            'data' => new CustomerResource($customer),
        ], 201);
    }

    public function update(UpdateCustomerRequest $request, Customer $customer, CustomerService $service): JsonResponse
    {
        $this->authorize('update', $customer);
        $customer = $service->update($request->user(), $customer, $request->validated());

        return response()->json([
            'success' => true,
            'message' => 'Client mis à jour.',
            'data' => new CustomerResource($customer),
        ]);
    }

    public function destroy(Request $request, Customer $customer, CustomerService $service): JsonResponse
    {
        $this->authorize('delete', $customer);
        $service->destroy($request->user(), $customer);

        return response()->json([
            'success' => true,
            'message' => 'Client supprimé.',
            'data' => null,
        ]);
    }
}
