<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\Property;
use App\Models\Room;
use App\Models\RoomInventory;
use Carbon\Carbon;
use Illuminate\Support\Collection;

class LokaStayService
{
    /**
     * Search properties and return formatted ratesData matching frontend contract.
     */
    public function searchProperties(array $params): array
    {
        $location = (string) ($params['location'] ?? '');
        $checkIn = Carbon::parse($params['checkInDate'] ?? now()->toDateString());
        $checkOut = Carbon::parse($params['checkOutDate'] ?? now()->addDay()->toDateString());
        $nights = max(1, $checkIn->diffInDays($checkOut));

        $minPrice = isset($params['priceRange']['min']) ? (int) $params['priceRange']['min'] : null;
        $maxPrice = isset($params['priceRange']['max']) ? (int) $params['priceRange']['max'] : null;
        $starRating = $params['starRating'] ?? null;
        $mealType = (string) ($params['mealType'] ?? '');
        $sort = (string) ($params['sort'] ?? 'POPULARITY');

        $query = Property::query()->where('is_active', true)->with(['rooms.inventories']);

        // Filter location/city
        $city = !empty($location) ? $this->extractCity($location) : '';
        if (!empty($city)) {
            $query->where(function ($q) use ($city, $location) {
                $q->where('city', 'LIKE', "%{$city}%")
                  ->orWhere('name', 'LIKE', "%{$location}%")
                  ->orWhere('name', 'LIKE', "%{$city}%")
                  ->orWhere('address', 'LIKE', "%{$city}%")
                  ->orWhere('address', 'LIKE', "%{$location}%");
            });
        }

        // Filter star rating
        if (!empty($starRating)) {
            $stars = is_array($starRating) ? array_map('intval', $starRating) : [intval($starRating)];
            $query->whereIn('star_rating', $stars);
        }

        $properties = $query->get();

        // If specific search returns 0 properties, fallback to all active properties so user never gets blank page
        if ($properties->isEmpty()) {
            $properties = Property::query()->where('is_active', true)->with(['rooms.inventories'])->get();
        }

        // Calculate lowest price per night for each property based on inventories
        $hotelItems = [];
        $checkInDateStr = $checkIn->toDateString();

        foreach ($properties as $property) {
            $lowestPrice = null;
            $hasRefundable = false;
            $hasBreakfast = false;

            foreach ($property->rooms as $room) {
                // Find inventory for check-in date or latest
                $inventory = $room->inventories
                    ->first(fn($i) => str_starts_with((string) $i->date, $checkInDateStr))
                    ?? $room->inventories->first();

                if ($inventory) {
                    $price = (int) $inventory->base_price;
                    if ($lowestPrice === null || $price < $lowestPrice) {
                        $lowestPrice = $price;
                    }
                    if ($inventory->is_refundable) {
                        $hasRefundable = true;
                    }
                    if ($inventory->is_breakfast_available) {
                        $hasBreakfast = true;
                    }
                }
            }

            // Fallback default price if no inventory date matches
            $lowestPrice = $lowestPrice ?? 500000;

            // Apply price filters
            if ($minPrice !== null && $lowestPrice < $minPrice) {
                continue;
            }
            if ($maxPrice !== null && $lowestPrice > $maxPrice) {
                continue;
            }

            // Apply mealType filter
            if ($mealType === 'BF' && !$hasBreakfast) {
                continue;
            }

            $images = $property->images ?? [];
            $heroImage = !empty($images[0]) ? $images[0] : 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80';

            $hotelItems[] = [
                'propertyId' => (string) $property->id,
                'name' => $property->name,
                'starRating' => (int) $property->star_rating,
                'address' => $property->address,
                'city' => $property->city,
                'reviewScore' => (float) $property->review_score,
                'reviewCount' => (int) $property->total_reviews,
                'heroImage' => $heroImage,
                'images' => $images,
                'facilities' => array_slice($property->facilities ?? ['WiFi Gratis', 'AC', 'Restoran'], 0, 5),
                'lowestPrice' => $lowestPrice,
                'currency' => 'IDR',
                'mealType' => $hasBreakfast ? 'BF' : 'RO',
                'isRefundable' => $hasRefundable,
            ];
        }

        // Sorting
        $collection = collect($hotelItems);
        if ($sort === 'PRICE' || $sort === 'PRICE_ASC') {
            $collection = $collection->sortBy('lowestPrice');
        } elseif ($sort === 'PRICE_DESC') {
            $collection = $collection->sortByDesc('lowestPrice');
        } elseif ($sort === 'REVIEW') {
            $collection = $collection->sortByDesc('reviewScore');
        } else {
            // POPULARITY
            $collection = $collection->sortByDesc('reviewCount');
        }

        $sortedHotels = $collection->values()->all();

        return [
            'totalHotels' => count($sortedHotels),
            'nextCursor' => null,
            'hotels' => $sortedHotels,
        ];
    }

    /**
     * Get property and room details with rate keys for checkout.
     */
    public function getPropertyDetails(int|string $propertyId, array $searchParams): array
    {
        $property = Property::with(['rooms.inventories'])->find($propertyId);

        if (!$property) {
            // Fallback to first property if id not found
            $property = Property::with(['rooms.inventories'])->first();
        }

        if (!$property) {
            return [
                'hotel' => null,
                'rooms' => [],
                'propertyRates' => [],
            ];
        }

        $checkIn = Carbon::parse($searchParams['checkIn'] ?? now()->toDateString());
        $checkOut = Carbon::parse($searchParams['checkOut'] ?? now()->addDay()->toDateString());
        $nights = max(1, $checkIn->diffInDays($checkOut));
        $checkInDateStr = $checkIn->toDateString();

        $hotelDetail = [
            'propertyId' => (string) $property->id,
            'name' => $property->name,
            'starRating' => (int) $property->star_rating,
            'address' => $property->address,
            'city' => $property->city,
            'reviewScore' => (float) $property->review_score,
            'reviewCount' => (int) $property->total_reviews,
            'description' => $property->description ?? 'Akomodasi eksklusif dalam jaringan Loka Partners dengan fasilitas modern dan pelayanan prima.',
            'images' => $property->images ?? [],
            'facilities' => $property->facilities ?? ['Kolam Renang', 'WiFi Gratis', 'Restoran', 'AC', 'Resepsionis 24 Jam'],
            'checkInInstruction' => "Check-in dibuka mulai pukul {$property->check_in_time} WIB. Tunjukkan identitas resmi (KTP/Paspor) saat kedatangan.",
            'cancellationPolicy' => $property->important_notice ?? 'Gratis pembatalan hingga 24 jam sebelum tanggal check-in.',
        ];

        $roomsData = [];
        $propertyRates = [];

        foreach ($property->rooms as $room) {
            $inv = $room->inventories->first(fn($i) => str_starts_with((string) $i->date, $checkInDateStr)) ?? $room->inventories->first();
            $basePrice = $inv ? (int) $inv->base_price : 550000;
            $breakfastPrice = $inv ? (int) $inv->breakfast_price : 75000;
            $isRefundable = $inv ? (bool) $inv->is_refundable : true;

            $rates = [];

            // Room Only Rate
            $roRateKey = base64_encode(json_encode([
                'provider' => 'LOKA',
                'propertyId' => (string) $property->id,
                'propertyName' => $property->name,
                'roomId' => (string) $room->id,
                'roomName' => $room->name,
                'mealType' => 'RO',
                'pricePerNight' => $basePrice,
                'totalPrice' => $basePrice * $nights,
                'nights' => $nights,
                'isRefundable' => $isRefundable,
                'timestamp' => time(),
            ]));

            $rates[] = [
                'rateKey' => $roRateKey,
                'name' => 'Room Only (Tanpa Sarapan)',
                'mealType' => 'RO',
                'isRefundable' => $isRefundable,
                'pricePerNight' => $basePrice,
                'totalPrice' => $basePrice * $nights,
                'currency' => 'IDR',
                'status' => 'Rates Available',
                'cancellationPolicy' => 'Pembatalan gratis hingga 24 jam sebelum check-in.',
            ];

            // Bed & Breakfast Rate (if available)
            if ($inv && $inv->is_breakfast_available) {
                $bfPricePerNight = $basePrice + $breakfastPrice;
                $bfRateKey = base64_encode(json_encode([
                    'provider' => 'LOKA',
                    'propertyId' => (string) $property->id,
                    'propertyName' => $property->name,
                    'roomId' => (string) $room->id,
                    'roomName' => $room->name,
                    'mealType' => 'BF',
                    'pricePerNight' => $bfPricePerNight,
                    'totalPrice' => $bfPricePerNight * $nights,
                    'nights' => $nights,
                    'isRefundable' => $isRefundable,
                    'timestamp' => time(),
                ]));

                $rates[] = [
                    'rateKey' => $bfRateKey,
                    'name' => 'Termasuk Sarapan Istimewa',
                    'mealType' => 'BF',
                    'isRefundable' => $isRefundable,
                    'pricePerNight' => $bfPricePerNight,
                    'totalPrice' => $bfPricePerNight * $nights,
                    'currency' => 'IDR',
                    'status' => 'Rates Available',
                    'cancellationPolicy' => 'Sarapan buffet prasmanan untuk 2 orang. Pembatalan gratis hingga 24 jam sebelum check-in.',
                ];
            }

            $roomImages = $room->images ?? [];
            if (empty($roomImages) && !empty($property->images)) {
                $roomImages = array_slice($property->images, 0, 2);
            }

            $roomsData[] = [
                'roomId' => (string) $room->id,
                'name' => $room->name,
                'roomSize' => "{$room->size_sqm} m²",
                'bedArrangement' => $room->bed_type,
                'facilities' => $room->facilities ?? ['AC', 'Smart TV', 'Shower Air Panas', 'WiFi'],
                'images' => $roomImages,
                'maxOccupancy' => (int) $room->max_guests,
                'rates' => $rates,
            ];

            $propertyRates = array_merge($propertyRates, $rates);
        }

        return [
            'hotel' => $hotelDetail,
            'rooms' => $roomsData,
            'propertyRates' => $propertyRates,
        ];
    }

    /**
     * Check rate key validity and lock price before payment.
     */
    public function checkRate(string $rateKey): array
    {
        $decoded = json_decode(base64_decode($rateKey), true);

        if (!$decoded || empty($decoded['roomId'])) {
            return [
                'valid' => false,
                'status' => 'Rates Sold Out',
                'message' => 'Tarif tidak valid atau telah kedaluwarsa.',
            ];
        }

        $room = Room::find($decoded['roomId']);
        if (!$room) {
            return [
                'valid' => false,
                'status' => 'Rates Sold Out',
                'message' => 'Kamar tidak ditemukan.',
            ];
        }

        return [
            'valid' => true,
            'status' => 'Rates Available',
            'data' => $decoded,
        ];
    }

    /**
     * Autocomplete Geo / City.
     */
    public function getGeo(string $query): array
    {
        $q = trim($query);
        $cities = Property::query()
            ->select('city')
            ->distinct()
            ->when(!empty($q), function ($b) use ($q) {
                $b->where('city', 'LIKE', "%{$q}%");
            })
            ->pluck('city')
            ->toArray();

        if (empty($cities)) {
            $cities = ['Jakarta', 'Bali', 'Bandung', 'Yogyakarta', 'Surabaya', 'Lombok', 'Malang', 'Labuan Bajo', 'Medan', 'Semarang', 'Solo', 'Bogor'];
        }

        $results = [];
        foreach ($cities as $city) {
            $results[] = [
                'geoId' => (string) crc32($city),
                'name' => "{$city}, Indonesia",
                'type' => 'CITY',
            ];
        }

        return $results;
    }

    protected function extractCity(string $location): string
    {
        $loc = strtolower(trim($location));
        if (in_array($loc, ['indonesia', 'semua', 'all', 'any', 'semua kota', 'semua hotel', 'semua hotel indonesia', 'semua akomodasi', ''])) {
            return '';
        }

        if (str_contains($loc, 'jakarta') || str_contains($loc, 'menteng') || str_contains($loc, 'senayan') || str_contains($loc, 'sudirman') || str_contains($loc, 'kemang')) return 'Jakarta';
        if (str_contains($loc, 'bali') || str_contains($loc, 'denpasar') || str_contains($loc, 'seminyak') || str_contains($loc, 'kuta') || str_contains($loc, 'ubud') || str_contains($loc, 'canggu') || str_contains($loc, 'nusa dua')) return 'Bali';
        if (str_contains($loc, 'bandung') || str_contains($loc, 'dago') || str_contains($loc, 'lembang') || str_contains($loc, 'braga')) return 'Bandung';
        if (str_contains($loc, 'yogya') || str_contains($loc, 'jogja') || str_contains($loc, 'malioboro') || str_contains($loc, 'prawirotaman') || str_contains($loc, 'borobudur')) return 'Yogyakarta';
        if (str_contains($loc, 'surabaya') || str_contains($loc, 'gubeng') || str_contains($loc, 'tunjungan')) return 'Surabaya';
        if (str_contains($loc, 'labuan') || str_contains($loc, 'bajo') || str_contains($loc, 'komodo')) return 'Labuan Bajo';
        if (str_contains($loc, 'lombok') || str_contains($loc, 'gili') || str_contains($loc, 'mandalika') || str_contains($loc, 'senggigi')) return 'Lombok';
        if (str_contains($loc, 'malang') || str_contains($loc, 'bromo') || str_contains($loc, 'batu') || str_contains($loc, 'ijen')) return 'Malang';
        if (str_contains($loc, 'medan') || str_contains($loc, 'toba') || str_contains($loc, 'samosir')) return 'Medan';
        if (str_contains($loc, 'semarang')) return 'Semarang';
        if (str_contains($loc, 'solo') || str_contains($loc, 'surakarta')) return 'Solo';
        if (str_contains($loc, 'bogor') || str_contains($loc, 'puncak') || str_contains($loc, 'cisarua')) return 'Bogor';

        return trim(explode(',', $location)[0]);
    }
}
