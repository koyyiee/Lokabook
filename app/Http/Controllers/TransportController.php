<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\TransportRoute;
use App\Models\TransportSchedule;
use App\Models\TransportSeat;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class TransportController extends Controller
{
    /**
     * Search Schedules Page (GET /transports).
     */
    public function index(Request $request): Response
    {
        $type = strtoupper((string) $request->input('type', 'FLIGHT'));
        if (!in_array($type, ['FLIGHT', 'TRAIN', 'WHOOSH', 'BUS', 'SHUTTLE', 'CAR'], true)) {
            $type = 'FLIGHT';
        }

        $origin = (string) $request->input('origin', '');
        $destination = (string) $request->input('destination', '');
        $date = (string) $request->input('date', Carbon::today()->format('Y-m-d'));
        $class = (string) $request->input('class', '');
        $sortBy = (string) $request->input('sort', 'PRICE'); // PRICE, DEPARTURE_TIME
        $timeFilter = strtoupper((string) $request->input('timeFilter', ''));

        // Filter by date
        $targetDate = Carbon::parse($date);

        // Ensure schedules exist for this date (auto-generates if empty so schedules are always available)
        $this->ensureSchedulesExist($type, $targetDate);

        $query = TransportSchedule::with('route')
            ->where('transport_type', $type)
            ->whereDate('departure_time', $targetDate);

        // Filter by origin & destination with smart keyword & code resolver
        $origLower = strtolower(trim($origin));
        $destLower = strtolower(trim($destination));
        $isAnyOrigin = empty($origin) || str_contains($origLower, 'semua') || in_array($origLower, ['all', 'any', ''], true);
        $isAnyDest = empty($destination) || str_contains($destLower, 'semua') || in_array($destLower, ['all', 'any', ''], true);

        if (!$isAnyOrigin || !$isAnyDest) {
            $query->whereHas('route', function ($q) use ($origin, $destination, $isAnyOrigin, $isAnyDest, $type) {
                if (!$isAnyOrigin) {
                    $this->applyLocationFilter($q, 'origin', $origin, $type);
                }
                if (!$isAnyDest) {
                    $this->applyLocationFilter($q, 'destination', $destination, $type);
                }
            });
        }

        // Filter by class
        $allowedClasses = [
            'EKONOMI',
            'BISNIS',
            'EKSEKUTIF',
            'PREMIUM EKONOMI',
            'FIRST CLASS',
            'SLEEPER',
            'PRIVATE MPV',
            'LEPAS KUNCI',
            'DENGAN SUPIR',
        ];
        if ($class && in_array(strtoupper($class), $allowedClasses, true)) {
            $query->where('class', strtoupper($class));
        }

        // Filter by departure time range or real-time hour
        if ($timeFilter === 'PAGI') {
            $query->whereTime('departure_time', '>=', '04:00:00')->whereTime('departure_time', '<', '11:00:00');
        } elseif ($timeFilter === 'SIANG') {
            $query->whereTime('departure_time', '>=', '11:00:00')->whereTime('departure_time', '<', '15:00:00');
        } elseif ($timeFilter === 'SORE') {
            $query->whereTime('departure_time', '>=', '15:00:00')->whereTime('departure_time', '<', '18:30:00');
        } elseif ($timeFilter === 'MALAM') {
            $query->whereTime('departure_time', '>=', '18:30:00');
        } elseif ($timeFilter === 'REALTIME' || $request->boolean('afterNow', false)) {
            if ($targetDate->isToday()) {
                $currentTime = Carbon::now()->format('H:i:00');
                $query->whereTime('departure_time', '>=', $currentTime);
            }
        }

        // Sorting
        if ($sortBy === 'DEPARTURE_TIME') {
            $query->orderBy('departure_time', 'asc');
        } else {
            $query->orderBy('price', 'asc');
        }

        $schedules = $query->get()->map(function (TransportSchedule $schedule) {
            $dep = Carbon::parse($schedule->departure_time);
            $arr = Carbon::parse($schedule->arrival_time);
            $durationMinutes = (int) $dep->diffInMinutes($arr);
            $hours = intdiv($durationMinutes, 60);
            $mins = $durationMinutes % 60;

            return [
                'id' => $schedule->id,
                'transportType' => $schedule->transport_type,
                'operatorName' => $schedule->operator_name,
                'transportCode' => $schedule->transport_code,
                'class' => $schedule->class,
                'departureTime' => $dep->format('H:i'),
                'departureDate' => $dep->format('d M Y'),
                'arrivalTime' => $arr->format('H:i'),
                'arrivalDate' => $arr->format('d M Y'),
                'duration' => "{$hours}j {$mins}m",
                'price' => $schedule->price,
                'availableSeats' => $schedule->available_seats,
                'totalSeats' => $schedule->total_seats,
                'route' => [
                    'originCode' => $schedule->route->origin_code,
                    'originCity' => $schedule->route->origin_city,
                    'originName' => $schedule->route->origin_name,
                    'destinationCode' => $schedule->route->destination_code,
                    'destinationCity' => $schedule->route->destination_city,
                    'destinationName' => $schedule->route->destination_name,
                ],
            ];
        });

        // Available origins and destinations for dropdown/filters
        $routes = TransportRoute::where('type', $type)->get();

        return Inertia::render('Transports/Index', [
            'type' => $type,
            'searchQuery' => [
                'type' => $type,
                'origin' => $origin,
                'destination' => $destination,
                'date' => $date,
                'class' => $class,
                'sort' => $sortBy,
                'timeFilter' => $timeFilter,
            ],
            'schedules' => $schedules,
            'routes' => $routes,
        ]);
    }

    /**
     * Get Interactive Seats for a Schedule (GET /api/transports/{schedule}/seats).
     */
    public function seats(TransportSchedule $schedule): JsonResponse
    {
        if ($schedule->seats()->count() === 0) {
            $this->seedSeatsForSchedule($schedule);
        }

        $seats = $schedule->seats()
            ->orderBy('carriage_number')
            ->orderBy('seat_number')
            ->get();

        // Group by carriage
        $grouped = $seats->groupBy('carriage_number')->map(function ($items, $carriage) {
            return [
                'carriage' => $carriage,
                'seats' => $items->map(function ($seat) {
                    return [
                        'id' => $seat->id,
                        'seatNumber' => $seat->seat_number,
                        'isBooked' => (bool) $seat->is_booked,
                    ];
                }),
            ];
        })->values();

        return response()->json([
            'scheduleId' => $schedule->id,
            'transportCode' => $schedule->transport_code,
            'operatorName' => $schedule->operator_name,
            'class' => $schedule->class,
            'carriages' => $grouped,
        ]);
    }

    /**
     * Smart location filter that handles "Jakarta (CGK/GMR)", "DPS", "Bali", etc.
     */
    protected function applyLocationFilter($query, string $fieldPrefix, string $input, string $type = ''): void
    {
        $input = trim($input);
        if ($input === '') {
            return;
        }

        $inputLower = strtolower($input);
        if (in_array($inputLower, ['semua', 'semua tujuan', 'semua asal', 'semua stasiun', 'semua kota', 'semua terminal', 'all', 'any'], true)) {
            return;
        }

        // 1. Check if input contains an explicit 2-4 letter code within the active transport type
        preg_match_all('/\b([A-Za-z]{2,4})\b/', $input, $matches);
        $candidateCodes = array_map('strtoupper', $matches[1] ?? []);

        foreach ($candidateCodes as $code) {
            $codeExistsQuery = TransportRoute::where("{$fieldPrefix}_code", $code);
            if ($type !== '') {
                $codeExistsQuery->where('type', $type);
            }
            if ($codeExistsQuery->exists()) {
                $query->where("{$fieldPrefix}_code", $code);
                return;
            }
        }

        // 2. Specific case: "Bali" without "Balikpapan"
        if (stripos($input, 'Bali') !== false && stripos($input, 'Balikpapan') === false) {
            $query->where(function ($sub) use ($fieldPrefix) {
                $sub->where("{$fieldPrefix}_city", 'LIKE', '%Bali%')
                    ->where("{$fieldPrefix}_city", 'NOT LIKE', '%Balikpapan%');
            });
            return;
        }

        // 3. Extract clean alphanumeric words (length >= 3)
        $cleanString = preg_replace('/[^\p{L}\p{N}\s]/u', ' ', $input);
        $words = array_values(array_filter(explode(' ', (string) $cleanString), fn($w) => mb_strlen(trim($w)) >= 3));

        $query->where(function ($sub) use ($fieldPrefix, $words, $input) {
            $hasConditions = false;
            foreach ($words as $word) {
                if ($hasConditions) {
                    $sub->orWhere("{$fieldPrefix}_city", 'LIKE', "%{$word}%")
                        ->orWhere("{$fieldPrefix}_name", 'LIKE', "%{$word}%")
                        ->orWhere("{$fieldPrefix}_code", 'LIKE', "%{$word}%");
                } else {
                    $sub->where("{$fieldPrefix}_city", 'LIKE', "%{$word}%")
                        ->orWhere("{$fieldPrefix}_name", 'LIKE', "%{$word}%")
                        ->orWhere("{$fieldPrefix}_code", 'LIKE', "%{$word}%");
                    $hasConditions = true;
                }
            }

            if (!$hasConditions) {
                $sub->where("{$fieldPrefix}_city", 'LIKE', "%{$input}%")
                    ->orWhere("{$fieldPrefix}_name", 'LIKE', "%{$input}%");
            }
        });
    }

    /**
     * Ensure realistic schedules exist for the queried date.
     */
    protected function ensureSchedulesExist(string $type, Carbon $date): void
    {
        // Always ensure newly introduced routes (such as PSE->SMT, BDG->SLO, BUS, SHUTTLE, CAR) are present in DB
        if (
            TransportRoute::where('type', $type)->doesntExist() ||
            ($type === 'TRAIN' && TransportRoute::where('type', 'TRAIN')->where('origin_code', 'PSE')->doesntExist())
        ) {
            $this->seedDefaultRoutes();
        }

        $routes = TransportRoute::where('type', $type)->get();
        $routesWithSchedulesCount = TransportSchedule::where('transport_type', $type)
            ->whereDate('departure_time', $date)
            ->distinct('route_id')
            ->count('route_id');

        if ($routesWithSchedulesCount >= $routes->count() && $routes->isNotEmpty()) {
            return;
        }

        \DB::transaction(function () use ($type, $date, $routes) {
            foreach ($routes as $route) {
                $hasForRoute = TransportSchedule::where('transport_type', $type)
                    ->where('route_id', $route->id)
                    ->whereDate('departure_time', $date)
                    ->exists();

                if ($hasForRoute) {
                    continue;
                }

                if ($type === 'FLIGHT') {
                    $this->createFlightSchedulesForDate($route, $date);
                } elseif ($type === 'WHOOSH') {
                    $this->createWhooshSchedulesForDate($route, $date);
                } elseif ($type === 'BUS') {
                    $this->createBusSchedulesForDate($route, $date);
                } elseif ($type === 'SHUTTLE') {
                    $this->createShuttleSchedulesForDate($route, $date);
                } elseif ($type === 'CAR') {
                    $this->createCarSchedulesForDate($route, $date);
                } else {
                    $this->createTrainSchedulesForDate($route, $date);
                }
            }
        });
    }

    protected function seedDefaultRoutes(): void
    {
        $routes = [
            // Kereta Cepat Whoosh Routes (KCIC Indonesia)
            ['type' => 'WHOOSH', 'origin_code' => 'HLM', 'origin_name' => 'Stasiun Halim (Jakarta)', 'origin_city' => 'Jakarta Timur', 'destination_code' => 'PDL', 'destination_name' => 'Stasiun Padalarang (Bandung Barat)', 'destination_city' => 'Bandung'],
            ['type' => 'WHOOSH', 'origin_code' => 'PDL', 'origin_name' => 'Stasiun Padalarang (Bandung Barat)', 'origin_city' => 'Bandung', 'destination_code' => 'HLM', 'destination_name' => 'Stasiun Halim (Jakarta)', 'destination_city' => 'Jakarta Timur'],
            ['type' => 'WHOOSH', 'origin_code' => 'HLM', 'origin_name' => 'Stasiun Halim (Jakarta)', 'origin_city' => 'Jakarta Timur', 'destination_code' => 'TGL', 'destination_name' => 'Stasiun Tegalluar Summarecon', 'destination_city' => 'Bandung'],
            ['type' => 'WHOOSH', 'origin_code' => 'TGL', 'origin_name' => 'Stasiun Tegalluar Summarecon', 'origin_city' => 'Bandung', 'destination_code' => 'HLM', 'destination_name' => 'Stasiun Halim (Jakarta)', 'destination_city' => 'Jakarta Timur'],
            ['type' => 'WHOOSH', 'origin_code' => 'HLM', 'origin_name' => 'Stasiun Halim (Jakarta)', 'origin_city' => 'Jakarta Timur', 'destination_code' => 'KWG', 'destination_name' => 'Stasiun Karawang', 'destination_city' => 'Karawang'],
            ['type' => 'WHOOSH', 'origin_code' => 'KWG', 'origin_name' => 'Stasiun Karawang', 'origin_city' => 'Karawang', 'destination_code' => 'PDL', 'destination_name' => 'Stasiun Padalarang (Bandung Barat)', 'destination_city' => 'Bandung'],

            // Flight Routes (Indonesian Domestic)
            ['type' => 'FLIGHT', 'origin_code' => 'CGK', 'origin_name' => 'Bandara Soekarno-Hatta', 'origin_city' => 'Jakarta', 'destination_code' => 'DPS', 'destination_name' => 'Bandara I Gusti Ngurah Rai', 'destination_city' => 'Denpasar (Bali)'],
            ['type' => 'FLIGHT', 'origin_code' => 'DPS', 'origin_name' => 'Bandara I Gusti Ngurah Rai', 'origin_city' => 'Denpasar (Bali)', 'destination_code' => 'CGK', 'destination_name' => 'Bandara Soekarno-Hatta', 'destination_city' => 'Jakarta'],
            ['type' => 'FLIGHT', 'origin_code' => 'CGK', 'origin_name' => 'Bandara Soekarno-Hatta', 'origin_city' => 'Jakarta', 'destination_code' => 'SUB', 'destination_name' => 'Bandara Juanda', 'destination_city' => 'Surabaya'],
            ['type' => 'FLIGHT', 'origin_code' => 'SUB', 'origin_name' => 'Bandara Juanda', 'origin_city' => 'Surabaya', 'destination_code' => 'CGK', 'destination_name' => 'Bandara Soekarno-Hatta', 'destination_city' => 'Jakarta'],
            ['type' => 'FLIGHT', 'origin_code' => 'CGK', 'origin_name' => 'Bandara Soekarno-Hatta', 'origin_city' => 'Jakarta', 'destination_code' => 'YIA', 'destination_name' => 'Yogyakarta International Airport', 'destination_city' => 'Yogyakarta'],
            ['type' => 'FLIGHT', 'origin_code' => 'YIA', 'origin_name' => 'Yogyakarta International Airport', 'origin_city' => 'Yogyakarta', 'destination_code' => 'CGK', 'destination_name' => 'Bandara Soekarno-Hatta', 'destination_city' => 'Jakarta'],
            ['type' => 'FLIGHT', 'origin_code' => 'CGK', 'origin_name' => 'Bandara Soekarno-Hatta', 'origin_city' => 'Jakarta', 'destination_code' => 'KNO', 'destination_name' => 'Bandara Kualanamu', 'destination_city' => 'Medan'],
            ['type' => 'FLIGHT', 'origin_code' => 'CGK', 'origin_name' => 'Bandara Soekarno-Hatta', 'origin_city' => 'Jakarta', 'destination_code' => 'UPG', 'destination_name' => 'Bandara Sultan Hasanuddin', 'destination_city' => 'Makassar'],
            ['type' => 'FLIGHT', 'origin_code' => 'CGK', 'origin_name' => 'Bandara Soekarno-Hatta', 'origin_city' => 'Jakarta', 'destination_code' => 'LBJ', 'destination_name' => 'Bandara Komodo', 'destination_city' => 'Labuan Bajo'],
            ['type' => 'FLIGHT', 'origin_code' => 'CGK', 'origin_name' => 'Bandara Soekarno-Hatta', 'origin_city' => 'Jakarta', 'destination_code' => 'LOP', 'destination_name' => 'Bandara Zainuddin Abdul Madjid', 'destination_city' => 'Lombok'],
            ['type' => 'FLIGHT', 'origin_code' => 'CGK', 'origin_name' => 'Bandara Soekarno-Hatta', 'origin_city' => 'Jakarta', 'destination_code' => 'SRG', 'destination_name' => 'Bandara Jenderal Ahmad Yani', 'destination_city' => 'Semarang'],
            ['type' => 'FLIGHT', 'origin_code' => 'CGK', 'origin_name' => 'Bandara Soekarno-Hatta', 'origin_city' => 'Jakarta', 'destination_code' => 'BPN', 'destination_name' => 'Bandara SAMS Sepinggan', 'destination_city' => 'Balikpapan'],
            ['type' => 'FLIGHT', 'origin_code' => 'CGK', 'origin_name' => 'Bandara Soekarno-Hatta', 'origin_city' => 'Jakarta', 'destination_code' => 'PDG', 'destination_name' => 'Bandara Minangkabau', 'destination_city' => 'Padang'],
            ['type' => 'FLIGHT', 'origin_code' => 'SUB', 'origin_name' => 'Bandara Juanda', 'origin_city' => 'Surabaya', 'destination_code' => 'DPS', 'destination_name' => 'Bandara I Gusti Ngurah Rai', 'destination_city' => 'Denpasar (Bali)'],

            // Train Routes (KAI Indonesia)
            ['type' => 'TRAIN', 'origin_code' => 'GMR', 'origin_name' => 'Stasiun Gambir', 'origin_city' => 'Jakarta', 'destination_code' => 'BDG', 'destination_name' => 'Stasiun Bandung', 'destination_city' => 'Bandung'],
            ['type' => 'TRAIN', 'origin_code' => 'BDG', 'origin_name' => 'Stasiun Bandung', 'origin_city' => 'Bandung', 'destination_code' => 'GMR', 'destination_name' => 'Stasiun Gambir', 'destination_city' => 'Jakarta'],
            ['type' => 'TRAIN', 'origin_code' => 'GMR', 'origin_name' => 'Stasiun Gambir', 'origin_city' => 'Jakarta', 'destination_code' => 'YK', 'destination_name' => 'Stasiun Yogyakarta (Tugu)', 'destination_city' => 'Yogyakarta'],
            ['type' => 'TRAIN', 'origin_code' => 'YK', 'origin_name' => 'Stasiun Yogyakarta (Tugu)', 'origin_city' => 'Yogyakarta', 'destination_code' => 'GMR', 'destination_name' => 'Stasiun Gambir', 'destination_city' => 'Jakarta'],
            ['type' => 'TRAIN', 'origin_code' => 'GMR', 'origin_name' => 'Stasiun Gambir', 'origin_city' => 'Jakarta', 'destination_code' => 'SBI', 'destination_name' => 'Stasiun Surabaya Pasarturi', 'destination_city' => 'Surabaya'],
            ['type' => 'TRAIN', 'origin_code' => 'SBI', 'origin_name' => 'Stasiun Surabaya Pasarturi', 'origin_city' => 'Surabaya', 'destination_code' => 'GMR', 'destination_name' => 'Stasiun Gambir', 'destination_city' => 'Jakarta'],
            ['type' => 'TRAIN', 'origin_code' => 'GMR', 'origin_name' => 'Stasiun Gambir', 'origin_city' => 'Jakarta', 'destination_code' => 'SMT', 'destination_name' => 'Stasiun Semarang Tawang', 'destination_city' => 'Semarang'],
            ['type' => 'TRAIN', 'origin_code' => 'SMT', 'origin_name' => 'Stasiun Semarang Tawang', 'origin_city' => 'Semarang', 'destination_code' => 'GMR', 'destination_name' => 'Stasiun Gambir', 'destination_city' => 'Jakarta'],
            ['type' => 'TRAIN', 'origin_code' => 'GMR', 'origin_name' => 'Stasiun Gambir', 'origin_city' => 'Jakarta', 'destination_code' => 'SLO', 'destination_name' => 'Stasiun Solo Balapan', 'destination_city' => 'Solo'],
            ['type' => 'TRAIN', 'origin_code' => 'SLO', 'origin_name' => 'Stasiun Solo Balapan', 'origin_city' => 'Solo', 'destination_code' => 'GMR', 'destination_name' => 'Stasiun Gambir', 'destination_city' => 'Jakarta'],
            ['type' => 'TRAIN', 'origin_code' => 'GMR', 'origin_name' => 'Stasiun Gambir', 'origin_city' => 'Jakarta', 'destination_code' => 'ML', 'destination_name' => 'Stasiun Malang', 'destination_city' => 'Malang'],
            ['type' => 'TRAIN', 'origin_code' => 'ML', 'origin_name' => 'Stasiun Malang', 'origin_city' => 'Malang', 'destination_code' => 'GMR', 'destination_name' => 'Stasiun Gambir', 'destination_city' => 'Jakarta'],
            ['type' => 'TRAIN', 'origin_code' => 'PSE', 'origin_name' => 'Stasiun Pasar Senen', 'origin_city' => 'Jakarta', 'destination_code' => 'SMT', 'destination_name' => 'Stasiun Semarang Tawang', 'destination_city' => 'Semarang'],
            ['type' => 'TRAIN', 'origin_code' => 'SMT', 'origin_name' => 'Stasiun Semarang Tawang', 'origin_city' => 'Semarang', 'destination_code' => 'PSE', 'destination_name' => 'Stasiun Pasar Senen', 'destination_city' => 'Jakarta'],
            ['type' => 'TRAIN', 'origin_code' => 'BDG', 'origin_name' => 'Stasiun Bandung', 'origin_city' => 'Bandung', 'destination_code' => 'SLO', 'destination_name' => 'Stasiun Solo Balapan', 'destination_city' => 'Solo'],
            ['type' => 'TRAIN', 'origin_code' => 'SLO', 'origin_name' => 'Stasiun Solo Balapan', 'origin_city' => 'Solo', 'destination_code' => 'BDG', 'destination_name' => 'Stasiun Bandung', 'destination_city' => 'Bandung'],

            // Bus & Travel Routes (AKAP / Pool Indonesia)
            ['type' => 'BUS', 'origin_code' => 'JKTB', 'origin_name' => 'Pool Jakarta (SCBD / Pulo Gebang)', 'origin_city' => 'Jakarta', 'destination_code' => 'BDGT', 'destination_name' => 'Pool Bandung (Pasteur)', 'destination_city' => 'Bandung'],
            ['type' => 'BUS', 'origin_code' => 'BDGT', 'origin_name' => 'Pool Bandung (Pasteur)', 'origin_city' => 'Bandung', 'destination_code' => 'JKTB', 'destination_name' => 'Pool Jakarta (SCBD / Pulo Gebang)', 'destination_city' => 'Jakarta'],
            ['type' => 'BUS', 'origin_code' => 'JKTB', 'origin_name' => 'Terminal Pulo Gebang', 'origin_city' => 'Jakarta', 'destination_code' => 'SMGT', 'destination_name' => 'Terminal Krapyak Semarang', 'destination_city' => 'Semarang'],
            ['type' => 'BUS', 'origin_code' => 'JKTB', 'origin_name' => 'Terminal Kp. Rambutan', 'origin_city' => 'Jakarta', 'destination_code' => 'YOGT', 'destination_name' => 'Terminal Giwangan Yogyakarta', 'destination_city' => 'Yogyakarta'],
            ['type' => 'BUS', 'origin_code' => 'JKTB', 'origin_name' => 'Terminal Pulo Gebang', 'origin_city' => 'Jakarta', 'destination_code' => 'SBYB', 'destination_name' => 'Terminal Purabaya Bungurasih', 'destination_city' => 'Surabaya'],
            ['type' => 'BUS', 'origin_code' => 'SBYB', 'origin_name' => 'Terminal Purabaya Bungurasih', 'origin_city' => 'Surabaya', 'destination_code' => 'DPSB', 'destination_name' => 'Terminal Mengwi Denpasar', 'destination_city' => 'Denpasar (Bali)'],
            ['type' => 'BUS', 'origin_code' => 'SBYB', 'origin_name' => 'Terminal Purabaya Bungurasih', 'origin_city' => 'Surabaya', 'destination_code' => 'MLGB', 'destination_name' => 'Terminal Arjosari Malang', 'destination_city' => 'Malang'],

            // Airport Shuttle Routes (Antar Jemput Bandara)
            ['type' => 'SHUTTLE', 'origin_code' => 'CGKS', 'origin_name' => 'Bandara Soekarno-Hatta (CGK)', 'origin_city' => 'Jakarta', 'destination_code' => 'JKTC', 'destination_name' => 'Sudirman & Pusat Kota Jakarta', 'destination_city' => 'Jakarta Pusat'],
            ['type' => 'SHUTTLE', 'origin_code' => 'JKTC', 'origin_name' => 'Sudirman & Pusat Kota Jakarta', 'origin_city' => 'Jakarta Pusat', 'destination_code' => 'CGKS', 'destination_name' => 'Bandara Soekarno-Hatta (CGK)', 'destination_city' => 'Jakarta'],
            ['type' => 'SHUTTLE', 'origin_code' => 'CGKS', 'origin_name' => 'Bandara Soekarno-Hatta (CGK)', 'origin_city' => 'Jakarta', 'destination_code' => 'BDGC', 'destination_name' => 'Bandung Pasteur & Dipatiukur', 'destination_city' => 'Bandung'],
            ['type' => 'SHUTTLE', 'origin_code' => 'DPSS', 'origin_name' => 'Bandara I Gusti Ngurah Rai (DPS)', 'origin_city' => 'Bali', 'destination_code' => 'KTAS', 'destination_name' => 'Area Kuta, Seminyak, Canggu & Ubud', 'destination_city' => 'Bali Resort'],
            ['type' => 'SHUTTLE', 'origin_code' => 'KTAS', 'origin_name' => 'Area Kuta, Seminyak, Canggu & Ubud', 'origin_city' => 'Bali Resort', 'destination_code' => 'DPSS', 'destination_name' => 'Bandara I Gusti Ngurah Rai (DPS)', 'destination_city' => 'Bali'],
            ['type' => 'SHUTTLE', 'origin_code' => 'SUBS', 'origin_name' => 'Bandara Juanda (SUB)', 'origin_city' => 'Surabaya', 'destination_code' => 'SBYC', 'destination_name' => 'Tunjungan & Pusat Kota Surabaya', 'destination_city' => 'Surabaya Kota'],
            ['type' => 'SHUTTLE', 'origin_code' => 'YIAS', 'origin_name' => 'Yogyakarta International Airport (YIA)', 'origin_city' => 'Yogyakarta', 'destination_code' => 'YOGC', 'destination_name' => 'Malioboro & Pusat Kota Yogyakarta', 'destination_city' => 'Yogyakarta Kota'],

            // Car Rental Hubs (Rental Mobil Lepas Kunci & Dengan Supir)
            ['type' => 'CAR', 'origin_code' => 'JKT', 'origin_name' => 'Pool Jakarta Pusat / Bandara CGK', 'origin_city' => 'Jakarta', 'destination_code' => 'JKTR', 'destination_name' => 'Pemakaian Jabodetabek (12 Jam)', 'destination_city' => 'Jakarta'],
            ['type' => 'CAR', 'origin_code' => 'DPS', 'origin_name' => 'Pool Kuta / Bandara Ngurah Rai', 'origin_city' => 'Bali', 'destination_code' => 'DPSR', 'destination_name' => 'Eksplor Bali All-Area (12 Jam)', 'destination_city' => 'Bali'],
            ['type' => 'CAR', 'origin_code' => 'BDG', 'origin_name' => 'Pool Stasiun Bandung / Pasteur', 'origin_city' => 'Bandung', 'destination_code' => 'BDGR', 'destination_name' => 'Bandung, Lembang & Ciwidey (12 Jam)', 'destination_city' => 'Bandung'],
            ['type' => 'CAR', 'origin_code' => 'YOG', 'origin_name' => 'Pool Malioboro / YIA', 'origin_city' => 'Yogyakarta', 'destination_code' => 'YOGR', 'destination_name' => 'Yogyakarta & Magelang (12 Jam)', 'destination_city' => 'Yogyakarta'],
            ['type' => 'CAR', 'origin_code' => 'SBY', 'origin_name' => 'Pool Surabaya Kota / Juanda', 'origin_city' => 'Surabaya', 'destination_code' => 'SBYR', 'destination_name' => 'Surabaya, Sidoarjo & Batu (12 Jam)', 'destination_city' => 'Surabaya'],
        ];

        foreach ($routes as $r) {
            TransportRoute::firstOrCreate(
                [
                    'type' => $r['type'],
                    'origin_code' => $r['origin_code'],
                    'destination_code' => $r['destination_code'],
                ],
                $r
            );
        }
    }

    protected function createWhooshSchedulesForDate(TransportRoute $route, Carbon $date): void
    {
        $whooshTrips = [
            ['operator' => 'KCIC Whoosh (Kereta Cepat)', 'code' => 'G1202', 'depHour' => 6, 'depMin' => 40, 'duration' => 30, 'class' => 'PREMIUM EKONOMI', 'price' => 225000],
            ['operator' => 'KCIC Whoosh (Kereta Cepat)', 'code' => 'G1206', 'depHour' => 8, 'depMin' => 45, 'duration' => 32, 'class' => 'PREMIUM EKONOMI', 'price' => 225000],
            ['operator' => 'KCIC Whoosh (Kereta Cepat)', 'code' => 'G1210', 'depHour' => 10, 'depMin' => 20, 'duration' => 45, 'class' => 'BISNIS', 'price' => 450000],
            ['operator' => 'KCIC Whoosh (Kereta Cepat)', 'code' => 'G1214', 'depHour' => 13, 'depMin' => 0, 'duration' => 30, 'class' => 'PREMIUM EKONOMI', 'price' => 225000],
            ['operator' => 'KCIC Whoosh (Kereta Cepat)', 'code' => 'G1218', 'depHour' => 15, 'depMin' => 35, 'duration' => 32, 'class' => 'FIRST CLASS', 'price' => 600000],
            ['operator' => 'KCIC Whoosh (Kereta Cepat)', 'code' => 'G1222', 'depHour' => 17, 'depMin' => 0, 'duration' => 30, 'class' => 'PREMIUM EKONOMI', 'price' => 225000],
            ['operator' => 'KCIC Whoosh (Kereta Cepat)', 'code' => 'G1226', 'depHour' => 18, 'depMin' => 45, 'duration' => 45, 'class' => 'BISNIS', 'price' => 450000],
            ['operator' => 'KCIC Whoosh (Kereta Cepat)', 'code' => 'G1230', 'depHour' => 20, 'depMin' => 30, 'duration' => 32, 'class' => 'PREMIUM EKONOMI', 'price' => 225000],
        ];

        foreach ($whooshTrips as $w) {
            $depTime = $date->copy()->setHour($w['depHour'])->setMinute($w['depMin'])->setSecond(0);
            $arrTime = $depTime->copy()->addMinutes($w['duration']);

            TransportSchedule::firstOrCreate(
                [
                    'route_id' => $route->id,
                    'transport_code' => $w['code'],
                    'departure_time' => $depTime,
                ],
                [
                    'transport_type' => 'WHOOSH',
                    'operator_name' => $w['operator'],
                    'arrival_time' => $arrTime,
                    'class' => $w['class'],
                    'price' => $w['price'],
                    'total_seats' => 60,
                    'available_seats' => 52,
                ]
            );
        }
    }

    protected function createFlightSchedulesForDate(TransportRoute $route, Carbon $date): void
    {
        $flights = [
            ['operator' => 'Garuda Indonesia', 'code' => 'GA-404', 'depHour' => 7, 'depMin' => 15, 'duration' => 110, 'class' => 'EKONOMI', 'price' => 1450000],
            ['operator' => 'Citilink', 'code' => 'QG-682', 'depHour' => 9, 'depMin' => 30, 'duration' => 110, 'class' => 'EKONOMI', 'price' => 920000],
            ['operator' => 'Garuda Indonesia', 'code' => 'GA-412', 'depHour' => 14, 'depMin' => 0, 'duration' => 110, 'class' => 'BISNIS', 'price' => 2850000],
            ['operator' => 'Batik Air', 'code' => 'ID-6508', 'depHour' => 17, 'depMin' => 45, 'duration' => 115, 'class' => 'EKONOMI', 'price' => 1150000],
            ['operator' => 'Super Air Jet', 'code' => 'IU-772', 'depHour' => 19, 'depMin' => 20, 'duration' => 110, 'class' => 'EKONOMI', 'price' => 880000],
        ];

        foreach ($flights as $f) {
            $depTime = $date->copy()->setHour($f['depHour'])->setMinute($f['depMin'])->setSecond(0);
            $arrTime = $depTime->copy()->addMinutes($f['duration']);

            TransportSchedule::firstOrCreate(
                [
                    'route_id' => $route->id,
                    'transport_code' => $f['code'],
                    'departure_time' => $depTime,
                ],
                [
                    'transport_type' => 'FLIGHT',
                    'operator_name' => $f['operator'],
                    'arrival_time' => $arrTime,
                    'class' => $f['class'],
                    'price' => $f['price'],
                    'total_seats' => 48,
                    'available_seats' => 42,
                ]
            );
        }
    }

    protected function createTrainSchedulesForDate(TransportRoute $route, Carbon $date): void
    {
        $trains = [
            ['operator' => 'KAI Argo Parahyangan', 'code' => 'KA-34', 'depHour' => 6, 'depMin' => 30, 'duration' => 165, 'class' => 'EKSEKUTIF', 'price' => 150000],
            ['operator' => 'KAI Taksaka', 'code' => 'KA-68', 'depHour' => 9, 'depMin' => 20, 'duration' => 370, 'class' => 'EKSEKUTIF', 'price' => 320000],
            ['operator' => 'KAI Argo Bromo Anggrek', 'code' => 'KA-02', 'depHour' => 8, 'depMin' => 20, 'duration' => 485, 'class' => 'EKSEKUTIF', 'price' => 550000],
            ['operator' => 'KAI Tawang Jaya Premium', 'code' => 'KA-162', 'depHour' => 7, 'depMin' => 15, 'duration' => 330, 'class' => 'EKONOMI', 'price' => 180000],
            ['operator' => 'KAI Lodaya', 'code' => 'KA-92', 'depHour' => 15, 'depMin' => 10, 'duration' => 360, 'class' => 'EKSEKUTIF', 'price' => 240000],
            ['operator' => 'KAI Gajayana', 'code' => 'KA-56', 'depHour' => 18, 'depMin' => 40, 'duration' => 696, 'class' => 'EKSEKUTIF', 'price' => 580000],
        ];

        foreach ($trains as $t) {
            $depTime = $date->copy()->setHour($t['depHour'])->setMinute($t['depMin'])->setSecond(0);
            $arrTime = $depTime->copy()->addMinutes($t['duration']);

            TransportSchedule::firstOrCreate(
                [
                    'route_id' => $route->id,
                    'transport_code' => $t['code'],
                    'departure_time' => $depTime,
                ],
                [
                    'transport_type' => 'TRAIN',
                    'operator_name' => $t['operator'],
                    'arrival_time' => $arrTime,
                    'class' => $t['class'],
                    'price' => $t['price'],
                    'total_seats' => 60,
                    'available_seats' => 54,
                ]
            );
        }
    }

    protected function createBusSchedulesForDate(TransportRoute $route, Carbon $date): void
    {
        $buses = [
            ['operator' => 'Cititrans Executive Shuttle', 'code' => 'CT-101', 'depHour' => 7, 'depMin' => 0, 'duration' => 180, 'class' => 'EKSEKUTIF', 'price' => 175000],
            ['operator' => 'Sinar Jaya Suite Class', 'code' => 'SJ-204', 'depHour' => 9, 'depMin' => 30, 'duration' => 360, 'class' => 'SLEEPER', 'price' => 320000],
            ['operator' => 'PO Haryanto Executive', 'code' => 'HR-088', 'depHour' => 14, 'depMin' => 0, 'duration' => 450, 'class' => 'EKSEKUTIF', 'price' => 295000],
            ['operator' => 'Rosalia Indah Double Decker', 'code' => 'RI-412', 'depHour' => 18, 'depMin' => 30, 'duration' => 480, 'class' => 'BISNIS', 'price' => 265000],
            ['operator' => 'Jackal Holidays Luxury', 'code' => 'JH-505', 'depHour' => 20, 'depMin' => 0, 'duration' => 165, 'class' => 'EKSEKUTIF', 'price' => 165000],
        ];

        foreach ($buses as $b) {
            $depTime = $date->copy()->setHour($b['depHour'])->setMinute($b['depMin'])->setSecond(0);
            $arrTime = $depTime->copy()->addMinutes($b['duration']);

            TransportSchedule::firstOrCreate(
                [
                    'route_id' => $route->id,
                    'transport_code' => $b['code'],
                    'departure_time' => $depTime,
                ],
                [
                    'transport_type' => 'BUS',
                    'operator_name' => $b['operator'],
                    'arrival_time' => $arrTime,
                    'class' => $b['class'],
                    'price' => $b['price'],
                    'total_seats' => 36,
                    'available_seats' => 32,
                ]
            );
        }
    }

    protected function createShuttleSchedulesForDate(TransportRoute $route, Carbon $date): void
    {
        $shuttles = [
            ['operator' => 'Golden Bird Airport MPV', 'code' => 'GB-01', 'depHour' => 6, 'depMin' => 0, 'duration' => 45, 'class' => 'PRIVATE MPV', 'price' => 240000],
            ['operator' => 'DAMRI Express Bandara', 'code' => 'DM-12', 'depHour' => 8, 'depMin' => 30, 'duration' => 60, 'class' => 'EKONOMI', 'price' => 85000],
            ['operator' => 'Bluebird Executive Sedan', 'code' => 'BB-09', 'depHour' => 12, 'depMin' => 0, 'duration' => 40, 'class' => 'EKSEKUTIF', 'price' => 280000],
            ['operator' => 'Cititrans Airport Shuttle', 'code' => 'CA-22', 'depHour' => 15, 'depMin' => 30, 'duration' => 135, 'class' => 'EKSEKUTIF', 'price' => 195000],
            ['operator' => 'Big Bird VIP Shuttle', 'code' => 'BG-30', 'depHour' => 20, 'depMin' => 0, 'duration' => 45, 'class' => 'BISNIS', 'price' => 210000],
        ];

        foreach ($shuttles as $s) {
            $depTime = $date->copy()->setHour($s['depHour'])->setMinute($s['depMin'])->setSecond(0);
            $arrTime = $depTime->copy()->addMinutes($s['duration']);

            TransportSchedule::firstOrCreate(
                [
                    'route_id' => $route->id,
                    'transport_code' => $s['code'],
                    'departure_time' => $depTime,
                ],
                [
                    'transport_type' => 'SHUTTLE',
                    'operator_name' => $s['operator'],
                    'arrival_time' => $arrTime,
                    'class' => $s['class'],
                    'price' => $s['price'],
                    'total_seats' => 24,
                    'available_seats' => 20,
                ]
            );
        }
    }

    protected function createCarSchedulesForDate(TransportRoute $route, Carbon $date): void
    {
        $cars = [
            ['operator' => 'Toyota Avanza Veloz 1.5', 'code' => 'CAR-AVZ', 'depHour' => 8, 'depMin' => 0, 'duration' => 720, 'class' => 'LEPAS KUNCI', 'price' => 375000],
            ['operator' => 'Toyota Innova Zenix Hybrid', 'code' => 'CAR-ZNX', 'depHour' => 9, 'depMin' => 0, 'duration' => 720, 'class' => 'DENGAN SUPIR', 'price' => 720000],
            ['operator' => 'Honda Brio Satya RS', 'code' => 'CAR-BRO', 'depHour' => 10, 'depMin' => 0, 'duration' => 720, 'class' => 'LEPAS KUNCI', 'price' => 310000],
            ['operator' => 'Toyota HiAce Commuter 14-Seat', 'code' => 'CAR-HCE', 'depHour' => 7, 'depMin' => 30, 'duration' => 720, 'class' => 'DENGAN SUPIR', 'price' => 1250000],
            ['operator' => 'Mitsubishi Xpander Ultimate', 'code' => 'CAR-XPN', 'depHour' => 13, 'depMin' => 0, 'duration' => 720, 'class' => 'DENGAN SUPIR', 'price' => 550000],
        ];

        foreach ($cars as $c) {
            $depTime = $date->copy()->setHour($c['depHour'])->setMinute($c['depMin'])->setSecond(0);
            $arrTime = $depTime->copy()->addMinutes($c['duration']);

            TransportSchedule::firstOrCreate(
                [
                    'route_id' => $route->id,
                    'transport_code' => $c['code'],
                    'departure_time' => $depTime,
                ],
                [
                    'transport_type' => 'CAR',
                    'operator_name' => $c['operator'],
                    'arrival_time' => $arrTime,
                    'class' => $c['class'],
                    'price' => $c['price'],
                    'total_seats' => 12,
                    'available_seats' => 10,
                ]
            );
        }
    }

    protected function seedSeatsForSchedule(TransportSchedule $schedule): void
    {
        \DB::transaction(function () use ($schedule) {
            if ($schedule->transport_type === 'WHOOSH') {
                if ($schedule->class === 'FIRST CLASS') {
                    $this->seedSeats($schedule, 'Gerbong 1 (First Class)', 4, ['A', 'C', 'D']);
                } elseif ($schedule->class === 'BISNIS') {
                    $this->seedSeats($schedule, 'Gerbong 2 (Bisnis)', 5, ['A', 'C', 'D', 'F']);
                } else {
                    $this->seedSeats($schedule, 'Gerbong 3 (Premium Ekonomi)', 6, ['A', 'B', 'C', 'D', 'F']);
                    $this->seedSeats($schedule, 'Gerbong 4 (Premium Ekonomi)', 6, ['A', 'B', 'C', 'D', 'F']);
                }
            } elseif ($schedule->transport_type === 'FLIGHT') {
                $this->seedSeats($schedule, 'Kabin A', 6, ['A', 'B', 'C', 'D']);
                $this->seedSeats($schedule, 'Kabin B', 6, ['A', 'B', 'C', 'D']);
            } elseif ($schedule->transport_type === 'BUS') {
                $this->seedSeats($schedule, 'Deck Eksekutif (Atas)', 6, ['A', 'B', 'C', 'D']);
                $this->seedSeats($schedule, 'Suite Sleeper (Bawah)', 4, ['A', 'C', 'D']);
            } elseif ($schedule->transport_type === 'SHUTTLE') {
                $this->seedSeats($schedule, 'Armada 1 (MPV / VIP)', 3, ['A', 'C', 'D']);
                $this->seedSeats($schedule, 'Armada 2 (Shuttle Reguler)', 5, ['A', 'B', 'C', 'D']);
            } elseif ($schedule->transport_type === 'CAR') {
                $this->seedSeats($schedule, 'Unit Dengan Supir (12 Jam)', 3, ['A', 'B']);
                $this->seedSeats($schedule, 'Unit Lepas Kunci (24 Jam)', 3, ['A', 'B']);
            } else {
                $this->seedSeats($schedule, 'Gerbong 1 (Eksekutif)', 5, ['A', 'B', 'C', 'D']);
                $this->seedSeats($schedule, 'Gerbong 2 (Eksekutif)', 5, ['A', 'B', 'C', 'D']);
                $this->seedSeats($schedule, 'Gerbong 3 (Ekonomi)', 5, ['A', 'B', 'C', 'D']);
            }
        });
    }

    protected function seedSeats(TransportSchedule $schedule, string $carriage, int $rows, array $cols): void
    {
        $now = now();
        $seatsData = [];
        for ($row = 1; $row <= $rows; $row++) {
            foreach ($cols as $col) {
                $seatNumber = "{$row}{$col}";
                $isBooked = ($row === 2 && $col === 'A') || ($row === 4 && $col === 'C');
                $seatsData[] = [
                    'schedule_id' => $schedule->id,
                    'carriage_number' => $carriage,
                    'seat_number' => $seatNumber,
                    'is_booked' => $isBooked,
                    'created_at' => $now,
                    'updated_at' => $now,
                ];
            }
        }
        TransportSeat::insert($seatsData);
    }
}
