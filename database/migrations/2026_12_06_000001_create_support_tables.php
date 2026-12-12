<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('support_messages', function (Blueprint $table) {
            $table->id();
            $table->string('session_id', 120)->index();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->string('sender', 20); // 'user' | 'agent'
            $table->text('message');
            $table->json('quick_actions')->nullable();
            $table->timestamps();
        });

        Schema::create('refund_requests', function (Blueprint $table) {
            $table->id();
            $table->string('reference_code', 40)->unique();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->string('booking_code', 80);
            $table->string('contact_name', 120);
            $table->string('contact_email', 160);
            $table->string('contact_phone', 40)->nullable();
            $table->string('reason', 120);
            $table->string('refund_method', 80);
            $table->string('account_destination', 120);
            $table->text('notes')->nullable();
            $table->string('status', 30)->default('SUBMITTED');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('refund_requests');
        Schema::dropIfExists('support_messages');
    }
};
