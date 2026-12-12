<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('booking_hotels', function (Blueprint $table) {
            $table->id();
            $table->foreignId('booking_id')->constrained('bookings')->cascadeOnDelete();
            $table->string('property_id', 64);
            $table->string('property_name');
            $table->string('room_id', 64);
            $table->string('room_name');
            $table->text('rate_key');
            $table->date('check_in_date');
            $table->date('check_out_date');
            $table->unsignedSmallInteger('num_rooms')->default(1);
            $table->unsignedSmallInteger('num_adults')->default(1);
            $table->unsignedSmallInteger('num_children')->default(0);
            $table->json('children_ages_json')->nullable();
            $table->string('meal_type', 20)->default('RO'); // BF, RO
            $table->boolean('is_refundable')->default(false);
            $table->json('cancellation_policy_json')->nullable();
            $table->string('cancellation_id', 64)->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('booking_hotels');
    }
};
