<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // 1. Add role to users if not exists
        if (!Schema::hasColumn('users', 'role')) {
            Schema::table('users', function (Blueprint $table) {
                $table->string('role', 20)->default('customer')->after('phone');
            });
        }

        // 2. Properties (Loka Stays / Hotels / Villas / Resorts)
        Schema::create('properties', function (Blueprint $table) {
            $table->id();
            $table->foreignId('partner_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('name');
            $table->string('slug')->unique();
            $table->string('property_type', 30)->default('HOTEL'); // HOTEL, RESORT, VILLA, APARTMENT
            $table->string('city', 100);
            $table->text('address');
            $table->decimal('latitude', 10, 7)->nullable();
            $table->decimal('longitude', 10, 7)->nullable();
            $table->unsignedTinyInteger('star_rating')->default(3);
            $table->decimal('review_score', 3, 1)->default(4.5);
            $table->unsignedInteger('total_reviews')->default(0);
            $table->json('facilities')->nullable();
            $table->json('images')->nullable();
            $table->text('description')->nullable();
            $table->string('check_in_time', 10)->default('14:00');
            $table->string('check_out_time', 10)->default('12:00');
            $table->text('important_notice')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->index(['city', 'is_active', 'star_rating']);
        });

        // 3. Rooms
        Schema::create('rooms', function (Blueprint $table) {
            $table->id();
            $table->foreignId('property_id')->constrained('properties')->cascadeOnDelete();
            $table->string('name');
            $table->string('room_type', 30)->default('DELUXE'); // SINGLE, DOUBLE, TWIN, SUITE, DELUXE, FAMILY
            $table->unsignedSmallInteger('size_sqm')->default(28);
            $table->unsignedTinyInteger('max_guests')->default(2);
            $table->unsignedTinyInteger('max_adults')->default(2);
            $table->unsignedTinyInteger('max_children')->default(1);
            $table->string('bed_type', 50)->default('1 King Bed');
            $table->json('facilities')->nullable();
            $table->json('images')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        // 4. Room Inventories (Daily rates, availability, breakfast)
        Schema::create('room_inventories', function (Blueprint $table) {
            $table->id();
            $table->foreignId('room_id')->constrained('rooms')->cascadeOnDelete();
            $table->date('date');
            $table->unsignedSmallInteger('total_rooms')->default(10);
            $table->unsignedSmallInteger('available_rooms')->default(10);
            $table->unsignedBigInteger('base_price');
            $table->unsignedBigInteger('breakfast_price')->default(0);
            $table->boolean('is_breakfast_available')->default(true);
            $table->boolean('is_refundable')->default(true);
            $table->text('cancellation_policy')->nullable();
            $table->timestamps();

            $table->unique(['room_id', 'date']);
            $table->index(['date', 'available_rooms']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('room_inventories');
        Schema::dropIfExists('rooms');
        Schema::dropIfExists('properties');

        if (Schema::hasColumn('users', 'role')) {
            Schema::table('users', function (Blueprint $table) {
                $table->dropColumn('role');
            });
        }
    }
};
