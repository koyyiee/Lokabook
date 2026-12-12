<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class RefundRequest extends Model
{
    protected $fillable = [
        'reference_code',
        'user_id',
        'booking_code',
        'contact_name',
        'contact_email',
        'contact_phone',
        'reason',
        'refund_method',
        'account_destination',
        'notes',
        'status',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
