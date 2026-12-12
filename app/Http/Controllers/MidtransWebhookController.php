<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\Booking;
use App\Models\TransportSeat;
use App\Services\MidtransService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class MidtransWebhookController extends Controller
{
    public function __construct(
        protected MidtransService $midtransService
    ) {}

    /**
     * Handle incoming Midtrans Webhook / HTTP Notification.
     * POST /api/webhooks/midtrans
     */
    public function handle(Request $request): JsonResponse
    {
        $payload = $request->all();
        Log::info('Midtrans Webhook Received: ', $payload);

        $orderId = (string) ($payload['order_id'] ?? '');
        $statusCode = (string) ($payload['status_code'] ?? '');
        $grossAmount = (string) ($payload['gross_amount'] ?? '');
        $signatureKey = (string) ($payload['signature_key'] ?? '');
        $transactionStatus = (string) ($payload['transaction_status'] ?? '');
        $fraudStatus = (string) ($payload['fraud_status'] ?? '');

        if (empty($orderId) || empty($transactionStatus)) {
            return response()->json(['message' => 'Invalid webhook payload'], 400);
        }

        // Verify signature if not in mock/template mode
        if (!str_contains($this->midtransService->getServerKey(), 'YOUR_SERVER_KEY_HERE')) {
            if (!$this->midtransService->verifySignature($orderId, $statusCode, $grossAmount, $signatureKey)) {
                Log::warning("Midtrans Webhook: Invalid signature for Order ID {$orderId}");
                return response()->json(['message' => 'Invalid signature'], 403);
            }
        }

        $booking = Booking::where('partner_booking_id', $orderId)->first();
        if (!$booking) {
            Log::warning("Midtrans Webhook: Booking not found for Order ID {$orderId}");
            return response()->json(['message' => 'Order not found'], 404);
        }

        // Map Midtrans transaction_status to LokaBook statuses
        if (in_array($transactionStatus, ['settlement', 'capture'], true)) {
            if ($transactionStatus === 'capture' && $fraudStatus === 'challenge') {
                $booking->update([
                    'payment_status' => 'CHALLENGE',
                    'booking_status' => 'PENDING',
                ]);
            } else {
                $booking->update([
                    'payment_status' => 'PAID',
                    'booking_status' => 'ISSUED',
                ]);

                // Mark any reserved transport seats as confirmed booked
                TransportSeat::where('booking_id', $booking->id)->update(['is_booked' => true]);
            }
        } elseif (in_array($transactionStatus, ['cancel', 'expire'], true)) {
            $booking->update([
                'payment_status' => strtoupper($transactionStatus),
                'booking_status' => 'CANCELLED',
            ]);

            // Release any reserved seats
            TransportSeat::where('booking_id', $booking->id)->update([
                'booking_id' => null,
                'is_booked' => false,
            ]);
        } elseif ($transactionStatus === 'deny') {
            $booking->update([
                'payment_status' => 'FAILED',
                'booking_status' => 'FAILED',
            ]);
        } elseif ($transactionStatus === 'pending') {
            $booking->update([
                'payment_status' => 'PENDING',
                'booking_status' => 'PENDING',
            ]);
        }

        return response()->json([
            'status' => 'OK',
            'order_id' => $orderId,
            'transaction_status' => $transactionStatus,
        ]);
    }
}
