<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class TransportSchedule extends Model
{
    use HasFactory;

    protected $fillable = [
        'route_id',
        'transport_type',
        'operator_name',
        'transport_code',
        'departure_time',
        'arrival_time',
        'class',
        'price',
        'total_seats',
        'available_seats',
    ];

    protected function casts(): array
    {
        return [
            'departure_time' => 'datetime',
            'arrival_time' => 'datetime',
            'price' => 'integer',
            'total_seats' => 'integer',
            'available_seats' => 'integer',
        ];
    }

    public function route(): BelongsTo
    {
        return $this->belongsTo(TransportRoute::class, 'route_id');
    }

    public function seats(): HasMany
    {
        return $this->hasMany(TransportSeat::class, 'schedule_id');
    }
}
