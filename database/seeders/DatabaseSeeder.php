<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Models\SavedPassenger;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Admin User
        $admin = User::updateOrCreate(
            ['email' => 'admin@lokabook.id'],
            [
                'name' => 'Loka Operations Admin',
                'phone' => '081112223334',
                'loyalty_points' => 1000,
                'role' => 'ADMIN',
                'password' => Hash::make('admin123'),
            ]
        );

        // 2. Partner User
        $partner = User::firstOrCreate(
            ['email' => 'partner@loka.travel'],
            [
                'name' => 'Mitra Loka Thamrin',
                'phone' => '081298765432',
                'loyalty_points' => 500,
                'role' => 'partner',
                'password' => Hash::make('password'),
            ]
        );

        // 3. Regular Customer User
        $user = User::firstOrCreate(
            ['email' => 'user@loka.travel'],
            [
                'name' => 'Aditya Pratama',
                'phone' => '081234567890',
                'loyalty_points' => 350,
                'role' => 'customer',
                'password' => Hash::make('password'),
            ]
        );

        SavedPassenger::firstOrCreate(
            [
                'user_id' => $user->id,
                'id_number' => '3171012304920001',
            ],
            [
                'title' => 'MR',
                'first_name' => 'Aditya',
                'last_name' => 'Pratama',
                'id_type' => 'KTP',
                'email' => 'aditya@example.com',
                'phone' => '081234567890',
            ]
        );

        SavedPassenger::firstOrCreate(
            [
                'user_id' => $user->id,
                'id_number' => '3171015609940002',
            ],
            [
                'title' => 'MRS',
                'first_name' => 'Siti',
                'last_name' => 'Rahmawati',
                'id_type' => 'KTP',
                'email' => 'siti@example.com',
                'phone' => '081234567891',
            ]
        );

        // 4. Seed Properties & Rooms (Loka Stays Network)
        $this->call(PropertySeeder::class);

        // 5. Seed Transport Routes, Schedules & Seats (Loka Trans)
        $this->call(TransportSeeder::class);
    }
}
