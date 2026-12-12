<?php

declare(strict_types=1);

namespace App\Jobs;

use App\Models\Booking;
use App\Models\TransportSeat;
use App\Services\TravelokaHotelService;
use Exception;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Log;

class IssueTravelokaBookingJob implements ShouldQueue
{
    use Queueable;

    public function __construct(
        public Booking $booking
    ) {}

    public function handle(TravelokaHotelService $hotelService): void
    {
        Log::info("Starting IssueTravelokaBookingJob for Booking #{$this->booking->partner_booking_id}");

        try {
            if ($this->booking->booking_type === 'HOTEL') {
                $hotel = $this->booking->hotel;

                $bookingPayload = [
                    'partnerBookingId' => $this->booking->partner_booking_id,
                    'propertyId' => $hotel->property_id,
                    'roomId' => $hotel->room_id,
                    'rateKey' => $hotel->rate_key,
                    'checkInDate' => $hotel->check_in_date->format('Y-m-d'),
                    'checkOutDate' => $hotel->check_out_date->format('Y-m-d'),
                    'numRooms' => $hotel->num_rooms,
                    'numAdults' => $hotel->num_adults,
                    'guests' => $this->booking->guests->map(function ($g) {
                        return [
                            'title' => $g->title,
                            'firstName' => $g->first_name,
                            'lastName' => $g->last_name,
                            'idType' => $g->id_type,
                            'idNumber' => $g->id_number,
                            'email' => $g->email,
                            'phone' => $g->phone,
                        ];
                    })->toArray(),
                    'specialRequest' => $this->booking->special_request,
                ];

                $travelokaRes = $hotelService->createBooking($bookingPayload);

                $this->booking->update([
                    'external_booking_id' => $travelokaRes['bookingId'] ?? ('TVLK-' . time()),
                    'itinerary_id' => $travelokaRes['itineraryId'] ?? ('ITN-' . strtoupper(bin2hex(random_bytes(5)))),
                    'booking_status' => 'ISSUED',
                    'payment_status' => 'PAID',
                    'checkin_qr_code' => $this->booking->checkInCode(),
                ]);
            } else {
                // FLIGHT or TRAIN issuance
                $itineraryId = 'ITN-' . strtoupper($this->booking->booking_type) . '-' . strtoupper(bin2hex(random_bytes(4)));

                // Update seat status if selected
                foreach ($this->booking->guests as $guest) {
                    if ($guest->seat_number) {
                        TransportSeat::where('booking_id', $this->booking->id)
                            ->orWhere(function ($q) use ($guest) {
                                $q->where('seat_number', $guest->seat_number)->whereNull('booking_id');
                            })
                            ->update([
                                'is_booked' => true,
                                'booking_id' => $this->booking->id,
                            ]);
                    }
                }

                $this->booking->update([
                    'external_booking_id' => 'TRP-' . strtoupper(bin2hex(random_bytes(4))),
                    'itinerary_id' => $itineraryId,
                    'booking_status' => 'ISSUED',
                    'payment_status' => 'PAID',
                    'checkin_qr_code' => $this->booking->checkInCode(),
                ]);
            }

            // Award loyalty points to user
            if ($this->booking->user) {
                $pointsEarned = max(10, (int) round($this->booking->total_sell_amount / 50000));
                $this->booking->user->increment('loyalty_points', $pointsEarned);
            }

            Log::info("Booking #{$this->booking->partner_booking_id} successfully ISSUED with Itinerary: {$this->booking->itinerary_id}");
        } catch (Exception $e) {
            Log::error("Failed to issue booking #{$this->booking->partner_booking_id}: " . $e->getMessage());
            $this->booking->update(['booking_status' => 'BOOKED']); // Paid but pending manual review
            throw $e;
        }
    }
}
