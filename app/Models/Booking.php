<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Booking extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'partner_booking_id',
        'booking_type',
        'external_booking_id',
        'itinerary_id',
        'booking_status',
        'payment_status',
        'midtrans_token',
        'midtrans_redirect_url',
        'cravepay_token',
        'cravepay_redirect_url',
        'cravepay_event_id',
        'payment_proof_path',
        'payment_proof_channel',
        'payment_proof_payer_name',
        'payment_proof_note',
        'payment_proof_uploaded_at',
        'payment_rejection_reason',
        'payment_verified_at',
        'payment_verified_by',
        'checkin_qr_code',
        'ticket_sent_at',
        'ticket_email_status',
        'ticket_email_recipient',
        'ticket_email_error',
        'total_sell_amount',
        'total_net_amount',
        'currency',
        'special_request',
    ];

    protected function casts(): array
    {
        return [
            'total_sell_amount' => 'integer',
            'total_net_amount' => 'integer',
            'payment_proof_uploaded_at' => 'datetime',
            'payment_verified_at' => 'datetime',
            'ticket_sent_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function verifier(): BelongsTo
    {
        return $this->belongsTo(User::class, 'payment_verified_by');
    }

    public function checkInCode(): string
    {
        if (!empty($this->checkin_qr_code)) {
            return $this->checkin_qr_code;
        }

        $digest = strtoupper(substr(hash('sha256', $this->partner_booking_id . '|' . config('app.key')), 0, 8));

        return "CHK-{$this->partner_booking_id}-{$digest}";
    }

    public function checkInQrPayload(): string
    {
        $itinerary = $this->itinerary_id ?: 'PENDING';

        return "LOKABOOK|{$this->checkInCode()}|{$itinerary}|{$this->booking_type}";
    }

    public function registrantEmail(): ?string
    {
        $userEmail = trim((string) ($this->user?->email ?? ''));
        if ($userEmail !== '') {
            return $userEmail;
        }

        $guestEmail = trim((string) ($this->guests()->value('email') ?? ''));

        return $guestEmail !== '' ? $guestEmail : null;
    }

    public function hotel(): HasOne
    {
        return $this->hasOne(BookingHotel::class);
    }

    public function guests(): HasMany
    {
        return $this->hasMany(BookingGuest::class);
    }

    public function seats(): HasMany
    {
        return $this->hasMany(TransportSeat::class);
    }
}
