<?php

namespace App\Services;

use App\Models\Customer;
use App\Models\User;
use App\Support\BusinessRule;
use Illuminate\Support\Facades\DB;

class CustomerService
{
    public function store(User $actor, array $data): Customer
    {
        return DB::transaction(function () use ($actor, $data): Customer {
            $actor->lockForApiWrite();

            return Customer::create($data);
        }, 3);
    }

    public function update(User $actor, Customer $customer, array $data): Customer
    {
        return DB::transaction(function () use ($actor, $customer, $data): Customer {
            $actor->lockForApiWrite();
            $customer = Customer::query()->lockForUpdate()->findOrFail($customer->id);
            $customer->update($data);

            return $customer;
        }, 3);
    }

    public function destroy(User $actor, Customer $customer): void
    {
        DB::transaction(function () use ($actor, $customer): void {
            $actor->lockForApiWrite();
            $customer = Customer::query()->lockForUpdate()->findOrFail($customer->id);
            BusinessRule::require(! $customer->missions()->exists(), 'BR-01', 'Impossible de supprimer ce client : il possède des missions associées.');
            $customer->delete();
        }, 3);
    }
}
