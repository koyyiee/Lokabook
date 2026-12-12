<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Models\TransportRoute;
use App\Models\TransportSchedule;
use App\Models\TransportSeat;
use Carbon\Carbon;
use Illuminate\Database\Seeder;

class TransportSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Seed Flight Routes
        $flightRoutes = [
            [
                'type' => 'FLIGHT',
                'origin_code' => 'CGK',
                'origin_name' => 'Bandara Internasional Soekarno-Hatta',
                'origin_city' => 'Jakarta',
                'destination_code' => 'DPS',
                'destination_name' => 'Bandara Internasional I Gusti Ngurah Rai',
                'destination_city' => 'Denpasar (Bali)',
            ],
            [
                'type' => 'FLIGHT',
                'origin_code' => 'DPS',
                'origin_name' => 'Bandara Internasional I Gusti Ngurah Rai',
                'origin_city' => 'Denpasar (Bali)',
                'destination_code' => 'CGK',
                'destination_name' => 'Bandara Internasional Soekarno-Hatta',
                'destination_city' => 'Jakarta',
            ],
            [
                'type' => 'FLIGHT',
                'origin_code' => 'CGK',
                'origin_name' => 'Bandara Internasional Soekarno-Hatta',
                'origin_city' => 'Jakarta',
                'destination_code' => 'SUB',
                'destination_name' => 'Bandara Internasional Juanda',
                'destination_city' => 'Surabaya',
            ],
            [
                'type' => 'FLIGHT',
                'origin_code' => 'CGK',
                'origin_name' => 'Bandara Internasional Soekarno-Hatta',
                'origin_city' => 'Jakarta',
                'destination_code' => 'YIA',
                'destination_name' => 'Yogyakarta International Airport',
                'destination_city' => 'Yogyakarta',
            ],
        ];

        // 2. Seed Train Routes
        $trainRoutes = [
            [
                'type' => 'TRAIN',
                'origin_code' => 'GMR',
                'origin_name' => 'Stasiun Gambir',
                'origin_city' => 'Jakarta',
                'destination_code' => 'BDG',
                'destination_name' => 'Stasiun Bandung',
                'destination_city' => 'Bandung',
            ],
            [
                'type' => 'TRAIN',
                'origin_code' => 'BDG',
                'origin_name' => 'Stasiun Bandung',
                'origin_city' => 'Bandung',
                'destination_code' => 'GMR',
                'destination_name' => 'Stasiun Gambir',
                'destination_city' => 'Jakarta',
            ],
            [
                'type' => 'TRAIN',
                'origin_code' => 'GMR',
                'origin_name' => 'Stasiun Gambir',
                'origin_city' => 'Jakarta',
                'destination_code' => 'YK',
                'destination_name' => 'Stasiun Yogyakarta (Tugu)',
                'destination_city' => 'Yogyakarta',
            ],
            [
                'type' => 'TRAIN',
                'origin_code' => 'GMR',
                'origin_name' => 'Stasiun Gambir',
                'origin_city' => 'Jakarta',
                'destination_code' => 'SBI',
                'destination_name' => 'Stasiun Surabaya Pasarturi',
                'destination_city' => 'Surabaya',
            ],
        ];

        $allRoutes = array_merge($flightRoutes, $trainRoutes);

        foreach ($allRoutes as $routeData) {
            $route = TransportRoute::firstOrCreate(
                [
                    'type' => $routeData['type'],
                    'origin_code' => $routeData['origin_code'],
                    'destination_code' => $routeData['destination_code'],
                ],
                $routeData
            );

            // Generate daily schedules for next 7 days
            for ($day = 0; $day < 7; $day++) {
                $baseDate = Carbon::today()->addDays($day);

                if ($route->type === 'FLIGHT') {
                    $this->createFlightSchedules($route, $baseDate);
                } else {
                    $this->createTrainSchedules($route, $baseDate);
                }
            }
        }
    }

    protected function createFlightSchedules(TransportRoute $route, Carbon $date): void
    {
        $flights = [
            [
                'operator' => 'Garuda Indonesia',
                'code' => 'GA-404',
                'depHour' => 7,
                'durationMinutes' => 110,
                'class' => 'EKONOMI',
                'price' => 1450000,
            ],
            [
                'operator' => 'Garuda Indonesia',
                'code' => 'GA-412',
                'depHour' => 14,
                'durationMinutes' => 110,
                'class' => 'BISNIS',
                'price' => 2850000,
            ],
            [
                'operator' => 'Citilink',
                'code' => 'QG-682',
                'depHour' => 9,
                'durationMinutes' => 110,
                'class' => 'EKONOMI',
                'price' => 920000,
            ],
            [
                'operator' => 'Batik Air',
                'code' => 'ID-6508',
                'depHour' => 17,
                'durationMinutes' => 115,
                'class' => 'EKONOMI',
                'price' => 1150000,
            ],
        ];

        foreach ($flights as $f) {
            $depTime = $date->copy()->setHour($f['depHour'])->setMinute(30)->setSecond(0);
            $arrTime = $depTime->copy()->addMinutes($f['durationMinutes']);

            $schedule = TransportSchedule::firstOrCreate(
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

            $this->seedSeats($schedule, 'Kabin A', 6, ['A', 'B', 'C', 'D']);
            $this->seedSeats($schedule, 'Kabin B', 6, ['A', 'B', 'C', 'D']);
        }
    }

    protected function createTrainSchedules(TransportRoute $route, Carbon $date): void
    {
        $trains = [
            [
                'operator' => 'KAI Argo Parahyangan',
                'code' => 'KA-40',
                'depHour' => 6,
                'durationMinutes' => 160,
                'class' => 'EKSEKUTIF',
                'price' => 200000,
            ],
            [
                'operator' => 'KAI Whoosh (Kereta Cepat)',
                'code' => 'KCIC-G12',
                'depHour' => 9,
                'durationMinutes' => 45,
                'class' => 'EKSEKUTIF',
                'price' => 300000,
            ],
            [
                'operator' => 'KAI Argo Bromo Anggrek',
                'code' => 'KA-02',
                'depHour' => 8,
                'durationMinutes' => 480,
                'class' => 'EKSEKUTIF',
                'price' => 550000,
            ],
            [
                'operator' => 'KAI Taksaka',
                'code' => 'KA-68',
                'depHour' => 9,
                'durationMinutes' => 380,
                'class' => 'EKONOMI',
                'price' => 320000,
            ],
        ];

        foreach ($trains as $t) {
            $depTime = $date->copy()->setHour($t['depHour'])->setMinute(0)->setSecond(0);
            $arrTime = $depTime->copy()->addMinutes($t['durationMinutes']);

            $schedule = TransportSchedule::firstOrCreate(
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

            $this->seedSeats($schedule, 'Gerbong 1 (Eksekutif)', 5, ['A', 'B', 'C', 'D']);
            $this->seedSeats($schedule, 'Gerbong 2 (Eksekutif)', 5, ['A', 'B', 'C', 'D']);
            $this->seedSeats($schedule, 'Gerbong 3 (Ekonomi)', 5, ['A', 'B', 'C', 'D']);
        }
    }

    protected function seedSeats(TransportSchedule $schedule, string $carriage, int $rows, array $cols): void
    {
        for ($row = 1; $row <= $rows; $row++) {
            foreach ($cols as $col) {
                $seatNumber = "{$row}{$col}";
                // Randomly pre-book ~15% of seats for realistic look
                $isBooked = ($row === 2 && $col === 'A') || ($row === 4 && $col === 'C');

                TransportSeat::firstOrCreate(
                    [
                        'schedule_id' => $schedule->id,
                        'carriage_number' => $carriage,
                        'seat_number' => $seatNumber,
                    ],
                    [
                        'is_booked' => $isBooked,
                    ]
                );
            }
        }
    }
}
