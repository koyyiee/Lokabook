<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class TransportRoute extends Model
{
    use HasFactory;

    protected $fillable = [
        'type',
        'origin_code',
        'origin_name',
        'origin_city',
        'destination_code',
        'destination_name',
        'destination_city',
    ];

    public function schedules(): HasMany
    {
        return $this->hasMany(TransportSchedule::class, 'route_id');
    }
}
