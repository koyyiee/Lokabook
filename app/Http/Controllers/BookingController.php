<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\Booking;
use App\Models\TransportSeat;
use App\Services\PaymentProofService;
use App\Services\QrCodeService;
use App\Services\TravelokaHotelService;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Inertia\Inertia;
use Inertia\Response;

class BookingController extends Controller
{
    public function __construct(
        protected TravelokaHotelService $hotelService
    ) {}

    /**
     * My Bookings & Smart Trip Timeline (GET /bookings).
     */
    public function index(Request $request): Response
    {
        $user = $request->user();
        $searchId = $request->input('search_id');

        $query = Booking::with(['hotel', 'guests', 'seats']);

        if ($user) {
            $query->where(function ($q) use ($user, $searchId) {
                $q->where('user_id', $user->id);
                if ($searchId) {
                    $q->orWhere('partner_booking_id', 'LIKE', "%{$searchId}%")
                      ->orWhere('itinerary_id', 'LIKE', "%{$searchId}%");
                }
            });
        } elseif ($searchId) {
            $query->where('partner_booking_id', 'LIKE', "%{$searchId}%")
                  ->orWhere('itinerary_id', 'LIKE', "%{$searchId}%");
        } else {
            // For guest users without search, return latest sample bookings
            $query->latest()->limit(5);
        }

        $qrService = app(QrCodeService::class);

        $bookings = $query->latest()->get()->map(function (Booking $b) use ($user, $qrService) {
            // Sync with Traveloka if it's an issued hotel booking
            if ($b->booking_type === 'HOTEL' && $b->itinerary_id && $b->booking_status === 'ISSUED') {
                $detail = $this->hotelService->getBookingDetail($b->itinerary_id);
                if (!empty($detail['status'])) {
                    // Verified synced
                }
            }

            $canViewProof = $user && ($b->user_id === $user->id || $user->isAdmin());
            $isIssued = $b->booking_status === 'ISSUED';

            return [
                'id' => $b->id,
                'partnerBookingId' => $b->partner_booking_id,
                'bookingType' => $b->booking_type,
                'externalBookingId' => $b->external_booking_id,
                'itineraryId' => $b->itinerary_id,
                'bookingStatus' => $b->booking_status,
                'paymentStatus' => $b->payment_status,
                'cravepayToken' => $b->cravepay_token,
                'cravepayRedirectUrl' => $b->cravepay_redirect_url,
                'totalSellAmount' => $b->total_sell_amount,
                'currency' => $b->currency,
                'specialRequest' => $b->special_request,
                'createdAt' => $b->created_at->format('d M Y H:i'),
                'hasPaymentProof' => !empty($b->payment_proof_path),
                'paymentProofChannel' => $b->payment_proof_channel,
                'paymentProofUploadedAt' => $b->payment_proof_uploaded_at?->format('d M Y H:i'),
                'paymentRejectionReason' => $b->payment_rejection_reason,
                'proofUrl' => ($canViewProof && $b->payment_proof_path) ? route('bookings.proof', $b->id) : null,
                'checkInCode' => $isIssued ? $b->checkInCode() : null,
                'checkInQrDataUri' => $isIssued ? $qrService->toDataUri($b->checkInQrPayload(), 6, 3) : null,
                'ticketSentAt' => $b->ticket_sent_at?->format('d M Y H:i'),
                'ticketEmailStatus' => $b->ticket_email_status,
                'ticketEmailRecipient' => $b->ticket_email_recipient ?? $b->registrantEmail(),
                'hotel' => $b->hotel ? [
                    'propertyName' => $b->hotel->property_name,
                    'roomName' => $b->hotel->room_name,
                    'checkInDate' => $b->hotel->check_in_date->format('d M Y'),
                    'checkOutDate' => $b->hotel->check_out_date->format('d M Y'),
                    'numRooms' => $b->hotel->num_rooms,
                    'numAdults' => $b->hotel->num_adults,
                    'mealType' => $b->hotel->meal_type,
                    'isRefundable' => (bool) $b->hotel->is_refundable,
                ] : null,
                'guests' => $b->guests->map(function ($g) {
                    return [
                        'name' => "{$g->title} {$g->first_name} {$g->last_name}",
                        'idType' => $g->id_type,
                        'idNumber' => $g->id_number,
                        'seatNumber' => $g->seat_number,
                    ];
                }),
            ];
        });

        return Inertia::render('Bookings/Index', [
            'bookings' => $bookings,
            'searchId' => $searchId,
        ]);
    }

    /**
     * Generate E-Voucher & E-Ticket PDF (GET /bookings/{booking}/pdf).
     */
    public function downloadPdf(Booking $booking, QrCodeService $qrCodeService): HttpResponse
    {
        $booking->load(['hotel', 'guests', 'seats.schedule.route']);

        $qrDataUri = $qrCodeService->toDataUri($booking->checkInQrPayload(), 6, 3);

        $pdf = Pdf::loadView('pdf.voucher', [
            'booking' => $booking,
            'qrDataUri' => $qrDataUri,
        ])->setPaper('a4', 'portrait');

        $filename = "LokaBook-Voucher-{$booking->partner_booking_id}.pdf";

        return $pdf->download($filename);
    }

    /**
     * Serve uploaded payment proof image/PDF safely for the booking owner or Admin.
     */
    public function showProof(Request $request, Booking $booking, PaymentProofService $proofService): HttpResponse
    {
        $user = $request->user();
        if (!$user || ($booking->user_id !== $user->id && !$user->isAdmin())) {
            abort(403, 'Akses bukti pembayaran ditolak.');
        }

        return $proofService->buildInlineResponse($booking);
    }

    /**
     * Cancel Booking (POST /bookings/{booking}/cancel).
     */
    public function cancel(Request $request, Booking $booking): RedirectResponse
    {
        $isRefundable = false;

        if ($booking->booking_type === 'HOTEL' && $booking->hotel) {
            $isRefundable = (bool) $booking->hotel->is_refundable;
        } else {
            $isRefundable = true; // Transport cancellation
        }

        if (!$isRefundable) {
            return back()->with('error', 'Pesanan ini bertipe Non-Refundable dan tidak dapat dibatalkan.');
        }

        if ($booking->booking_type === 'HOTEL' && $booking->itinerary_id) {
            $cancellationId = 'CAN-' . time();
            $this->hotelService->cancelBooking($booking->itinerary_id, $cancellationId);
        } else {
            // Release seats
            TransportSeat::where('booking_id', $booking->id)->update([
                'is_booked' => false,
                'booking_id' => null,
            ]);
        }

        $booking->update([
            'booking_status' => 'CANCELLED',
            'payment_status' => 'REFUNDED',
        ]);

        return back()->with('success', 'Pesanan berhasil dibatalkan dan status refund sedang diproses.');
    }

    /**
     * Admin Monitoring Dashboard (GET /admin/dashboard).
     */
    public function adminDashboard(Request $request): Response
    {
        $bookings = Booking::with(['hotel', 'guests', 'user'])
            ->latest()
            ->limit(50)
            ->get();

        $stats = [
            'totalBookings' => Booking::count(),
            'totalRevenue' => Booking::where('payment_status', 'PAID')->sum('total_sell_amount'),
            'totalIssued' => Booking::where('booking_status', 'ISSUED')->count(),
            'totalCancelled' => Booking::where('booking_status', 'CANCELLED')->count(),
        ];

        return Inertia::render('Admin/Dashboard', [
            'bookings' => $bookings,
            'stats' => $stats,
        ]);
    }
}
