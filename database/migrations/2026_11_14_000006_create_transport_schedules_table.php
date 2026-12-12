<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('transport_schedules', function (Blueprint $table) {
            $table->id();
            $table->foreignId('route_id')->constrained('transport_routes')->cascadeOnDelete();
            $table->string('transport_type', 20); // FLIGHT, TRAIN
            $table->string('operator_name');
            $table->string('transport_code', 30);
            $table->dateTime('departure_time');
            $table->dateTime('arrival_time');
            $table->string('class', 20)->default('EKONOMI'); // EKONOMI, BISNIS, EKSEKUTIF
            $table->unsignedBigInteger('price');
            $table->unsignedSmallInteger('total_seats')->default(60);
            $table->unsignedSmallInteger('available_seats')->default(60);
            $table->timestamps();

            $table->index(['transport_type', 'departure_time']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('transport_schedules');
    }
};
