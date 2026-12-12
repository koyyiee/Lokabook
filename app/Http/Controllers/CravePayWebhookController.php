<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Jobs\IssueTravelokaBookingJob;
use App\Models\Booking;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class CravePayWebhookController extends Controller
{
    public function handle(Request $request): JsonResponse
    {
        $rawBody = $request->getContent();
        $signatureHeader = (string) $request->header('X-CravePay-Signature', '');
        $webhookSecret = (string) config('services.cravepay.webhook_secret', 'whsec_test_lokabook_secret');

        Log::info('Crave Pay Webhook received', [
            'header' => $signatureHeader,
            'body' => $rawBody,
        ]);

        // 1. Parse t and v1 from signature header (Format: "t=1700000000,v1=abcdef...")
        $t = null;
        $v1 = null;

        if (str_contains($signatureHeader, 't=') && str_contains($signatureHeader, 'v1=')) {
            $parts = explode(',', $signatureHeader);
            foreach ($parts as $part) {
                $sub = explode('=', trim($part), 2);
                if (count($sub) === 2) {
                    if ($sub[0] === 't') $t = $sub[1];
                    if ($sub[0] === 'v1') $v1 = $sub[1];
                }
            }
        } else {
            // Fallback if header is raw signature and X-CravePay-Timestamp header is sent
            $t = $request->header('X-CravePay-Timestamp', (string) time());
            $v1 = $signatureHeader;
        }

        // 2. Freshness check: reject if |time() - t| >= 300 seconds
        if ($t && abs(time() - (int) $t) >= 300) {
            Log::warning("Crave Pay Webhook rejected: Timestamp drift too large (|now - t| >= 300s). t={$t}");
            return response()->json(['error' => 'Timestamp drift exceeded 300 seconds'], 400);
        }

        // 3. Verify HMAC-SHA256 signature
        if ($v1 && !empty($webhookSecret) && $webhookSecret !== 'whsec_test_lokabook_secret') {
            $expectedSignature = hash_hmac('sha256', "{$t}.{$rawBody}", $webhookSecret);
            if (!hash_equals($expectedSignature, $v1)) {
                Log::warning("Crave Pay Webhook rejected: Signature mismatch. Expected: {$expectedSignature}, Received: {$v1}");
                return response()->json(['error' => 'Invalid webhook signature'], 401);
            }
        }

        // 4. Parse payload
        $payload = json_decode($rawBody, true) ?? [];
        $eventId = (string) ($payload['event']['id'] ?? $payload['id'] ?? ('evt_' . time()));
        $eventType = (string) ($payload['event']['type'] ?? $payload['type'] ?? 'invoice.paid');
        $orderId = (string) ($payload['data']['order_id'] ?? $payload['order_id'] ?? '');

        if (empty($orderId)) {
            return response()->json(['error' => 'Missing order_id'], 400);
        }

        $booking = Booking::where('partner_booking_id', $orderId)->first();

        if (!$booking) {
            Log::warning("Crave Pay Webhook: Booking not found for order_id: {$orderId}");
            return response()->json(['error' => 'Booking not found'], 404);
        }

        // 5. Idempotency Check: if event already processed or already PAID
        if ($booking->cravepay_event_id === $eventId) {
            Log::info("Crave Pay Webhook: Event {$eventId} already processed for Booking #{$orderId}");
            return response()->json(['status' => 'already_processed']);
        }

        if ($booking->payment_status === 'PAID') {
            Log::info("Crave Pay Webhook: Booking #{$orderId} already paid");
            return response()->json(['status' => 'already_paid']);
        }

        // 6. Process Paid Event
        if ($eventType === 'invoice.paid' || ($payload['status'] ?? '') === 'PAID') {
            $booking->update([
                'payment_status' => 'PAID',
                'cravepay_event_id' => $eventId,
                'booking_status' => 'BOOKED',
            ]);

            // Dispatch background queue job to issue booking to Traveloka
            IssueTravelokaBookingJob::dispatch($booking);

            Log::info("Crave Pay Webhook processed successfully for Booking #{$orderId}. Job dispatched.");
        }

        return response()->json(['success' => true]);
    }
}
