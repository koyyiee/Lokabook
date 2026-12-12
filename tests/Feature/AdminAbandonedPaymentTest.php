<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Models\Booking;
use App\Models\TransportRoute;
use App\Models\TransportSchedule;
use App\Models\TransportSeat;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class AdminAbandonedPaymentTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;
    private User $customer;
    private TransportSeat $seat;

    protected function setUp(): void
    {
        parent::setUp();

        Http::fake([
            '*' => Http::response(['status_code' => '200', 'transaction_status' => 'cancel'], 200),
        ]);

        $this->admin = User::factory()->create([
            'role' => 'ADMIN',
            'is_suspended' => false,
        ]);

        $this->customer = User::factory()->create([
            'role' => 'USER',
            'is_suspended' => false,
        ]);

        $route = TransportRoute::create([
            'type' => 'FLIGHT',
            'origin_code' => 'CGK',
            'origin_name' => 'Soekarno-Hatta',
            'origin_city' => 'Jakarta',
            'destination_code' => 'DPS',
            'destination_name' => 'Ngurah Rai',
            'destination_city' => 'Bali',
        ]);

        $schedule = TransportSchedule::create([
            'route_id' => $route->id,
            'transport_type' => 'FLIGHT',
            'operator_name' => 'Garuda Indonesia',
            'transport_code' => 'GA-404',
            'departure_time' => Carbon::now()->addDays(2),
            'arrival_time' => Carbon::now()->addDays(2)->addHours(2),
            'class' => 'EKONOMI',
            'price' => 1250000,
            'total_seats' => 10,
            'available_seats' => 9,
        ]);

        $this->seat = TransportSeat::create([
            'schedule_id' => $schedule->id,
            'carriage_number' => 'Kabin A',
            'seat_number' => '1A',
            'is_booked' => false,
        ]);
    }

    public function test_admin_dashboard_counts_active_unpaid_bookings(): void
    {
        Booking::create([
            'user_id' => $this->customer->id,
            'partner_booking_id' => 'LKB-UNPAID-COUNT-1',
            'booking_type' => 'HOTEL',
            'booking_status' => 'PENDING',
            'payment_status' => 'UNPAID',
            'total_sell_amount' => 750000,
            'total_net_amount' => 712500,
            'currency' => 'IDR',
        ]);

        Booking::create([
            'user_id' => $this->customer->id,
            'partner_booking_id' => 'LKB-CANCELLED-1',
            'booking_type' => 'HOTEL',
            'booking_status' => 'CANCELLED',
            'payment_status' => 'UNPAID',
            'total_sell_amount' => 750000,
            'total_net_amount' => 712500,
            'currency' => 'IDR',
        ]);

        $response = $this->actingAs($this->admin)
            ->get('/admin/dashboard');

        $response->assertStatus(200);
        $this->assertStringContainsString('&quot;totalUnpaid&quot;:1', $response->getContent());
    }

    public function test_admin_can_stop_single_abandoned_payment_and_release_seat(): void
    {
        $booking = Booking::create([
            'user_id' => $this->customer->id,
            'partner_booking_id' => 'LKB-ABANDONED-1',
            'booking_type' => 'FLIGHT',
            'booking_status' => 'PENDING',
            'payment_status' => 'UNPAID',
            'total_sell_amount' => 1250000,
            'total_net_amount' => 1187500,
            'currency' => 'IDR',
            'special_request' => 'Kursi dekat jendela',
        ]);

        $this->seat->update([
            'booking_id' => $booking->id,
            'is_booked' => true,
        ]);

        $response = $this->actingAs($this->admin)
            ->post("/admin/bookings/{$booking->id}/stop-payment");

        $response->assertRedirect();
        $response->assertSessionHas('success');

        $freshBooking = $booking->fresh();
        $this->assertSame('CANCELLED', $freshBooking->booking_status);
        $this->assertSame('CANCELLED', $freshBooking->payment_status);
        $this->assertStringContainsString('[Dihentikan Admin: pembayaran terlantar]', (string) $freshBooking->special_request);

        $freshSeat = $this->seat->fresh();
        $this->assertFalse((bool) $freshSeat->is_booked);
        $this->assertNull($freshSeat->booking_id);
    }

    public function test_admin_cannot_stop_already_paid_booking_as_abandoned(): void
    {
        $paidBooking = Booking::create([
            'user_id' => $this->customer->id,
            'partner_booking_id' => 'LKB-PAID-1',
            'booking_type' => 'HOTEL',
            'booking_status' => 'ISSUED',
            'payment_status' => 'PAID',
            'itinerary_id' => 'ITN-PAID01',
            'total_sell_amount' => 950000,
            'total_net_amount' => 902500,
            'currency' => 'IDR',
        ]);

        $response = $this->actingAs($this->admin)
            ->post("/admin/bookings/{$paidBooking->id}/stop-payment");

        $response->assertRedirect();
        $response->assertSessionHas('error');

        $fresh = $paidBooking->fresh();
        $this->assertSame('ISSUED', $fresh->booking_status);
        $this->assertSame('PAID', $fresh->payment_status);
    }

    public function test_admin_can_bulk_stop_abandoned_payments_with_age_filter(): void
    {
        $staleBooking = Booking::create([
            'user_id' => $this->customer->id,
            'partner_booking_id' => 'LKB-STALE-1',
            'booking_type' => 'TRAIN',
            'booking_status' => 'PENDING',
            'payment_status' => 'UNPAID',
            'total_sell_amount' => 350000,
            'total_net_amount' => 332500,
            'currency' => 'IDR',
        ]);
        Booking::where('id', $staleBooking->id)->update(['created_at' => Carbon::now()->subMinutes(25)]);

        $freshBooking = Booking::create([
            'user_id' => $this->customer->id,
            'partner_booking_id' => 'LKB-FRESH-1',
            'booking_type' => 'TRAIN',
            'booking_status' => 'PENDING',
            'payment_status' => 'UNPAID',
            'total_sell_amount' => 350000,
            'total_net_amount' => 332500,
            'currency' => 'IDR',
        ]);

        // Bulk stop older than 15 minutes
        $res15 = $this->actingAs($this->admin)
            ->post('/admin/bookings/stop-abandoned', ['min_age_minutes' => 15]);
        $res15->assertRedirect();
        $res15->assertSessionHas('success');

        $this->assertSame('CANCELLED', $staleBooking->fresh()->booking_status);
        $this->assertSame('CANCELLED', $staleBooking->fresh()->payment_status);
        $this->assertSame('PENDING', $freshBooking->fresh()->booking_status);
        $this->assertSame('UNPAID', $freshBooking->fresh()->payment_status);

        // Bulk stop all remaining active UNPAID bookings (min_age_minutes = 0)
        $resAll = $this->actingAs($this->admin)
            ->post('/admin/bookings/stop-abandoned', ['min_age_minutes' => 0]);
        $resAll->assertRedirect();
        $resAll->assertSessionHas('success');

        $this->assertSame('CANCELLED', $freshBooking->fresh()->booking_status);
        $this->assertSame('CANCELLED', $freshBooking->fresh()->payment_status);
    }

    public function test_non_admin_cannot_stop_abandoned_payments(): void
    {
        $booking = Booking::create([
            'user_id' => $this->customer->id,
            'partner_booking_id' => 'LKB-GUARD-1',
            'booking_type' => 'HOTEL',
            'booking_status' => 'PENDING',
            'payment_status' => 'UNPAID',
            'total_sell_amount' => 600000,
            'total_net_amount' => 570000,
            'currency' => 'IDR',
        ]);

        $this->post("/admin/bookings/{$booking->id}/stop-payment")->assertRedirect(route('admin.login'));
        $this->actingAs($this->customer)->post("/admin/bookings/{$booking->id}/stop-payment")->assertRedirect(route('partners.index'));
        $this->actingAs($this->customer)->post('/admin/bookings/stop-abandoned')->assertRedirect(route('partners.index'));

        $this->assertSame('UNPAID', $booking->fresh()->payment_status);
    }
}
