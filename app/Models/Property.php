<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Property extends Model
{
    use HasFactory;

    protected $fillable = [
        'partner_id',
        'name',
        'slug',
        'property_type',
        'city',
        'address',
        'latitude',
        'longitude',
        'star_rating',
        'review_score',
        'total_reviews',
        'facilities',
        'images',
        'description',
        'check_in_time',
        'check_out_time',
        'important_notice',
        'is_active',
    ];

    protected $casts = [
        'facilities' => 'array',
        'images' => 'array',
        'star_rating' => 'integer',
        'review_score' => 'float',
        'total_reviews' => 'integer',
        'latitude' => 'float',
        'longitude' => 'float',
        'is_active' => 'boolean',
    ];

    public function partner(): BelongsTo
    {
        return $this->belongsTo(User::class, 'partner_id');
    }

    public function rooms(): HasMany
    {
        return $this->hasMany(Room::class);
    }
}
