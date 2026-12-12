<?php

declare(strict_types=1);

namespace App\Mail;

use App\Models\Booking;
use App\Services\QrCodeService;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Attachment;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class CheckInTicketMail extends Mailable
{
    use Queueable, SerializesModels;

    public string $qrPayload;
    public string $checkInCode;
    public string $qrPngBinary;
    public string $qrFilename;

    public function __construct(public Booking $booking)
    {
        $this->booking->loadMissing(['hotel', 'guests', 'seats.schedule.route', 'user']);

        $this->checkInCode = $this->booking->checkInCode();
        $this->qrPayload = $this->booking->checkInQrPayload();
        $this->qrFilename = "qr-checkin-{$this->booking->partner_booking_id}.png";
        $this->qrPngBinary = app(QrCodeService::class)->toPngBinary($this->qrPayload, 7, 4);
    }

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: "[LokaBook] E-Ticket & QR Check-In Resmi - {$this->booking->partner_booking_id}",
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.checkin-ticket',
            with: [
                'booking' => $this->booking,
                'checkInCode' => $this->checkInCode,
                'qrPayload' => $this->qrPayload,
                'qrPngBinary' => $this->qrPngBinary,
                'qrFilename' => $this->qrFilename,
            ],
        );
    }

    /**
     * Attach printable PDF E-Voucher containing the matching Check-In QR code.
     *
     * @return array<int, Attachment>
     */
    public function attachments(): array
    {
        $qrDataUri = 'data:image/png;base64,' . base64_encode($this->qrPngBinary);
        $pdfBytes = Pdf::loadView('pdf.voucher', [
            'booking' => $this->booking,
            'qrDataUri' => $qrDataUri,
        ])->setPaper('a4', 'portrait')->output();

        return [
            Attachment::fromData(
                fn () => $pdfBytes,
                "LokaBook-Voucher-{$this->booking->partner_booking_id}.pdf"
            )->withMime('application/pdf'),
        ];
    }
}
