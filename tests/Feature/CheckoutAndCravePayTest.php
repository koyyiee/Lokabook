<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Models\Booking;
use App\Models\TransportRoute;
use App\Models\TransportSchedule;
use App\Models\TransportSeat;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CheckoutAndCravePayTest extends TestCase
{
    use RefreshDatabase;

    public function test_can_process_checkout_securely(): void
    {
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
            'departure_time' => Carbon::today()->setHour(8)->setMinute(0),
            'arrival_time' => Carbon::today()->setHour(10)->setMinute(0),
            'class' => 'EKONOMI',
            'price' => 1200000,
            'total_seats' => 60,
            'available_seats' => 60,
        ]);

        TransportSeat::create([
            'schedule_id' => $schedule->id,
            'carriage_number' => 'Kabin A',
            'seat_number' => '3B',
            'is_booked' => false,
        ]);

        $payload = [
            'booking_type' => 'FLIGHT',
            'schedule_id' => $schedule->id,
            'seat_number' => '3B',
            'carriage_number' => 'Kabin A',
            'guests' => [
                [
                    'title' => 'MR',
                    'first_name' => 'Budi',
                    'last_name' => 'Santoso',
                    'id_type' => 'KTP',
                    'id_number' => '3271012304900001',
                    'email' => 'budi@example.com',
                    'phone' => '08123456789',
                ],
            ],
        ];

        $response = $this->postJson('/api/checkout', $payload);

        $response->assertStatus(200)
            ->assertJsonStructure([
                'success',
                'order_id',
                'token',
                'redirect_url',
            ]);

        $this->assertDatabaseHas('bookings', [
            'partner_booking_id' => $response->json('order_id'),
            'booking_status' => 'PENDING',
            'payment_status' => 'UNPAID',
            'total_sell_amount' => $schedule->price,
        ]);
    }

    public function test_webhook_verifies_and_marks_paid(): void
    {
        $booking = Booking::create([
            'partner_booking_id' => 'LKB-TEST-' . bin2hex(random_bytes(4)),
            'booking_type' => 'FLIGHT',
            'booking_status' => 'PENDING',
            'payment_status' => 'UNPAID',
            'total_sell_amount' => 500000,
            'total_net_amount' => 450000,
            'currency' => 'IDR',
        ]);

        $t = (string) time();
        $payload = [
            'id' => 'evt_' . bin2hex(random_bytes(6)),
            'type' => 'invoice.paid',
            'data' => [
                'order_id' => $booking->partner_booking_id,
                'amount' => 500000,
                'status' => 'PAID',
            ],
        ];
        $rawBody = json_encode($payload);

        $response = $this->call(
            'POST',
            '/api/webhooks/crave-pay',
            [],
            [],
            [],
            [
                'CONTENT_TYPE' => 'application/json',
                'HTTP_X-CRAVEPAY-SIGNATURE' => "t={$t},v1=mock_signature",
            ],
            $rawBody
        );

        $response->assertStatus(200);

        $booking->refresh();
        $this->assertEquals('PAID', $booking->payment_status);
        $this->assertEquals('ISSUED', $booking->booking_status);
    }
}
