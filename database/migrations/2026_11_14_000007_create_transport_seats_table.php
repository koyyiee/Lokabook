<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('transport_seats', function (Blueprint $table) {
            $table->id();
            $table->foreignId('schedule_id')->constrained('transport_schedules')->cascadeOnDelete();
            $table->string('carriage_number', 30); // Gerbong 1, Kabin A, etc.
            $table->string('seat_number', 10); // 1A, 1B, 1C, etc.
            $table->boolean('is_booked')->default(false);
            $table->foreignId('booking_id')->nullable()->constrained('bookings')->nullOnDelete();
            $table->timestamps();

            $table->unique(['schedule_id', 'carriage_number', 'seat_number']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('transport_seats');
    }
};
