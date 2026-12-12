<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Jobs\IssueTravelokaBookingJob;
use App\Models\Booking;
use App\Models\BookingGuest;
use App\Models\BookingHotel;
use App\Models\Property;
use App\Models\Room;
use App\Models\RoomInventory;
use App\Models\TransportRoute;
use App\Models\TransportSchedule;
use App\Models\TransportSeat;
use App\Models\User;
use App\Services\MidtransService;
use App\Services\PaymentProofService;
use App\Services\TicketEmailService;
use Carbon\Carbon;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class PartnerDashboardController extends Controller
{
    /**
     * Admin Operations Dashboard (Protected by 'admin' middleware).
     */
    public function index(Request $request): Response
    {
        $bookings = Booking::with(['hotel', 'guests', 'user'])
            ->latest()
            ->limit(100)
            ->get();

        $properties = Property::with(['rooms.inventories' => function ($q) {
            $q->where('date', '>=', now()->toDateString())->limit(7);
        }])->latest()->get();

        $schedules = TransportSchedule::with('route')
            ->where('departure_time', '>=', now()->subHours(2))
            ->orderBy('departure_time')
            ->limit(100)
            ->get();

        $routes = TransportRoute::orderBy('origin_city')->get();

        $users = User::withCount('bookings')
            ->latest()
            ->get()
            ->map(function (User $u) {
                return [
                    'id' => $u->id,
                    'name' => $u->name,
                    'email' => $u->email,
                    'phone' => $u->phone,
                    'role' => strtoupper((string) ($u->role ?? 'USER')),
                    'is_suspended' => (bool) $u->is_suspended,
                    'suspended_at' => $u->suspended_at?->format('d M Y H:i'),
                    'suspension_reason' => $u->suspension_reason,
                    'loyalty_points' => (int) ($u->loyalty_points ?? 0),
                    'bookings_count' => (int) $u->bookings_count,
                    'created_at' => $u->created_at?->format('d M Y') ?? '-',
                ];
            });

        $stats = [
            'totalBookings' => Booking::count(),
            'totalRevenue' => (int) Booking::where('payment_status', 'PAID')->sum('total_sell_amount'),
            'totalIssued' => Booking::where('booking_status', 'ISSUED')->count(),
            'totalPending' => Booking::where('booking_status', 'PENDING')->count(),
            'totalWaitingValidation' => Booking::where('payment_status', 'WAITING_VERIFICATION')->where('booking_status', '!=', 'CANCELLED')->count(),
            'totalUnpaid' => Booking::where('payment_status', 'UNPAID')->where('booking_status', '!=', 'CANCELLED')->count(),
            'totalCancelled' => Booking::where('booking_status', 'CANCELLED')->count(),
            'totalProperties' => Property::count(),
            'activeProperties' => Property::where('is_active', true)->count(),
            'totalRooms' => Room::count(),
            'totalSchedules' => TransportSchedule::count(),
            'totalUsers' => User::count(),
            'activeUsers' => User::where('is_suspended', false)->count(),
            'suspendedUsers' => User::where('is_suspended', true)->count(),
        ];

        // Real 7-day revenue & transaction volume trend
        $revenueSeries = [];
        for ($i = 6; $i >= 0; $i--) {
            $day = Carbon::today()->subDays($i);
            $dayQuery = Booking::whereDate('created_at', $day->toDateString());
            $revenueSeries[] = [
                'label' => $day->format('d M'),
                'revenue' => (int) (clone $dayQuery)->where('payment_status', 'PAID')->sum('total_sell_amount'),
                'count' => (int) $dayQuery->count(),
            ];
        }

        // Real service-level breakdown
        $serviceTypes = [
            'HOTEL' => 'Hotel & Penginapan',
            'FLIGHT' => 'Tiket Pesawat',
            'TRAIN' => 'Kereta Api KAI',
            'WHOOSH' => 'Kereta Cepat Whoosh',
            'BUS' => 'Bus & Travel',
            'SHUTTLE' => 'Antar Jemput Bandara',
            'CAR' => 'Rental Mobil',
        ];
        $serviceBreakdown = [];
        foreach ($serviceTypes as $typeKey => $typeLabel) {
            $typeQuery = Booking::where('booking_type', $typeKey);
            $serviceBreakdown[] = [
                'type' => $typeKey,
                'label' => $typeLabel,
                'count' => (int) (clone $typeQuery)->count(),
                'revenue' => (int) (clone $typeQuery)->where('payment_status', 'PAID')->sum('total_sell_amount'),
            ];
        }

        return Inertia::render('Admin/Dashboard', [
            'bookings' => $bookings,
            'properties' => $properties,
            'schedules' => $schedules,
            'routes' => $routes,
            'users' => $users,
            'stats' => $stats,
            'revenueSeries' => $revenueSeries,
            'serviceBreakdown' => $serviceBreakdown,
            'mailConfig' => [
                'mailer' => (string) config('mail.default', 'log'),
                'fromAddress' => (string) config('mail.from.address', ''),
            ],
        ]);
    }

    /**
     * Read-Only Loka Partners Portal for regular users and guests (/partners).
     * Shows public catalog + ONLY the authenticated user's own transaction summary.
     */
    public function partners(Request $request): Response
    {
        $user = $request->user();

        $properties = Property::where('is_active', true)
            ->with(['rooms.inventories' => function ($q) {
                $q->where('date', '>=', now()->toDateString())->limit(3);
            }])
            ->latest()
            ->get();

        $schedules = TransportSchedule::with('route')
            ->where('departure_time', '>=', now()->subHours(2))
            ->orderBy('departure_time')
            ->limit(60)
            ->get();

        if ($user) {
            $userBookingsQuery = Booking::with(['hotel', 'guests'])
                ->where('user_id', $user->id);

            $bookings = (clone $userBookingsQuery)->latest()->limit(50)->get();
            $stats = [
                'isGuest' => false,
                'totalBookings' => (clone $userBookingsQuery)->count(),
                'totalSpent' => (int) (clone $userBookingsQuery)->where('payment_status', 'PAID')->sum('total_sell_amount'),
                'totalIssued' => (clone $userBookingsQuery)->where('booking_status', 'ISSUED')->count(),
                'totalPending' => (clone $userBookingsQuery)->where('booking_status', 'PENDING')->count(),
                'activeProperties' => $properties->count(),
                'totalSchedules' => TransportSchedule::where('departure_time', '>=', now())->count(),
            ];
        } else {
            $bookings = collect();
            $stats = [
                'isGuest' => true,
                'totalBookings' => 0,
                'totalSpent' => 0,
                'totalIssued' => 0,
                'totalPending' => 0,
                'activeProperties' => $properties->count(),
                'totalSchedules' => TransportSchedule::where('departure_time', '>=', now())->count(),
            ];
        }

        return Inertia::render('Partners/Index', [
            'properties' => $properties,
            'schedules' => $schedules,
            'bookings' => $bookings,
            'stats' => $stats,
        ]);
    }

    /**
     * Store new property in Loka Partners network.
     */
    public function storeProperty(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'property_type' => ['required', 'string', 'in:HOTEL,RESORT,VILLA,APARTMENT'],
            'city' => ['required', 'string', 'max:100'],
            'address' => ['required', 'string'],
            'star_rating' => ['required', 'integer', 'min:1', 'max:5'],
            'description' => ['nullable', 'string'],
            'image_url' => ['nullable', 'url'],
            'base_price' => ['required', 'integer', 'min:50000'],
            'default_room_name' => ['required', 'string', 'max:100'],
        ]);

        $slug = Str::slug($validated['name']) . '-' . rand(100, 999);
        $image = !empty($validated['image_url'])
            ? $validated['image_url']
            : 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80';

        $property = Property::create([
            'name' => $validated['name'],
            'slug' => $slug,
            'property_type' => $validated['property_type'],
            'city' => $validated['city'],
            'address' => $validated['address'],
            'star_rating' => (int) $validated['star_rating'],
            'review_score' => 4.8,
            'total_reviews' => 1,
            'facilities' => ['WiFi Gratis', 'AC Dingin', 'Restoran', 'Resepsionis 24 Jam'],
            'images' => [$image],
            'description' => $validated['description'] ?? 'Properti baru mitra resmi Loka Partners.',
            'check_in_time' => '14:00',
            'check_out_time' => '12:00',
            'is_active' => true,
        ]);

        $room = Room::create([
            'property_id' => $property->id,
            'name' => $validated['default_room_name'],
            'room_type' => 'DELUXE',
            'size_sqm' => 30,
            'max_guests' => 2,
            'max_adults' => 2,
            'max_children' => 1,
            'bed_type' => '1 King Bed',
            'facilities' => ['AC', 'Smart TV', 'Shower Air Panas', 'WiFi'],
            'images' => [$image],
            'is_active' => true,
        ]);

        $today = Carbon::today();
        for ($d = 0; $d < 60; $d++) {
            $date = $today->copy()->addDays($d)->toDateString();
            RoomInventory::create([
                'room_id' => $room->id,
                'date' => $date,
                'total_rooms' => 10,
                'available_rooms' => 10,
                'base_price' => (int) $validated['base_price'],
                'breakfast_price' => 75000,
                'is_breakfast_available' => true,
                'is_refundable' => true,
                'cancellation_policy' => 'Gratis pembatalan 24 jam sebelum check-in.',
            ]);
        }

        return redirect()->back()->with('success', "Properti '{$property->name}' berhasil ditambahkan ke jaringan Loka Partners.");
    }

    /**
     * Update existing property details and base rate.
     */
    public function updateProperty(Request $request, Property $property): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'property_type' => ['required', 'string', 'in:HOTEL,RESORT,VILLA,APARTMENT'],
            'city' => ['required', 'string', 'max:100'],
            'address' => ['required', 'string'],
            'star_rating' => ['required', 'integer', 'min:1', 'max:5'],
            'base_price' => ['nullable', 'integer', 'min:50000'],
        ]);

        $property->update([
            'name' => $validated['name'],
            'property_type' => $validated['property_type'],
            'city' => $validated['city'],
            'address' => $validated['address'],
            'star_rating' => (int) $validated['star_rating'],
        ]);

        if (!empty($validated['base_price'])) {
            $roomIds = $property->rooms()->pluck('id');
            if ($roomIds->isNotEmpty()) {
                RoomInventory::whereIn('room_id', $roomIds)
                    ->where('date', '>=', Carbon::today()->toDateString())
                    ->update(['base_price' => (int) $validated['base_price']]);
            }
        }

        return redirect()->back()->with('success', "Properti '{$property->name}' berhasil diperbarui.");
    }

    /**
     * Toggle property active status.
     */
    public function toggleProperty(Property $property): RedirectResponse
    {
        $property->update(['is_active' => !$property->is_active]);

        $status = $property->is_active ? 'diaktifkan' : 'dinonaktifkan';
        return redirect()->back()->with('success', "Properti '{$property->name}' berhasil {$status}.");
    }

    /**
     * Delete property.
     */
    public function destroyProperty(Property $property): RedirectResponse
    {
        $name = $property->name;
        $property->delete();

        return redirect()->back()->with('success', "Properti '{$name}' telah dihapus.");
    }

    /**
     * Store new Transport Schedule.
     */
    public function storeSchedule(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'route_id' => ['required', 'exists:transport_routes,id'],
            'transport_type' => ['required', 'in:FLIGHT,TRAIN,WHOOSH,BUS,SHUTTLE,CAR'],
            'operator_name' => ['required', 'string', 'max:100'],
            'transport_code' => ['required', 'string', 'max:50'],
            'departure_time' => ['required', 'date'],
            'arrival_time' => ['required', 'date', 'after:departure_time'],
            'class' => ['required', 'in:EKONOMI,BISNIS,EKSEKUTIF,PREMIUM EKONOMI,FIRST CLASS,SLEEPER,PRIVATE MPV,LEPAS KUNCI,DENGAN SUPIR'],
            'price' => ['required', 'integer', 'min:50000'],
            'total_seats' => ['required', 'integer', 'min:4', 'max:200'],
        ]);

        $schedule = TransportSchedule::create([
            'route_id' => (int) $validated['route_id'],
            'transport_type' => $validated['transport_type'],
            'operator_name' => $validated['operator_name'],
            'transport_code' => $validated['transport_code'],
            'departure_time' => $validated['departure_time'],
            'arrival_time' => $validated['arrival_time'],
            'class' => $validated['class'],
            'price' => (int) $validated['price'],
            'total_seats' => (int) $validated['total_seats'],
            'available_seats' => (int) $validated['total_seats'],
        ]);

        $carriages = match ($validated['transport_type']) {
            'TRAIN', 'WHOOSH' => ['Gerbong 1', 'Gerbong 2'],
            'BUS' => ['Deck Eksekutif', 'Suite Bawah'],
            'SHUTTLE' => ['Armada 1 (MPV)', 'Armada 2 (Shuttle)'],
            'CAR' => ['Dengan Supir', 'Lepas Kunci'],
            default => ['Kabin A', 'Kabin B'],
        };

        $seatsPerCarriage = (int) ceil($validated['total_seats'] / count($carriages));
        $seatCols = ['A', 'B', 'C', 'D'];

        foreach ($carriages as $carriage) {
            $count = 0;
            for ($row = 1; $row <= 15; $row++) {
                foreach ($seatCols as $col) {
                    if ($count >= $seatsPerCarriage) break 2;
                    TransportSeat::create([
                        'schedule_id' => $schedule->id,
                        'carriage_number' => $carriage,
                        'seat_number' => "{$row}{$col}",
                        'is_booked' => false,
                    ]);
                    $count++;
                }
            }
        }

        return redirect()->back()->with('success', "Jadwal {$schedule->transport_code} ({$schedule->operator_name}) berhasil diterbitkan.");
    }

    /**
     * Update existing transport schedule price, class, or operator.
     */
    public function updateSchedule(Request $request, TransportSchedule $schedule): RedirectResponse
    {
        $validated = $request->validate([
            'operator_name' => ['required', 'string', 'max:100'],
            'transport_code' => ['required', 'string', 'max:50'],
            'class' => ['required', 'in:EKONOMI,BISNIS,EKSEKUTIF,PREMIUM EKONOMI,FIRST CLASS,SLEEPER,PRIVATE MPV,LEPAS KUNCI,DENGAN SUPIR'],
            'price' => ['required', 'integer', 'min:50000'],
        ]);

        $schedule->update([
            'operator_name' => $validated['operator_name'],
            'transport_code' => $validated['transport_code'],
            'class' => $validated['class'],
            'price' => (int) $validated['price'],
        ]);

        return redirect()->back()->with('success', "Jadwal {$schedule->transport_code} berhasil diperbarui.");
    }

    /**
     * Delete schedule.
     */
    public function destroySchedule(TransportSchedule $schedule): RedirectResponse
    {
        $code = $schedule->transport_code;
        $schedule->delete();

        return redirect()->back()->with('success', "Jadwal {$code} telah dihapus.");
    }

    /**
     * Suspend or reactivate a registered user account.
     */
    public function toggleUserSuspension(Request $request, User $user): RedirectResponse
    {
        if ($user->id === $request->user()?->id) {
            return redirect()->back()->with('error', 'Anda tidak dapat menangguhkan akun administrator yang sedang digunakan.');
        }

        if ($user->isAdmin() && User::where('role', 'ADMIN')->where('is_suspended', false)->count() <= 1 && !$user->is_suspended) {
            return redirect()->back()->with('error', 'Minimal satu akun Administrator harus tetap aktif.');
        }

        $nextSuspended = !$user->is_suspended;

        if ($nextSuspended) {
            $validated = $request->validate([
                'suspension_reason' => ['required', 'string', 'min:5', 'max:500'],
            ], [
                'suspension_reason.required' => 'Alasan penangguhan wajib diisi agar pengguna mengetahui penyebabnya.',
                'suspension_reason.min' => 'Alasan penangguhan minimal 5 karakter.',
                'suspension_reason.max' => 'Alasan penangguhan maksimal 500 karakter.',
            ]);

            $reason = trim($validated['suspension_reason']);

            $user->update([
                'is_suspended' => true,
                'suspended_at' => now(),
                'suspension_reason' => $reason,
            ]);

            DB::table('sessions')->where('user_id', $user->id)->delete();

            return redirect()->back()->with('success', "Akun {$user->name} ({$user->email}) berhasil ditangguhkan dengan alasan: \"{$reason}\".");
        }

        $user->update([
            'is_suspended' => false,
            'suspended_at' => null,
            'suspension_reason' => null,
        ]);

        return redirect()->back()->with('success', "Akun {$user->name} ({$user->email}) telah diaktifkan kembali.");
    }

    /**
     * Change user role (USER, PARTNER, ADMIN).
     */
    public function updateUserRole(Request $request, User $user): RedirectResponse
    {
        $validated = $request->validate([
            'role' => ['required', 'in:USER,PARTNER,ADMIN'],
        ]);

        if ($user->id === $request->user()?->id && $validated['role'] !== 'ADMIN') {
            return redirect()->back()->with('error', 'Anda tidak dapat menurunkan peran akun administrator Anda sendiri.');
        }

        if ($user->isAdmin() && $validated['role'] !== 'ADMIN' && User::where('role', 'ADMIN')->count() <= 1) {
            return redirect()->back()->with('error', 'Harus ada minimal satu akun Administrator di sistem.');
        }

        $user->update(['role' => $validated['role']]);

        return redirect()->back()->with('success', "Peran {$user->name} diubah menjadi {$validated['role']}.");
    }

    /**
     * Permanently delete a user account.
     */
    public function destroyUser(Request $request, User $user): RedirectResponse
    {
        if ($user->id === $request->user()?->id) {
            return redirect()->back()->with('error', 'Anda tidak dapat menghapus akun administrator yang sedang masuk.');
        }

        if ($user->isAdmin() && User::where('role', 'ADMIN')->count() <= 1) {
            return redirect()->back()->with('error', 'Tidak dapat menghapus satu-satunya akun Administrator.');
        }

        $label = "{$user->name} ({$user->email})";
        DB::table('sessions')->where('user_id', $user->id)->delete();
        $user->savedPassengers()->delete();
        $user->delete();

        return redirect()->back()->with('success', "Akun {$label} telah dihapus permanen dari sistem.");
    }

    /**
     * Manually create a booking transaction from Admin Console.
     */
    public function storeBooking(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'user_id' => ['nullable', 'exists:users,id'],
            'booking_type' => ['required', 'in:HOTEL,FLIGHT,TRAIN,WHOOSH,BUS,SHUTTLE,CAR'],
            'booking_status' => ['required', 'in:PENDING,BOOKED,ISSUED,CANCELLED,FAILED'],
            'payment_status' => ['required', 'in:UNPAID,PAID,REFUNDED,CANCELLED'],
            'total_sell_amount' => ['required', 'integer', 'min:50000'],
            'guest_name' => ['required', 'string', 'max:120'],
            'guest_email' => ['nullable', 'email', 'max:150'],
            'property_name' => ['nullable', 'string', 'max:200'],
            'room_name' => ['nullable', 'string', 'max:150'],
            'seat_number' => ['nullable', 'string', 'max:30'],
            'special_request' => ['nullable', 'string', 'max:500'],
        ]);

        $partnerBookingId = 'LKB-ADM-' . date('Ymd') . '-' . strtoupper(bin2hex(random_bytes(3)));
        $itineraryId = $validated['booking_status'] === 'ISSUED'
            ? 'ITN-' . strtoupper(bin2hex(random_bytes(4)))
            : null;

        DB::transaction(function () use ($validated, $partnerBookingId, $itineraryId) {
            $booking = Booking::create([
                'user_id' => !empty($validated['user_id']) ? (int) $validated['user_id'] : null,
                'partner_booking_id' => $partnerBookingId,
                'booking_type' => $validated['booking_type'],
                'itinerary_id' => $itineraryId,
                'booking_status' => $validated['booking_status'],
                'payment_status' => $validated['payment_status'],
                'total_sell_amount' => (int) $validated['total_sell_amount'],
                'total_net_amount' => (int) round(((int) $validated['total_sell_amount']) * 0.95),
                'currency' => 'IDR',
                'special_request' => $validated['special_request'] ?? null,
            ]);

            if ($validated['booking_type'] === 'HOTEL') {
                BookingHotel::create([
                    'booking_id' => $booking->id,
                    'property_id' => 'LOKA-ADM',
                    'property_name' => !empty($validated['property_name']) ? $validated['property_name'] : 'LokaBook Partner Hotel',
                    'room_id' => 'ROOM-ADM',
                    'room_name' => !empty($validated['room_name']) ? $validated['room_name'] : 'Deluxe Room',
                    'rate_key' => 'manual-' . $partnerBookingId,
                    'check_in_date' => Carbon::today()->addDay(),
                    'check_out_date' => Carbon::today()->addDays(2),
                    'num_rooms' => 1,
                    'num_adults' => 2,
                    'meal_type' => 'BF',
                    'is_refundable' => true,
                ]);
            }

            $parts = preg_split('/\s+/', trim($validated['guest_name']), 2);
            BookingGuest::create([
                'booking_id' => $booking->id,
                'title' => 'MR',
                'first_name' => $parts[0] ?? $validated['guest_name'],
                'last_name' => $parts[1] ?? '-',
                'id_type' => 'KTP',
                'id_number' => '3171000000000001',
                'email' => $validated['guest_email'] ?? null,
                'seat_number' => !empty($validated['seat_number']) ? $validated['seat_number'] : null,
            ]);
        });

        return redirect()->back()->with('success', "Transaksi {$partnerBookingId} berhasil ditambahkan.");
    }

    /**
     * Update transaction status, payment status, itinerary, or amount from Admin Console.
     */
    public function updateBooking(Request $request, Booking $booking): RedirectResponse
    {
        $validated = $request->validate([
            'booking_status' => ['required', 'in:PENDING,BOOKED,ISSUED,CANCELLED,FAILED'],
            'payment_status' => ['required', 'in:UNPAID,WAITING_VERIFICATION,PROOF_REJECTED,PAID,REFUNDED,CANCELLED'],
            'total_sell_amount' => ['required', 'integer', 'min:50000'],
            'itinerary_id' => ['nullable', 'string', 'max:64'],
            'special_request' => ['nullable', 'string', 'max:500'],
        ]);

        $itineraryId = $validated['itinerary_id'] ?: $booking->itinerary_id;
        if ($validated['booking_status'] === 'ISSUED' && empty($itineraryId)) {
            $itineraryId = 'ITN-' . strtoupper(bin2hex(random_bytes(4)));
        }

        DB::transaction(function () use ($booking, $validated, $itineraryId) {
            $booking->update([
                'booking_status' => $validated['booking_status'],
                'payment_status' => $validated['payment_status'],
                'total_sell_amount' => (int) $validated['total_sell_amount'],
                'total_net_amount' => (int) round(((int) $validated['total_sell_amount']) * 0.95),
                'itinerary_id' => $itineraryId,
                'special_request' => $validated['special_request'] ?? null,
            ]);

            if ($validated['booking_status'] === 'CANCELLED') {
                TransportSeat::where('booking_id', $booking->id)->update([
                    'booking_id' => null,
                    'is_booked' => false,
                ]);
            }
        });

        return redirect()->back()->with('success', "Transaksi {$booking->partner_booking_id} berhasil diperbarui.");
    }

    /**
     * Stop a single abandoned (UNPAID) payment from Admin Console, cancel gateway order, and release held seats.
     */
    public function stopAbandonedPayment(Booking $booking, MidtransService $midtransService): RedirectResponse
    {
        if ($booking->payment_status === 'PAID') {
            return redirect()->back()->with('error', "Transaksi {$booking->partner_booking_id} sudah lunas dan tidak dapat dihentikan.");
        }

        if ($booking->booking_status === 'CANCELLED' && $booking->payment_status === 'CANCELLED') {
            return redirect()->back()->with('success', "Transaksi {$booking->partner_booking_id} sudah berstatus dibatalkan.");
        }

        $this->terminateUnpaidBooking($booking, $midtransService);

        return redirect()->back()->with('success', "Pembayaran terlantar {$booking->partner_booking_id} telah dihentikan dan kursi/alokasi dilepaskan.");
    }

    /**
     * Bulk-stop abandoned (UNPAID) payments optionally older than N minutes.
     */
    public function stopAllAbandonedPayments(Request $request, MidtransService $midtransService): RedirectResponse
    {
        $validated = $request->validate([
            'min_age_minutes' => ['nullable', 'integer', 'in:0,15,30,60'],
        ]);

        $minAgeMinutes = (int) ($validated['min_age_minutes'] ?? 0);

        $query = Booking::where('payment_status', 'UNPAID')
            ->where('booking_status', '!=', 'CANCELLED');

        if ($minAgeMinutes > 0) {
            $query->where('created_at', '<=', Carbon::now()->subMinutes($minAgeMinutes));
        }

        $abandonedBookings = $query->get();

        if ($abandonedBookings->isEmpty()) {
            $criteriaLabel = $minAgeMinutes > 0 ? "lebih dari {$minAgeMinutes} menit" : 'aktif';
            return redirect()->back()->with('error', "Tidak ada pembayaran terlantar ({$criteriaLabel}) yang perlu dihentikan.");
        }

        foreach ($abandonedBookings as $booking) {
            $this->terminateUnpaidBooking($booking, $midtransService);
        }

        $count = $abandonedBookings->count();

        return redirect()->back()->with('success', "{$count} pembayaran terlantar berhasil dihentikan dan kursi/alokasi dilepaskan.");
    }

    /**
     * Shared cancellation logic for terminating an unpaid/abandoned booking safely.
     */
    private function terminateUnpaidBooking(Booking $booking, MidtransService $midtransService): void
    {
        $midtransService->cancelTransaction($booking->partner_booking_id);

        $existingNote = trim((string) ($booking->special_request ?? ''));
        $adminTag = '[Dihentikan Admin: pembayaran terlantar]';
        $updatedNote = str_contains($existingNote, $adminTag)
            ? $existingNote
            : ($existingNote !== '' ? "{$existingNote} | {$adminTag}" : $adminTag);

        DB::transaction(function () use ($booking, $updatedNote) {
            $booking->update([
                'booking_status' => 'CANCELLED',
                'payment_status' => 'CANCELLED',
                'special_request' => Str::limit($updatedNote, 500, ''),
            ]);

            TransportSeat::where('booking_id', $booking->id)->update([
                'booking_id' => null,
                'is_booked' => false,
            ]);
        });
    }

    /**
     * Serve uploaded payment proof image or PDF in Admin Console.
     */
    public function showPaymentProof(Booking $booking, PaymentProofService $proofService): HttpResponse
    {
        return $proofService->buildInlineResponse($booking);
    }

    /**
     * Approve uploaded payment proof, issue booking/itinerary, and send Check-In QR Ticket email to registrant.
     */
    public function approvePaymentProof(Request $request, Booking $booking, TicketEmailService $ticketEmailService): RedirectResponse
    {
        if ($booking->booking_status === 'CANCELLED') {
            return redirect()->back()->with('error', "Transaksi {$booking->partner_booking_id} berstatus dibatalkan dan tidak dapat divalidasi.");
        }

        if (!$booking->payment_proof_path) {
            return redirect()->back()->with('error', "Transaksi {$booking->partner_booking_id} belum memiliki file bukti pembayaran yang diunggah.");
        }

        if ($booking->payment_status !== 'PAID' || $booking->booking_status !== 'ISSUED') {
            $booking->update([
                'payment_status' => 'PAID',
                'payment_verified_at' => now(),
                'payment_verified_by' => $request->user()?->id,
                'payment_rejection_reason' => null,
            ]);

            IssueTravelokaBookingJob::dispatchSync($booking);
        }

        $freshBooking = $booking->fresh(['user', 'guests', 'hotel', 'seats.schedule.route']);
        $mailResult = $ticketEmailService->sendCheckInTicket($freshBooking);

        $baseMsg = "Bukti pembayaran {$booking->partner_booking_id} divalidasi dan E-Ticket resmi terbit.";

        return redirect()->back()->with('success', "{$baseMsg} {$mailResult['message']}");
    }

    /**
     * Reject uploaded payment proof with a required reason so customer can re-upload.
     */
    public function rejectPaymentProof(Request $request, Booking $booking): RedirectResponse
    {
        if ($booking->booking_status === 'CANCELLED') {
            return redirect()->back()->with('error', "Transaksi {$booking->partner_booking_id} sudah dibatalkan.");
        }

        if ($booking->payment_status === 'PAID' && $booking->booking_status === 'ISSUED') {
            return redirect()->back()->with('error', "Transaksi {$booking->partner_booking_id} sudah lunas dan terbit.");
        }

        $validated = $request->validate([
            'rejection_reason' => ['required', 'string', 'min:5', 'max:500'],
        ], [
            'rejection_reason.required' => 'Alasan penolakan wajib diisi agar pemesan mengetahui perbaikannya.',
            'rejection_reason.min' => 'Alasan penolakan minimal 5 karakter.',
        ]);

        $booking->update([
            'payment_status' => 'PROOF_REJECTED',
            'booking_status' => 'PENDING',
            'payment_rejection_reason' => trim($validated['rejection_reason']),
            'payment_verified_at' => null,
            'payment_verified_by' => $request->user()?->id,
        ]);

        return redirect()->back()->with('success', "Bukti pembayaran {$booking->partner_booking_id} ditolak. Pemesan dapat mengunggah ulang bukti yang sesuai.");
    }

    /**
     * Resend the Check-In QR E-Ticket email to the registrant email address.
     */
    public function resendCheckInTicket(Booking $booking, TicketEmailService $ticketEmailService): RedirectResponse
    {
        if ($booking->payment_status !== 'PAID' && $booking->booking_status !== 'ISSUED') {
            return redirect()->back()->with('error', "Tiket hanya dapat dikirim untuk transaksi yang sudah lunas dan divalidasi.");
        }

        $mailResult = $ticketEmailService->sendCheckInTicket($booking);

        if ($mailResult['status'] === 'failed') {
            return redirect()->back()->with('error', $mailResult['message']);
        }

        return redirect()->back()->with('success', $mailResult['message']);
    }

    /**
     * Permanently delete a transaction from Admin Console.
     */
    public function destroyBooking(Booking $booking): RedirectResponse
    {
        $code = $booking->partner_booking_id;
        $proofPath = $booking->payment_proof_path;

        DB::transaction(function () use ($booking) {
            TransportSeat::where('booking_id', $booking->id)->update([
                'booking_id' => null,
                'is_booked' => false,
            ]);
            $booking->hotel()?->delete();
            $booking->guests()->delete();
            $booking->delete();
        });

        if ($proofPath && Storage::disk('local')->exists($proofPath)) {
            Storage::disk('local')->delete($proofPath);
        }

        return redirect()->back()->with('success', "Transaksi {$code} telah dihapus permanen.");
    }
}
