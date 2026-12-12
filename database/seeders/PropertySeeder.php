<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Models\Property;
use App\Models\Room;
use App\Models\RoomInventory;
use Carbon\Carbon;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class PropertySeeder extends Seeder
{
    public function run(): void
    {
        $propertiesData = [
            [
                'name' => 'Loka Hotel Thamrin Grand',
                'slug' => 'loka-hotel-thamrin-grand',
                'property_type' => 'HOTEL',
                'city' => 'Jakarta',
                'address' => 'Jl. M.H. Thamrin No. 28, Menteng, Jakarta Pusat, DKI Jakarta 10350',
                'latitude' => -6.1925,
                'longitude' => 106.8236,
                'star_rating' => 5,
                'review_score' => 4.8,
                'total_reviews' => 1240,
                'facilities' => ['Kolam Renang Rooftop', 'WiFi Gratis', 'Restoran Internasional', 'Pusat Kebugaran', 'Spa & Sauna', 'Parkir Gratis', 'Resepsionis 24 Jam', 'Layanan Kamar 24 Jam'],
                'images' => [
                    'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80',
                    'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80',
                    'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80',
                ],
                'description' => 'Hotel bintang 5 eksklusif jaringan Loka Partners di jantung kota Jakarta. Terhubung langsung dengan pusat perbelanjaan Grand Indonesia dan stasiun MRT Bundaran HI.',
                'check_in_time' => '14:00',
                'check_out_time' => '12:00',
                'important_notice' => 'Deposit refundable Rp 500.000 saat check-in tunai atau kartu kredit.',
                'rooms' => [
                    [
                        'name' => 'Deluxe King Room with City View',
                        'room_type' => 'DELUXE',
                        'size_sqm' => 36,
                        'max_guests' => 2,
                        'max_adults' => 2,
                        'max_children' => 1,
                        'bed_type' => '1 King Bed (200x200)',
                        'facilities' => ['City View', 'AC', 'Bathtub & Shower', 'Smart TV 55 inch', 'Mini Bar', 'Mesin Kopi Kapsul', 'Brankas Digital'],
                        'images' => [
                            'https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&w=800&q=80',
                            'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80',
                        ],
                        'base_price' => 850000,
                        'breakfast_price' => 120000,
                    ],
                    [
                        'name' => 'Executive Club Suite',
                        'room_type' => 'SUITE',
                        'size_sqm' => 54,
                        'max_guests' => 3,
                        'max_adults' => 2,
                        'max_children' => 2,
                        'bed_type' => '1 Super King Bed + Sofa Bed',
                        'facilities' => ['Akses Executive Lounge', 'Bathtub Marmer Mewah', 'Walk-in Closet', 'Smart TV 65 inch', 'Kopi Nespresso', 'Sarapan Buffet Termasuk'],
                        'images' => [
                            'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=800&q=80',
                            'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=800&q=80',
                        ],
                        'base_price' => 1650000,
                        'breakfast_price' => 0,
                    ],
                ],
            ],
            [
                'name' => 'The Loka Resort & Spa Seminyak',
                'slug' => 'the-loka-resort-spa-seminyak',
                'property_type' => 'RESORT',
                'city' => 'Bali',
                'address' => 'Jl. Kayu Aya No. 99, Seminyak, Kuta Utara, Badung, Bali 80361',
                'latitude' => -8.6875,
                'longitude' => 115.1565,
                'star_rating' => 5,
                'review_score' => 4.9,
                'total_reviews' => 2180,
                'facilities' => ['Infinity Pool Tepi Pantai', 'Spa Tradisional Bali', 'Akses Langsung ke Pantai', 'Yoga Pavilion', 'Restoran Sunset Beach Club', 'Antar Jemput Bandara DPS Gratis'],
                'images' => [
                    'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=1200&q=80',
                    'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1200&q=80',
                    'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1200&q=80',
                ],
                'description' => 'Resor tropis mewah di tepi pantai Seminyak Bali di bawah naungan Loka Partners. Menawarkan suasana tenang bernuansa arsitektur Bali modern dengan sunset spektakuler.',
                'check_in_time' => '15:00',
                'check_out_time' => '12:00',
                'important_notice' => 'Wajib konfirmasi waktu kedatangan untuk penjemputan gratis di Bandara Ngurah Rai.',
                'rooms' => [
                    [
                        'name' => 'Deluxe Garden Lagoon View',
                        'room_type' => 'DELUXE',
                        'size_sqm' => 44,
                        'max_guests' => 2,
                        'max_adults' => 2,
                        'max_children' => 1,
                        'bed_type' => '1 King Bed atau 2 Twin Bed',
                        'facilities' => ['Balkon Pribadi', 'Taman Tropis View', 'Shower Outdoor', 'Smart TV', 'Aromaterapi Diffuser', 'WiFi 100Mbps'],
                        'images' => [
                            'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80',
                        ],
                        'base_price' => 1250000,
                        'breakfast_price' => 150000,
                    ],
                    [
                        'name' => 'One-Bedroom Private Pool Villa',
                        'room_type' => 'VILLA',
                        'size_sqm' => 120,
                        'max_guests' => 3,
                        'max_adults' => 2,
                        'max_children' => 1,
                        'bed_type' => '1 Super King Bed',
                        'facilities' => ['Kolam Renang Pribadi (Private Pool)', 'Gazebo Santai', 'Floating Breakfast', 'Dapur Kecil', 'Bathtub Batu Alam'],
                        'images' => [
                            'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=800&q=80',
                            'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=800&q=80',
                        ],
                        'base_price' => 2450000,
                        'breakfast_price' => 0,
                    ],
                ],
            ],
            [
                'name' => 'Loka Heritage Hotel Dago',
                'slug' => 'loka-heritage-hotel-dago',
                'property_type' => 'HOTEL',
                'city' => 'Bandung',
                'address' => 'Jl. Ir. H. Juanda No. 128, Dago Atas, Bandung, Jawa Barat 40135',
                'latitude' => -6.8856,
                'longitude' => 107.6144,
                'star_rating' => 4,
                'review_score' => 4.7,
                'total_reviews' => 890,
                'facilities' => ['Kolam Renang Hangat (Heated Pool)', 'Kafe Nuansa Alam Dago', 'WiFi Cepat', 'Taman Bermain Anak', 'Ruang Rapat Bisnis', 'Parkir Luas'],
                'images' => [
                    'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=1200&q=80',
                    'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=1200&q=80',
                ],
                'description' => 'Hotel berkonsep kolonial kontemporer dengan udara sejuk Dago Bandung. Dekat dengan berbagai factory outlet ternama dan kuliner khas Parahyangan.',
                'check_in_time' => '14:00',
                'check_out_time' => '12:00',
                'important_notice' => 'Kolam renang air hangat beroperasi pukul 06.00 - 20.00 WIB.',
                'rooms' => [
                    [
                        'name' => 'Superior Queen Room',
                        'room_type' => 'DOUBLE',
                        'size_sqm' => 26,
                        'max_guests' => 2,
                        'max_adults' => 2,
                        'max_children' => 1,
                        'bed_type' => '1 Queen Bed (160x200)',
                        'facilities' => ['AC', 'Smart TV', 'Water Heater', 'Kopi & Teh Gratis', 'Meja Kerja'],
                        'images' => [
                            'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=800&q=80',
                        ],
                        'base_price' => 520000,
                        'breakfast_price' => 75000,
                    ],
                    [
                        'name' => 'Deluxe Mountain View Balcony',
                        'room_type' => 'DELUXE',
                        'size_sqm' => 34,
                        'max_guests' => 3,
                        'max_adults' => 2,
                        'max_children' => 1,
                        'bed_type' => '1 King Bed atau 2 Single Beds',
                        'facilities' => ['Balkon Pemandangan Gunung', 'Sofa Santai', 'Smart TV 50 inch', 'Shower Hujan', 'Mini Kulkas'],
                        'images' => [
                            'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=800&q=80',
                        ],
                        'base_price' => 780000,
                        'breakfast_price' => 85000,
                    ],
                ],
            ],
            [
                'name' => 'Loka Malioboro Suites & Culture',
                'slug' => 'loka-malioboro-suites-culture',
                'property_type' => 'HOTEL',
                'city' => 'Yogyakarta',
                'address' => 'Jl. Malioboro No. 54, Sosromenduran, Gedong Tengen, Kota Yogyakarta 55271',
                'latitude' => -7.7928,
                'longitude' => 110.3658,
                'star_rating' => 4,
                'review_score' => 4.9,
                'total_reviews' => 1560,
                'facilities' => ['Hanya 2 Menit ke Stasiun Tugu & Malioboro', 'Restoran Kuliner Nusantara', 'Kolam Renang Tradisional', 'Sewa Sepeda Gratis', 'Resepsionis 24 Jam'],
                'images' => [
                    'https://images.unsplash.com/photo-1564501049412-61c2a3083791?auto=format&fit=crop&w=1200&q=80',
                    'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=1200&q=80',
                ],
                'description' => 'Akomodasi berkarakter khas Jawa modern tepat di kawasan pedestrian Malioboro. Cocok untuk wisatawan yang ingin menjelajahi Keraton Yogyakarta dan Pasar Beringharjo.',
                'check_in_time' => '14:00',
                'check_out_time' => '12:00',
                'important_notice' => 'Tersedia layanan penjemputan dari Stasiun Yogyakarta Tugu secara cuma-cuma.',
                'rooms' => [
                    [
                        'name' => 'Javanese Deluxe Room',
                        'room_type' => 'DELUXE',
                        'size_sqm' => 30,
                        'max_guests' => 2,
                        'max_adults' => 2,
                        'max_children' => 1,
                        'bed_type' => '1 King Bed atau 2 Single Beds',
                        'facilities' => ['Ornamen Batik Halus', 'AC', 'Smart TV', 'Kopi Jahe Tradisional', 'Shower Air Hangat'],
                        'images' => [
                            'https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&w=800&q=80',
                        ],
                        'base_price' => 480000,
                        'breakfast_price' => 60000,
                    ],
                ],
            ],
            [
                'name' => 'Loka Grand Gubeng Surabaya',
                'slug' => 'loka-grand-gubeng-surabaya',
                'property_type' => 'HOTEL',
                'city' => 'Surabaya',
                'address' => 'Jl. Pemuda No. 15, Embong Kaliasin, Genteng, Surabaya 60271',
                'latitude' => -7.2625,
                'longitude' => 112.7486,
                'star_rating' => 4,
                'review_score' => 4.6,
                'total_reviews' => 640,
                'facilities' => ['Pusat Bisnis Modern', 'Kolam Renang', 'Gym & Fitness Center', 'Restoran All-Day Dining', 'Dekat Stasiun Gubeng'],
                'images' => [
                    'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80',
                ],
                'description' => 'Hotel bisnis terkemuka Loka Partners di jantung Surabaya. Menghubungkan pusat perkantoran Jalan Pemuda dan pusat perbelanjaan Tunjungan Plaza.',
                'check_in_time' => '14:00',
                'check_out_time' => '12:00',
                'important_notice' => 'Tersedia fasilitas meeting room dengan proyektor dan sound system lengkap.',
                'rooms' => [
                    [
                        'name' => 'Business Premier Room',
                        'room_type' => 'DELUXE',
                        'size_sqm' => 32,
                        'max_guests' => 2,
                        'max_adults' => 2,
                        'max_children' => 1,
                        'bed_type' => '1 King Bed (180x200)',
                        'facilities' => ['Meja Kerja Ergonomis', 'WiFi High Speed', 'Smart TV 50 inch', 'Shower Hujan', 'Brankas'],
                        'images' => [
                            'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80',
                        ],
                        'base_price' => 590000,
                        'breakfast_price' => 80000,
                    ],
                ],
            ],
            [
                'name' => 'Loka Komodo Sunset Resort',
                'slug' => 'loka-komodo-sunset-resort',
                'property_type' => 'RESORT',
                'city' => 'Labuan Bajo',
                'address' => 'Pantai Waecicu, Labuan Bajo, Komodo, Kabupaten Manggarai Barat, NTT 86554',
                'latitude' => -8.4552,
                'longitude' => 119.8821,
                'star_rating' => 5,
                'review_score' => 4.9,
                'total_reviews' => 1120,
                'facilities' => ['Dermaga Pribadi (Private Jetty)', 'Pemandangan Sunset Pulau Komodo', 'Pusat Snorkeling & Diving', 'Infinity Pool Tepi Laut', 'Restoran Seafood Laut Segar'],
                'images' => [
                    'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=1200&q=80',
                    'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1200&q=80',
                ],
                'description' => 'Resor tepi laut eksotis menghadap perairan Taman Nasional Komodo. Pengalaman tak terlupakan menikmati senja spektakuler dan akses langsung ke kapal phinisi.',
                'check_in_time' => '14:00',
                'check_out_time' => '11:00',
                'important_notice' => 'Penjemputan gratis dari Bandara Komodo (LBJ) dengan reservasi 24 jam sebelumnya.',
                'rooms' => [
                    [
                        'name' => 'Ocean Panorama Suite',
                        'room_type' => 'SUITE',
                        'size_sqm' => 50,
                        'max_guests' => 2,
                        'max_adults' => 2,
                        'max_children' => 1,
                        'bed_type' => '1 King Bed dengan Sea View',
                        'facilities' => ['Balkon Besar Menghadap Laut', 'Bathtub Sunset View', 'Espresso Maker', 'Daybed', 'Kulkas & Mini Bar'],
                        'images' => [
                            'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=800&q=80',
                        ],
                        'base_price' => 1850000,
                        'breakfast_price' => 0,
                    ],
                ],
            ],
        ];

        $today = Carbon::today();

        foreach ($propertiesData as $pData) {
            $rooms = $pData['rooms'] ?? [];
            unset($pData['rooms']);

            $property = Property::updateOrCreate(
                ['slug' => $pData['slug']],
                $pData
            );

            foreach ($rooms as $rData) {
                $basePrice = $rData['base_price'];
                $bfPrice = $rData['breakfast_price'];
                unset($rData['base_price'], $rData['breakfast_price']);

                $rData['property_id'] = $property->id;

                $room = Room::updateOrCreate(
                    [
                        'property_id' => $property->id,
                        'name' => $rData['name'],
                    ],
                    $rData
                );

                // Seed inventory for next 60 days
                for ($d = 0; $d < 60; $d++) {
                    $date = $today->copy()->addDays($d)->toDateString();

                    // slight weekend price variation (+15%)
                    $dayOfWeek = $today->copy()->addDays($d)->dayOfWeek;
                    $isWeekend = in_array($dayOfWeek, [Carbon::FRIDAY, Carbon::SATURDAY]);
                    $finalPrice = $isWeekend ? (int) round($basePrice * 1.15) : $basePrice;

                    RoomInventory::updateOrCreate(
                        [
                            'room_id' => $room->id,
                            'date' => $date,
                        ],
                        [
                            'total_rooms' => 10,
                            'available_rooms' => 8,
                            'base_price' => $finalPrice,
                            'breakfast_price' => $bfPrice,
                            'is_breakfast_available' => $bfPrice >= 0,
                            'is_refundable' => true,
                            'cancellation_policy' => 'Gratis pembatalan hingga 24 jam sebelum check-in.',
                        ]
                    );
                }
            }
        }
    }
}
