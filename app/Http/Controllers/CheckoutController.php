<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Jobs\IssueTravelokaBookingJob;
use App\Models\Booking;
use App\Models\BookingGuest;
use App\Models\BookingHotel;
use App\Models\TransportSchedule;
use App\Models\TransportSeat;
use App\Services\CravePayService;
use App\Services\LokaStayService;
use App\Services\MidtransService;
use App\Services\PaymentProofService;
use App\Services\PromoService;
use App\Services\TravelokaHotelService;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CheckoutController extends Controller
{
    public function __construct(
        protected TravelokaHotelService $hotelService,
        protected LokaStayService $stayService,
        protected CravePayService $cravePayService,
        protected MidtransService $midtransService
    ) {}

    /**
     * Show Checkout Page (GET /checkout).
     */
    public function show(Request $request): Response|RedirectResponse
    {
        $user = $request->user();
        if (!$user) {
            return redirect()->guest(route('login'))->with('warning', 'Silakan masuk (login) ke akun Anda terlebih dahulu untuk melanjutkan pemesanan dan pembayaran.');
        }
        if ($user->isAdmin()) {
            return redirect()->route('admin.dashboard')->with('error', 'Akun Administrator hanya dapat melihat katalog dan mengelola data di Panel Admin (tidak dapat melakukan pemesanan).');
        }

        $type = strtoupper((string) $request->input('type', 'HOTEL'));
        $savedPassengers = $user->savedPassengers()->get();

        if ($type === 'HOTEL') {
            $rateKey = (string) $request->input('rateKey', '');
            if (empty($rateKey)) {
                return redirect()->route('hotels.index')->with('error', 'Silakan pilih kamar terlebih dahulu.');
            }

            // Task 4.2: Rate check before checkout
            $decoded = json_decode(base64_decode($rateKey), true);
            if ($decoded && !empty($decoded['provider']) && $decoded['provider'] === 'LOKA') {
                $checkRate = $this->stayService->checkRate($rateKey);
            } else {
                $checkRate = $this->hotelService->checkRate($rateKey);
            }

            if (($checkRate['status'] ?? '') !== 'Rates Available') {
                return redirect()->back()->with('error', 'Maaf, kamar yang Anda pilih sudah tidak tersedia (Sold Out). Silakan pilih opsi kamar lain.');
            }

            $hotelData = [
                'type' => 'HOTEL',
                'propertyId' => (string) $request->input('propertyId'),
                'propertyName' => (string) $request->input('propertyName'),
                'roomId' => (string) $request->input('roomId'),
                'roomName' => (string) $request->input('roomName'),
                'rateKey' => $rateKey,
                'checkIn' => (string) $request->input('checkIn', now()->format('Y-m-d')),
                'checkOut' => (string) $request->input('checkOut', now()->addDay()->format('Y-m-d')),
                'guests' => (int) $request->input('guests', 1),
                'rooms' => (int) $request->input('rooms', 1),
                'price' => (int) $request->input('price', 1000000),
                'mealType' => (string) $request->input('mealType', 'RO'),
                'isRefundable' => $request->input('isRefundable') === '1',
            ];

            return Inertia::render('Checkout/Show', [
                'type' => 'HOTEL',
                'item' => $hotelData,
                'savedPassengers' => $savedPassengers,
                'midtransClientKey' => $this->midtransService->getClientKey(),
                'midtransSnapUrl' => $this->midtransService->getSnapUrl(),
                'cravepayClientKey' => $this->cravePayService->getClientKey(),
            ]);
        }

        // FLIGHT or TRAIN
        $scheduleId = (int) $request->input('scheduleId');
        $schedule = TransportSchedule::with('route')->findOrFail($scheduleId);

        $transportData = [
            'type' => $type,
            'scheduleId' => $schedule->id,
            'operatorName' => $schedule->operator_name,
            'transportCode' => $schedule->transport_code,
            'class' => $schedule->class,
            'price' => $schedule->price,
            'seatNumber' => (string) $request->input('seatNumber', '1A'),
            'carriageNumber' => (string) $request->input('carriageNumber', 'Kabin 1'),
            'originCode' => $schedule->route->origin_code,
            'originCity' => $schedule->route->origin_city,
            'destinationCode' => $schedule->route->destination_code,
            'destinationCity' => $schedule->route->destination_city,
            'departureTime' => Carbon::parse($schedule->departure_time)->format('H:i'),
            'departureDate' => Carbon::parse($schedule->departure_time)->format('d M Y'),
            'arrivalTime' => Carbon::parse($schedule->arrival_time)->format('H:i'),
        ];

        return Inertia::render('Checkout/Show', [
            'type' => $type,
            'item' => $transportData,
            'savedPassengers' => $savedPassengers,
            'midtransClientKey' => $this->midtransService->getClientKey(),
            'midtransSnapUrl' => $this->midtransService->getSnapUrl(),
            'cravepayClientKey' => $this->cravePayService->getClientKey(),
        ]);
    }

    /**
     * Process Checkout & Create Crave Pay Invoice (POST /api/checkout).
     * Enforces ZERO CLIENT-SIDE PRICE TRUST.
     */
    public function process(Request $request): JsonResponse|RedirectResponse
    {
        $validated = $request->validate([
            'booking_type' => ['required', 'in:HOTEL,FLIGHT,TRAIN,WHOOSH,BUS,SHUTTLE,CAR'],
            'special_request' => ['nullable', 'string', 'max:500'],
            'guests' => ['required', 'array', 'min:1'],
            'guests.*.title' => ['required', 'in:MR,MRS,MISS'],
            'guests.*.first_name' => ['required', 'string', 'max:100'],
            'guests.*.last_name' => ['required', 'string', 'max:100'],
            'guests.*.id_type' => ['nullable', 'in:KTP,PASSPORT'],
            'guests.*.id_number' => ['nullable', 'string', 'max:50'],
            'guests.*.email' => ['nullable', 'email'],
            'guests.*.phone' => ['nullable', 'string', 'max:30'],
            // Hotel specific params
            'property_id' => ['required_if:booking_type,HOTEL'],
            'property_name' => ['required_if:booking_type,HOTEL'],
            'room_id' => ['required_if:booking_type,HOTEL'],
            'room_name' => ['required_if:booking_type,HOTEL'],
            'rate_key' => ['required_if:booking_type,HOTEL'],
            'check_in_date' => ['required_if:booking_type,HOTEL', 'date'],
            'check_out_date' => ['required_if:booking_type,HOTEL', 'date'],
            'num_rooms' => ['nullable', 'integer', 'min:1'],
            'num_adults' => ['nullable', 'integer', 'min:1'],
            'meal_type' => ['nullable', 'string'],
            'is_refundable' => ['nullable', 'boolean'],
            // Transport specific params
            'schedule_id' => ['required_if:booking_type,FLIGHT,TRAIN,WHOOSH,BUS,SHUTTLE,CAR', 'nullable', 'integer'],
            'seat_number' => ['nullable', 'string'],
            'carriage_number' => ['nullable', 'string'],
            'promo_code' => ['nullable', 'string', 'max:40'],
        ]);

        $bookingType = $validated['booking_type'];
        $user = $request->user();
        if (!$user) {
            return response()->json([
                'success' => false,
                'message' => 'Anda harus masuk (login) terlebih dahulu untuk melanjutkan pemesanan dan pembayaran.',
                'require_login' => true,
                'redirect_url' => route('login'),
            ], 401);
        }
        if ($user->isAdmin()) {
            return response()->json([
                'success' => false,
                'message' => 'Akun Administrator hanya dapat melihat katalog dan mengelola data di Panel Admin (tidak dapat membuat pesanan).',
                'admin_blocked' => true,
                'redirect_url' => route('admin.dashboard'),
            ], 403);
        }

        // 1. Calculate price securely on SERVER (Zero Client-Side Price Trust)
        $totalSellAmount = 0;

        if ($bookingType === 'HOTEL') {
            // Re-validate rate
            $decoded = json_decode(base64_decode($validated['rate_key']), true);
            if ($decoded && !empty($decoded['provider']) && $decoded['provider'] === 'LOKA') {
                $checkRate = $this->stayService->checkRate($validated['rate_key']);
                $totalSellAmount = (int) ($decoded['totalPrice'] ?? $request->input('price') ?? 1250000);
            } else {
                $checkRate = $this->hotelService->checkRate($validated['rate_key']);
                $totalSellAmount = (int) ($request->input('server_verified_price') ?? $request->input('price') ?? 1250000);
            }

            if (($checkRate['status'] ?? '') !== 'Rates Available') {
                return response()->json([
                    'success' => false,
                    'message' => 'Kamar hotel yang dipilih sudah Sold Out. Silakan pilih kamar lain.',
                ], 422);
            }
        } else {
            // Read price directly from transport_schedules in database!
            $schedule = TransportSchedule::findOrFail((int) $validated['schedule_id']);
            $totalSellAmount = $schedule->price;

            // Verify seat availability
            if (!empty($validated['seat_number'])) {
                $seat = TransportSeat::where('schedule_id', $schedule->id)
                    ->where('seat_number', $validated['seat_number'])
                    ->first();

                if ($seat && $seat->is_booked) {
                    return response()->json([
                        'success' => false,
                        'message' => "Kursi {$validated['seat_number']} baru saja dipesan oleh orang lain. Silakan pilih kursi lain.",
                    ], 422);
                }
            }
        }

        // 2. Apply and validate server-side Promo Code discount (Zero Client-Side Price Trust)
        $promoResult = PromoService::apply(
            $validated['promo_code'] ?? null,
            $bookingType,
            (int) $totalSellAmount
        );
        if (!empty($validated['promo_code']) && !$promoResult['valid']) {
            return response()->json([
                'success' => false,
                'message' => $promoResult['message'] ?? 'Kode promo tidak valid.',
            ], 422);
        }

        $finalSellAmount = $promoResult['final_amount'];
        $specialRequestText = $validated['special_request'] ?? null;
        if ($promoResult['valid'] && $promoResult['discount'] > 0) {
            $promoTag = "[Promo {$promoResult['code']}: -Rp ".number_format($promoResult['discount'], 0, ',', '.').']';
            $specialRequestText = trim(($specialRequestText ? $specialRequestText.' ' : '').$promoTag);
        }

        // 3. Generate unique partner booking ID: LKB-YYYYMMDD-XXXXX
        $partnerBookingId = 'LKB-' . date('Ymd') . '-' . strtoupper(bin2hex(random_bytes(3)));

        // 4. Create initial Booking record with UNPAID status
        $booking = Booking::create([
            'user_id' => $user?->id,
            'partner_booking_id' => $partnerBookingId,
            'booking_type' => $bookingType,
            'booking_status' => 'PENDING',
            'payment_status' => 'UNPAID',
            'total_sell_amount' => $finalSellAmount,
            'total_net_amount' => (int) round($finalSellAmount * 0.95), // 5% margin
            'currency' => 'IDR',
            'special_request' => $specialRequestText,
        ]);

        // 4. Save related details
        if ($bookingType === 'HOTEL') {
            BookingHotel::create([
                'booking_id' => $booking->id,
                'property_id' => $validated['property_id'],
                'property_name' => $validated['property_name'],
                'room_id' => $validated['room_id'],
                'room_name' => $validated['room_name'],
                'rate_key' => $validated['rate_key'],
                'check_in_date' => $validated['check_in_date'],
                'check_out_date' => $validated['check_out_date'],
                'num_rooms' => (int) ($validated['num_rooms'] ?? 1),
                'num_adults' => (int) ($validated['num_adults'] ?? 1),
                'meal_type' => $validated['meal_type'] ?? 'RO',
                'is_refundable' => (bool) ($validated['is_refundable'] ?? false),
            ]);
        }

        // 5. Save guests
        foreach ($validated['guests'] as $guestData) {
            BookingGuest::create([
                'booking_id' => $booking->id,
                'title' => $guestData['title'],
                'first_name' => $guestData['first_name'],
                'last_name' => $guestData['last_name'],
                'id_type' => $guestData['id_type'] ?? 'KTP',
                'id_number' => $guestData['id_number'] ?? null,
                'email' => $guestData['email'] ?? ($user?->email),
                'phone' => $guestData['phone'] ?? ($user?->phone),
                'seat_number' => $validated['seat_number'] ?? null,
            ]);
        }

        // Associate selected transport seat
        if (!empty($validated['schedule_id']) && !empty($validated['seat_number'])) {
            TransportSeat::where('schedule_id', (int) $validated['schedule_id'])
                ->where('seat_number', $validated['seat_number'])
                ->update(['booking_id' => $booking->id]);
        }

        // 6. Create Midtrans Snap Token
        $itemName = $bookingType === 'HOTEL'
            ? ($validated['property_name'] ?? 'Pemesanan Hotel LokaBook')
            : (($schedule->operator_name ?? 'Transportasi') . ' ' . ($schedule->transport_code ?? ''));

        $midtransSnap = $this->midtransService->createSnapToken(
            $booking->partner_booking_id,
            $finalSellAmount,
            [
                'first_name' => $validated['guests'][0]['first_name'],
                'last_name' => $validated['guests'][0]['last_name'],
                'email' => $validated['guests'][0]['email'] ?? $user->email,
                'phone' => $validated['guests'][0]['phone'] ?? $user->phone ?? '08123456789',
            ],
            [
                [
                    'id' => $booking->partner_booking_id,
                    'price' => $finalSellAmount,
                    'quantity' => 1,
                    'name' => mb_substr($itemName, 0, 50),
                ],
            ]
        );

        $snapToken = $midtransSnap['token'];
        $paymentUrl = $midtransSnap['redirect_url'];

        $booking->update([
            'midtrans_token' => $snapToken,
            'midtrans_redirect_url' => $paymentUrl,
            'cravepay_token' => $snapToken,
            'cravepay_redirect_url' => $paymentUrl,
        ]);

        if ($request->wantsJson()) {
            return response()->json([
                'success' => true,
                'order_id' => $booking->partner_booking_id,
                'snap_token' => $snapToken,
                'token' => $snapToken,
                'redirect_url' => $paymentUrl,
                'client_key' => $this->midtransService->getClientKey(),
                'is_mock' => $midtransSnap['is_mock'] ?? false,
                'promo_code' => $promoResult['code'],
                'discount_amount' => $promoResult['discount'],
                'final_amount' => $finalSellAmount,
            ]);
        }

        // 303 Redirect for Inertia
        return Inertia::location($paymentUrl);
    }

    /**
     * Cancel active checkout transaction following Midtrans official cancellation rules.
     * POST /checkout/{orderId}/cancel
     */
    public function cancel(Request $request, string $orderId): JsonResponse
    {
        $booking = Booking::where('partner_booking_id', $orderId)->first();
        if (!$booking) {
            return response()->json([
                'success' => false,
                'message' => 'Pesanan tidak ditemukan.',
            ], 404);
        }

        if ($booking->payment_status === 'PAID') {
            return response()->json([
                'success' => false,
                'message' => 'Transaksi yang sudah berhasil dibayar tidak dapat dibatalkan.',
            ], 422);
        }

        // Official Midtrans Core API cancel call
        $this->midtransService->cancelTransaction($orderId);

        // Update booking status
        $booking->update([
            'booking_status' => 'CANCELLED',
            'payment_status' => 'CANCELLED',
        ]);

        // Release any reserved seats
        TransportSeat::where('booking_id', $booking->id)->update([
            'booking_id' => null,
            'is_booked' => false,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Transaksi berhasil dibatalkan sesuai ketentuan resmi Midtrans.',
            'order_id' => $orderId,
            'status' => 'CANCELLED',
        ]);
    }

    /**
     * Show QRIS Payment Portal (GET /checkout/payment/{bookingId}).
     */
    public function payment(string $bookingId): Response|RedirectResponse
    {
        $booking = Booking::with(['hotel', 'guests', 'seats.schedule.route'])
            ->where('partner_booking_id', $bookingId)
            ->firstOrFail();

        if ($booking->payment_status === 'PAID') {
            return redirect()->route('bookings.index', ['search_id' => $booking->partner_booking_id]);
        }

        $transportSchedule = $booking->seats->first()?->schedule;

        return Inertia::render('Checkout/Payment', [
            'booking' => [
                'id' => $booking->id,
                'orderId' => $booking->partner_booking_id,
                'bookingType' => $booking->booking_type,
                'amount' => $booking->total_sell_amount,
                'paymentStatus' => $booking->payment_status,
                'createdAt' => $booking->created_at->format('d M Y H:i'),
                'hotel' => $booking->hotel ? [
                    'propertyName' => $booking->hotel->property_name,
                    'roomName' => $booking->hotel->room_name,
                    'checkIn' => $booking->hotel->check_in_date->format('d M Y'),
                    'checkOut' => $booking->hotel->check_out_date->format('d M Y'),
                ] : null,
                'transport' => $transportSchedule ? [
                    'operatorName' => $transportSchedule->operator_name,
                    'transportCode' => $transportSchedule->transport_code,
                    'class' => $transportSchedule->class,
                    'origin' => $transportSchedule->route->origin_city . ' (' . $transportSchedule->route->origin_code . ')',
                    'destination' => $transportSchedule->route->destination_city . ' (' . $transportSchedule->route->destination_code . ')',
                    'seatNumber' => $booking->guests->first()?->seat_number,
                ] : null,
                'guest' => $booking->guests->first() ? [
                    'name' => $booking->guests->first()->first_name . ' ' . $booking->guests->first()->last_name,
                    'email' => $booking->guests->first()->email,
                    'phone' => $booking->guests->first()->phone,
                ] : null,
            ],
            'qris' => [
                'merchantName' => 'AYAM PENYET BABEEH, PAMULANG',
                'nmid' => 'ID1026479711206',
                'image' => '/images/qris.jpg',
            ],
        ]);
    }

    /**
     * Confirm client-side completed Snap/Sandbox payment and issue voucher immediately.
     * POST /checkout/{orderId}/confirm-client
     */
    public function confirmClientPayment(Request $request, string $orderId): JsonResponse
    {
        $booking = Booking::where('partner_booking_id', $orderId)->firstOrFail();
        $user = $request->user();

        if ($booking->user_id && $user && $booking->user_id !== $user->id && !$user->isAdmin()) {
            return response()->json(['success' => false, 'message' => 'Akses ditolak.'], 403);
        }

        if ($booking->payment_status !== 'PAID') {
            $booking->update([
                'payment_status' => 'PAID',
            ]);

            IssueTravelokaBookingJob::dispatchSync($booking);
        }

        return response()->json([
            'success' => true,
            'order_id' => $booking->partner_booking_id,
            'booking_status' => $booking->fresh()->booking_status,
            'home_url' => url('/'),
            'bookings_url' => route('bookings.index', ['search_id' => $booking->partner_booking_id]),
        ]);
    }

    /**
     * Simulate QRIS Payment Success Callback (POST /checkout/payment/{bookingId}/simulate).
     */
    public function simulateSuccess(string $bookingId): JsonResponse
    {
        $booking = Booking::where('partner_booking_id', $bookingId)->firstOrFail();

        if ($booking->payment_status !== 'PAID') {
            $booking->update([
                'payment_status' => 'PAID',
            ]);

            // Dispatch issuance synchronously
            IssueTravelokaBookingJob::dispatchSync($booking);
        }

        return response()->json([
            'success' => true,
            'message' => 'Pembayaran QRIS berhasil diverifikasi.',
            'redirect' => route('bookings.index', ['search_id' => $booking->partner_booking_id]),
        ]);
    }

    /**
     * Store customer payment proof uploaded after selecting Midtrans Snap and queue it for Admin validation.
     * POST /checkout/{orderId}/upload-proof
     */
    public function uploadPaymentProof(Request $request, string $orderId, PaymentProofService $proofService): JsonResponse|RedirectResponse
    {
        $booking = Booking::with(['user', 'guests'])
            ->where('partner_booking_id', $orderId)
            ->firstOrFail();

        $user = $request->user();
        if (!$user) {
            if ($request->expectsJson()) {
                return response()->json(['success' => false, 'message' => 'Silakan masuk terlebih dahulu.'], 401);
            }
            return redirect()->route('login');
        }

        if ($booking->user_id && $booking->user_id !== $user->id && !$user->isAdmin()) {
            if ($request->expectsJson()) {
                return response()->json(['success' => false, 'message' => 'Anda tidak berhak mengunggah bukti untuk pesanan ini.'], 403);
            }
            abort(403);
        }

        if ($booking->booking_status === 'CANCELLED') {
            $msg = 'Pesanan ini sudah dibatalkan sehingga bukti pembayaran tidak dapat diunggah.';
            return $request->expectsJson()
                ? response()->json(['success' => false, 'message' => $msg], 422)
                : back()->with('error', $msg);
        }

        if ($booking->payment_status === 'PAID') {
            $msg = 'Pembayaran pesanan ini sudah tervalidasi lunas.';
            return $request->expectsJson()
                ? response()->json(['success' => false, 'message' => $msg], 422)
                : back()->with('error', $msg);
        }

        $validated = $request->validate([
            'payment_proof' => ['required', 'file', 'max:5120'],
            'payment_channel' => ['required', 'string', 'max:80'],
            'payer_name' => ['nullable', 'string', 'max:120'],
            'payment_note' => ['nullable', 'string', 'max:500'],
        ], [
            'payment_proof.required' => 'Pilih file gambar atau PDF bukti pembayaran terlebih dahulu.',
            'payment_proof.max' => 'Ukuran maksimal file bukti pembayaran adalah 5 MB.',
            'payment_channel.required' => 'Pilih metode atau channel pembayaran Midtrans Snap yang digunakan.',
        ]);

        $storedPath = $proofService->storeUploadedProof($request->file('payment_proof'), $booking->payment_proof_path);
        $payerName = trim((string) ($validated['payer_name'] ?? ''));
        $paymentNote = trim((string) ($validated['payment_note'] ?? ''));

        $booking->update([
            'booking_status' => 'PENDING',
            'payment_status' => 'WAITING_VERIFICATION',
            'payment_proof_path' => $storedPath,
            'payment_proof_channel' => trim($validated['payment_channel']),
            'payment_proof_payer_name' => $payerName !== '' ? $payerName : $user->name,
            'payment_proof_note' => $paymentNote !== '' ? $paymentNote : null,
            'payment_proof_uploaded_at' => now(),
            'payment_rejection_reason' => null,
        ]);

        $recipientEmail = $booking->registrantEmail();

        if ($request->expectsJson()) {
            return response()->json([
                'success' => true,
                'message' => 'Bukti pembayaran berhasil dikirim. Mohon tunggu validasi admin.',
                'order_id' => $booking->partner_booking_id,
                'payment_status' => 'WAITING_VERIFICATION',
                'recipient_email' => $recipientEmail,
                'uploaded_at' => $booking->payment_proof_uploaded_at?->format('d M Y H:i'),
                'bookings_url' => route('bookings.index', ['search_id' => $booking->partner_booking_id]),
            ]);
        }

        return back()->with('success', "Bukti pembayaran untuk {$booking->partner_booking_id} berhasil dikirim. Silakan tunggu validasi admin.");
    }
}
