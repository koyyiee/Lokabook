<?php

declare(strict_types=1);

namespace App\Services;

use App\Mail\CheckInTicketMail;
use App\Models\Booking;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use Throwable;

class TicketEmailService
{
    /**
     * Send the Check-In QR Ticket email to the registrant's email address and record honest delivery status.
     *
     * @return array{sent: bool, status: string, recipient: ?string, message: string}
     */
    public function sendCheckInTicket(Booking $booking): array
    {
        $booking->loadMissing(['user', 'guests', 'hotel', 'seats.schedule.route']);

        if (empty($booking->checkin_qr_code)) {
            $booking->update([
                'checkin_qr_code' => $booking->checkInCode(),
            ]);
        }

        $registrantEmail = $booking->registrantEmail();
        if (!$registrantEmail) {
            $booking->update([
                'ticket_email_status' => 'failed',
                'ticket_email_error' => 'Email pendaftar tidak ditemukan pada akun maupun data tamu.',
            ]);

            return [
                'sent' => false,
                'status' => 'failed',
                'recipient' => null,
                'message' => 'Email pendaftar tidak tersedia untuk pengiriman tiket.',
            ];
        }

        $guestEmail = trim((string) ($booking->guests->first()?->email ?? ''));
        $mailerDriver = (string) config('mail.default', 'log');

        try {
            $mail = Mail::to($registrantEmail);
            if ($guestEmail !== '' && strcasecmp($guestEmail, $registrantEmail) !== 0 && filter_var($guestEmail, FILTER_VALIDATE_EMAIL)) {
                $mail->cc($guestEmail);
            }

            $mail->send(new CheckInTicketMail($booking));

            $isSimulatedMailer = in_array($mailerDriver, ['log', 'array'], true);
            $status = $isSimulatedMailer ? 'logged' : 'sent';

            $booking->update([
                'ticket_sent_at' => now(),
                'ticket_email_status' => $status,
                'ticket_email_recipient' => $registrantEmail,
                'ticket_email_error' => null,
            ]);

            $msg = $isSimulatedMailer
                ? "Tiket QR Check-In tercatat di mail log sistem (tujuan: {$registrantEmail}). Atur SMTP Gmail di .env agar terkirim langsung ke inbox Gmail."
                : "E-Ticket & QR Check-In berhasil dikirim ke email pendaftar ({$registrantEmail}).";

            return [
                'sent' => !$isSimulatedMailer,
                'status' => $status,
                'recipient' => $registrantEmail,
                'message' => $msg,
            ];
        } catch (Throwable $e) {
            Log::error("Gagal mengirim email QR Check-In untuk {$booking->partner_booking_id}: " . $e->getMessage());

            $errorText = Str::limit($e->getMessage(), 450, '');
            $booking->update([
                'ticket_email_status' => 'failed',
                'ticket_email_recipient' => $registrantEmail,
                'ticket_email_error' => $errorText,
            ]);

            return [
                'sent' => false,
                'status' => 'failed',
                'recipient' => $registrantEmail,
                'message' => "E-Ticket terbit, namun pengiriman ke {$registrantEmail} gagal: {$errorText}",
            ];
        }
    }
}
