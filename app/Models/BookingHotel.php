<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class BookingHotel extends Model
{
    use HasFactory;

    protected $fillable = [
        'booking_id',
        'property_id',
        'property_name',
        'room_id',
        'room_name',
        'rate_key',
        'check_in_date',
        'check_out_date',
        'num_rooms',
        'num_adults',
        'num_children',
        'children_ages_json',
        'meal_type',
        'is_refundable',
        'cancellation_policy_json',
        'cancellation_id',
    ];

    protected function casts(): array
    {
        return [
            'check_in_date' => 'date',
            'check_out_date' => 'date',
            'num_rooms' => 'integer',
            'num_adults' => 'integer',
            'num_children' => 'integer',
            'children_ages_json' => 'array',
            'is_refundable' => 'boolean',
            'cancellation_policy_json' => 'array',
        ];
    }

    public function booking(): BelongsTo
    {
        return $this->belongsTo(Booking::class);
    }
}
