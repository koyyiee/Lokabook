<?php

declare(strict_types=1);

namespace App\Models;

use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable;

    protected $fillable = [
        'name',
        'email',
        'phone',
        'loyalty_points',
        'role',
        'is_suspended',
        'suspended_at',
        'suspension_reason',
        'password',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'loyalty_points' => 'integer',
            'is_suspended' => 'boolean',
            'suspended_at' => 'datetime',
        ];
    }

    public function isAdmin(): bool
    {
        return strtoupper((string) $this->role) === 'ADMIN';
    }

    public function isSuspended(): bool
    {
        return (bool) $this->is_suspended;
    }

    public function suspensionNoticeMessage(): string
    {
        $base = 'Akun Anda sedang ditangguhkan oleh administrator LokaBook.';
        $reason = trim((string) ($this->suspension_reason ?? ''));

        return $reason !== '' ? "{$base} Alasan: {$reason}" : $base;
    }

    /**
     * Structured notice data shared with the login screen when a suspended account is blocked.
     *
     * @return array{message: string, reason: ?string, suspended_at: ?string}
     */
    public function suspensionNoticePayload(): array
    {
        $reason = trim((string) ($this->suspension_reason ?? ''));

        return [
            'message' => $this->suspensionNoticeMessage(),
            'reason' => $reason !== '' ? $reason : null,
            'suspended_at' => $this->suspended_at?->format('d M Y H:i'),
        ];
    }

    public function savedPassengers(): HasMany
    {
        return $this->hasMany(SavedPassenger::class);
    }

    public function bookings(): HasMany
    {
        return $this->hasMany(Booking::class);
    }
}
