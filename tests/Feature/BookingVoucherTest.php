<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Models\Booking;
use App\Models\BookingGuest;
use App\Models\BookingHotel;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class BookingVoucherTest extends TestCase
{
    use RefreshDatabase;

    public function test_can_view_my_bookings(): void
    {
        $response = $this->get('/bookings');
        $response->assertStatus(200);
    }

    public function test_can_generate_pdf_voucher(): void
    {
        $booking = Booking::create([
            'partner_booking_id' => 'LKB-TEST-PDF',
            'booking_type' => 'HOTEL',
            'itinerary_id' => 'ITN-TEST-12345',
            'booking_status' => 'ISSUED',
            'payment_status' => 'PAID',
            'total_sell_amount' => 1250000,
            'total_net_amount' => 1200000,
            'currency' => 'IDR',
        ]);

        BookingHotel::create([
            'booking_id' => $booking->id,
            'property_id' => 'HTL-300001001-01',
            'property_name' => 'The Grand Heritage Resort & Spa Bali',
            'room_id' => 'RM-DLX-01',
            'room_name' => 'Deluxe King Room with Balcony',
            'rate_key' => 'RK-SAMPLE-KEY',
            'check_in_date' => now()->format('Y-m-d'),
            'check_out_date' => now()->addDay()->format('Y-m-d'),
            'num_rooms' => 1,
            'num_adults' => 2,
            'meal_type' => 'BF',
            'is_refundable' => true,
        ]);

        BookingGuest::create([
            'booking_id' => $booking->id,
            'title' => 'MR',
            'first_name' => 'Aditya',
            'last_name' => 'Pratama',
            'id_type' => 'KTP',
            'id_number' => '3171012304920001',
        ]);

        $response = $this->get("/bookings/{$booking->id}/pdf");

        $response->assertStatus(200);
        $this->assertEquals('application/pdf', $response->headers->get('content-type'));
    }

    public function test_can_cancel_refundable_booking(): void
    {
        $booking = Booking::create([
            'partner_booking_id' => 'LKB-TEST-CANCEL',
            'booking_type' => 'HOTEL',
            'itinerary_id' => 'ITN-TEST-CANCEL',
            'booking_status' => 'ISSUED',
            'payment_status' => 'PAID',
            'total_sell_amount' => 850000,
            'total_net_amount' => 800000,
            'currency' => 'IDR',
        ]);

        BookingHotel::create([
            'booking_id' => $booking->id,
            'property_id' => 'HTL-300001001-01',
            'property_name' => 'The Grand Heritage Resort',
            'room_id' => 'RM-DLX-01',
            'room_name' => 'Deluxe Room',
            'rate_key' => 'RK-SAMPLE-KEY',
            'check_in_date' => now()->format('Y-m-d'),
            'check_out_date' => now()->addDay()->format('Y-m-d'),
            'num_rooms' => 1,
            'num_adults' => 1,
            'is_refundable' => true,
        ]);

        $response = $this->post("/bookings/{$booking->id}/cancel");

        $response->assertStatus(302);
        $booking->refresh();
        $this->assertEquals('CANCELLED', $booking->booking_status);
        $this->assertEquals('REFUNDED', $booking->payment_status);
    }
}
