<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('bookings', function (Blueprint $table) {
            if (!Schema::hasColumn('bookings', 'payment_proof_path')) {
                $table->string('payment_proof_path')->nullable()->after('cravepay_event_id');
            }
            if (!Schema::hasColumn('bookings', 'payment_proof_channel')) {
                $table->string('payment_proof_channel', 80)->nullable()->after('payment_proof_path');
            }
            if (!Schema::hasColumn('bookings', 'payment_proof_payer_name')) {
                $table->string('payment_proof_payer_name', 120)->nullable()->after('payment_proof_channel');
            }
            if (!Schema::hasColumn('bookings', 'payment_proof_note')) {
                $table->string('payment_proof_note', 500)->nullable()->after('payment_proof_payer_name');
            }
            if (!Schema::hasColumn('bookings', 'payment_proof_uploaded_at')) {
                $table->timestamp('payment_proof_uploaded_at')->nullable()->after('payment_proof_note');
            }
            if (!Schema::hasColumn('bookings', 'payment_rejection_reason')) {
                $table->string('payment_rejection_reason', 500)->nullable()->after('payment_proof_uploaded_at');
            }
            if (!Schema::hasColumn('bookings', 'payment_verified_at')) {
                $table->timestamp('payment_verified_at')->nullable()->after('payment_rejection_reason');
            }
            if (!Schema::hasColumn('bookings', 'payment_verified_by')) {
                $table->foreignId('payment_verified_by')->nullable()->after('payment_verified_at')->constrained('users')->nullOnDelete();
            }
            if (!Schema::hasColumn('bookings', 'checkin_qr_code')) {
                $table->string('checkin_qr_code', 120)->nullable()->after('payment_verified_by');
            }
            if (!Schema::hasColumn('bookings', 'ticket_sent_at')) {
                $table->timestamp('ticket_sent_at')->nullable()->after('checkin_qr_code');
            }
            if (!Schema::hasColumn('bookings', 'ticket_email_status')) {
                $table->string('ticket_email_status', 30)->nullable()->after('ticket_sent_at');
            }
            if (!Schema::hasColumn('bookings', 'ticket_email_recipient')) {
                $table->string('ticket_email_recipient', 190)->nullable()->after('ticket_email_status');
            }
            if (!Schema::hasColumn('bookings', 'ticket_email_error')) {
                $table->string('ticket_email_error', 500)->nullable()->after('ticket_email_recipient');
            }
        });
    }

    public function down(): void
    {
        Schema::table('bookings', function (Blueprint $table) {
            if (Schema::hasColumn('bookings', 'payment_verified_by')) {
                $table->dropConstrainedForeignId('payment_verified_by');
            }
            $columns = [
                'payment_proof_path',
                'payment_proof_channel',
                'payment_proof_payer_name',
                'payment_proof_note',
                'payment_proof_uploaded_at',
                'payment_rejection_reason',
                'payment_verified_at',
                'checkin_qr_code',
                'ticket_sent_at',
                'ticket_email_status',
                'ticket_email_recipient',
                'ticket_email_error',
            ];
            $existing = array_filter($columns, fn ($col) => Schema::hasColumn('bookings', $col));
            if (!empty($existing)) {
                $table->dropColumn($existing);
            }
        });
    }
};
