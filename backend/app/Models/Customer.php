<?php

namespace App\Models;

use App\Models\Concerns\HasPublicUuid;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Customer extends Model
{
    use HasFactory, HasPublicUuid;

    protected $fillable = ['name', 'email', 'phone', 'address', 'contact_person', 'industry'];

    public function missions(): HasMany
    {
        return $this->hasMany(Mission::class);
    }
}
