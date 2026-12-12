<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('transport_routes', function (Blueprint $table) {
            $table->id();
            $table->string('type', 20); // FLIGHT, TRAIN
            $table->string('origin_code', 10); // CGK, GMR, SUB, JOG, etc.
            $table->string('origin_name');
            $table->string('origin_city');
            $table->string('destination_code', 10); // DPS, BDG, SUB, etc.
            $table->string('destination_name');
            $table->string('destination_city');
            $table->timestamps();

            $table->index(['type', 'origin_code', 'destination_code']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('transport_routes');
    }
};
