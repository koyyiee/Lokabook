<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class RoomInventory extends Model
{
    use HasFactory;

    protected $fillable = [
        'room_id',
        'date',
        'total_rooms',
        'available_rooms',
        'base_price',
        'breakfast_price',
        'is_breakfast_available',
        'is_refundable',
        'cancellation_policy',
    ];

    protected $casts = [
        'date' => 'date',
        'total_rooms' => 'integer',
        'available_rooms' => 'integer',
        'base_price' => 'integer',
        'breakfast_price' => 'integer',
        'is_breakfast_available' => 'boolean',
        'is_refundable' => 'boolean',
    ];

    public function room(): BelongsTo
    {
        return $this->belongsTo(Room::class);
    }
}
