<?php

declare(strict_types=1);

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class HotelDiscoveryTest extends TestCase
{
    use RefreshDatabase;

    public function test_can_search_geo_locations(): void
    {
        $response = $this->getJson('/api/hotels/geo?query=Bali');

        $response->assertStatus(200);
        $this->assertIsArray($response->json());
    }

    public function test_can_view_hotel_search_page(): void
    {
        $response = $this->get('/hotels?location=Bali&checkIn=2026-11-20&checkOut=2026-11-21');

        $response->assertStatus(200);
    }

    public function test_can_view_hotel_detail_page(): void
    {
        $response = $this->get('/hotels/HTL-300001001-01');

        $response->assertStatus(200);
    }
}
