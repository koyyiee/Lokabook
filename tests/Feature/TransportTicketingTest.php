<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Models\TransportRoute;
use App\Models\TransportSchedule;
use App\Models\TransportSeat;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TransportTicketingTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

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
            'seat_number' => '1A',
            'is_booked' => false,
        ]);
    }

    public function test_can_search_flights(): void
    {
        $response = $this->get('/transports?type=FLIGHT');

        $response->assertStatus(200);
    }

    public function test_can_search_trains(): void
    {
        $response = $this->get('/transports?type=TRAIN');

        $response->assertStatus(200);
    }

    public function test_can_fetch_interactive_seat_map(): void
    {
        $schedule = TransportSchedule::first();
        $this->assertNotNull($schedule);

        $response = $this->getJson("/api/transports/{$schedule->id}/seats");
        $response->assertStatus(200)
            ->assertJsonStructure([
                'scheduleId',
                'transportCode',
                'operatorName',
                'class',
                'carriages',
            ]);
    }
}
