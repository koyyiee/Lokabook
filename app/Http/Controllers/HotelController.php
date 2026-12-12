<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Services\LokaStayService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class HotelController extends Controller
{
    public function __construct(
        protected LokaStayService $stayService
    ) {}

    /**
     * Autocomplete Geo / City endpoint (GET /api/hotels/geo).
     */
    public function geo(Request $request): JsonResponse
    {
        $query = (string) $request->input('query', '');
        $results = $this->stayService->getGeo($query);

        return response()->json($results);
    }

    /**
     * Search Hotels Index Page (GET /hotels).
     */
    public function index(Request $request): Response
    {
        $location = (string) $request->input('location', 'Semua Hotel Indonesia');
        $geoId = (string) $request->input('geoId', '300001000');

        $checkIn = (string) $request->input('checkIn', now()->format('Y-m-d'));
        $checkOut = (string) $request->input('checkOut', now()->addDay()->format('Y-m-d'));
        $guests = (int) $request->input('guests', 2);
        $rooms = (int) $request->input('rooms', 1);

        // Filters
        $starRating = $request->input('starRating');
        $minPrice = $request->input('minPrice');
        $maxPrice = $request->input('maxPrice');
        $mealType = (string) $request->input('mealType', '');
        $sort = (string) $request->input('sort', 'POPULARITY');
        $cursor = $request->input('cursor');

        $searchParams = [
            'location' => $location,
            'geoId' => $geoId,
            'checkInDate' => $checkIn,
            'checkOutDate' => $checkOut,
            'numAdults' => $guests,
            'numRooms' => $rooms,
            'starRating' => $starRating,
            'priceRange' => ($minPrice || $maxPrice) ? [
                'min' => (int) ($minPrice ?? 0),
                'max' => (int) ($maxPrice ?? 10000000),
            ] : null,
            'mealType' => $mealType,
            'sort' => $sort,
            'cursor' => $cursor,
        ];

        $ratesData = $this->stayService->searchProperties($searchParams);

        return Inertia::render('Hotels/Index', [
            'searchQuery' => [
                'geoId' => $geoId,
                'location' => $location,
                'checkIn' => $checkIn,
                'checkOut' => $checkOut,
                'guests' => $guests,
                'rooms' => $rooms,
                'starRating' => $starRating,
                'minPrice' => $minPrice,
                'maxPrice' => $maxPrice,
                'mealType' => $mealType,
                'sort' => $sort,
            ],
            'ratesData' => $ratesData,
        ]);
    }

    /**
     * Hotel Detail Page (GET /hotels/{propertyId}).
     */
    public function show(Request $request, string $propertyId): Response
    {
        $checkIn = (string) $request->input('checkIn', now()->format('Y-m-d'));
        $checkOut = (string) $request->input('checkOut', now()->addDay()->format('Y-m-d'));
        $guests = (int) $request->input('guests', 2);
        $rooms = (int) $request->input('rooms', 1);

        $data = $this->stayService->getPropertyDetails($propertyId, [
            'checkIn' => $checkIn,
            'checkOut' => $checkOut,
            'guests' => $guests,
            'rooms' => $rooms,
        ]);

        return Inertia::render('Hotels/Show', [
            'propertyId' => $propertyId,
            'hotel' => $data['hotel'],
            'rooms' => $data['rooms'],
            'propertyRates' => $data['propertyRates'],
            'searchParams' => [
                'checkIn' => $checkIn,
                'checkOut' => $checkOut,
                'guests' => $guests,
                'rooms' => $rooms,
            ],
        ]);
    }
}
