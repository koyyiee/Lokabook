<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('bookings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->string('partner_booking_id', 64)->unique();
            $table->string('booking_type', 20); // HOTEL, FLIGHT, TRAIN
            $table->string('external_booking_id')->nullable()->index();
            $table->string('itinerary_id')->nullable()->index();
            $table->string('booking_status', 20)->default('PENDING'); // PENDING, BOOKED, ISSUED, CANCELLED, FAILED
            $table->string('payment_status', 20)->default('UNPAID'); // UNPAID, PAID, REFUNDED
            $table->string('cravepay_token')->nullable();
            $table->text('cravepay_redirect_url')->nullable();
            $table->string('cravepay_event_id', 128)->nullable()->index();
            $table->unsignedBigInteger('total_sell_amount')->default(0);
            $table->unsignedBigInteger('total_net_amount')->default(0);
            $table->string('currency', 10)->default('IDR');
            $table->text('special_request')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('bookings');
    }
};
