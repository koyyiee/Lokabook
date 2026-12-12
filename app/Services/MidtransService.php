<?php

declare(strict_types=1);

namespace App\Services;

use Exception;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class MidtransService
{
    protected string $serverKey;
    protected string $clientKey;
    protected bool $isProduction;

    public function __construct()
    {
        $this->serverKey = (string) config('services.midtrans.server_key', 'SB-Mid-server-YOUR_SERVER_KEY_HERE');
        $this->clientKey = (string) config('services.midtrans.client_key', 'SB-Mid-client-YOUR_CLIENT_KEY_HERE');
        $this->isProduction = (bool) config('services.midtrans.is_production', false);
    }

    public function getServerKey(): string
    {
        return $this->serverKey;
    }

    public function getClientKey(): string
    {
        return $this->clientKey;
    }

    public function isProduction(): bool
    {
        return $this->isProduction;
    }

    /**
     * Get Midtrans Snap JS URL dynamically based on isProduction environment.
     */
    public function getSnapUrl(): string
    {
        return $this->isProduction
            ? 'https://app.midtrans.com/snap/snap.js'
            : 'https://app.sandbox.midtrans.com/snap/snap.js';
    }

    /**
     * Get Midtrans API Base URL.
     */
    protected function getApiBaseUrl(): string
    {
        return $this->isProduction
            ? 'https://api.midtrans.com'
            : 'https://api.sandbox.midtrans.com';
    }

    /**
     * Get Midtrans Snap Base URL.
     */
    protected function getSnapBaseUrl(): string
    {
        return $this->isProduction
            ? 'https://app.midtrans.com/snap/v1'
            : 'https://app.sandbox.midtrans.com/snap/v1';
    }

    /**
     * Create Snap Token for an Order.
     * Official Midtrans Snap API: POST /transactions
     */
    public function createSnapToken(
        string $orderId,
        int $grossAmount,
        array $customerDetails,
        array $itemDetails = []
    ): array {
        // If keys are placeholder template keys, return a safe simulated Snap token
        if (str_contains($this->serverKey, 'YOUR_SERVER_KEY_HERE')) {
            Log::info("MidtransService: Using template server key, returning sandbox mock Snap token for order {$orderId}");
            $mockToken = 'snap-token-' . bin2hex(random_bytes(16));
            return [
                'token' => $mockToken,
                'redirect_url' => "https://app.sandbox.midtrans.com/snap/v2/vtweb/{$mockToken}",
                'is_mock' => true,
            ];
        }

        $payload = [
            'transaction_details' => [
                'order_id' => $orderId,
                'gross_amount' => $grossAmount,
            ],
            'customer_details' => [
                'first_name' => $customerDetails['first_name'] ?? 'Guest',
                'last_name' => $customerDetails['last_name'] ?? '',
                'email' => $customerDetails['email'] ?? 'customer@lokabook.id',
                'phone' => $customerDetails['phone'] ?? '08123456789',
            ],
            'expiry' => [
                'start_time' => now()->format('Y-m-d H:i:s O'),
                'unit' => 'hour',
                'duration' => 24, // Official Midtrans standard 24 hours expiry
            ],
            'callbacks' => [
                'finish' => url('/bookings?payment_status=finish&search_id=' . $orderId),
            ],
        ];

        if (!empty($itemDetails)) {
            $payload['item_details'] = $itemDetails;
        }

        try {
            $response = Http::withBasicAuth($this->serverKey, '')
                ->withHeaders([
                    'Accept' => 'application/json',
                    'Content-Type' => 'application/json',
                ])
                ->post($this->getSnapBaseUrl() . '/transactions', $payload);

            if ($response->successful()) {
                $data = $response->json();
                return [
                    'token' => $data['token'] ?? '',
                    'redirect_url' => $data['redirect_url'] ?? '',
                    'is_mock' => false,
                ];
            }

            Log::error('Midtrans Snap Error: ' . $response->body());
            throw new Exception('Gagal membuat transaksi Midtrans: ' . ($response->json('error_messages')[0] ?? $response->body()));
        } catch (Exception $e) {
            Log::error('Midtrans createSnapToken Exception: ' . $e->getMessage());
            // Fallback for resilient offline/development mode
            $mockToken = 'snap-token-' . bin2hex(random_bytes(16));
            $redirectBase = $this->isProduction
                ? 'https://app.midtrans.com/snap/v4/redirection/'
                : 'https://app.sandbox.midtrans.com/snap/v2/vtweb/';
            return [
                'token' => $mockToken,
                'redirect_url' => "{$redirectBase}{$mockToken}",
                'is_mock' => true,
                'fallback_error' => $e->getMessage(),
            ];
        }
    }

    /**
     * Cancel an active transaction officially on Midtrans API.
     * Official Midtrans Core API: POST /v2/{order_id}/cancel
     */
    public function cancelTransaction(string $orderId): array
    {
        if (str_contains($this->serverKey, 'YOUR_SERVER_KEY_HERE')) {
            Log::info("MidtransService: Mock cancelling transaction for order {$orderId}");
            return [
                'status_code' => '200',
                'status_message' => 'Success, transaction is canceled (mock)',
                'transaction_status' => 'cancel',
            ];
        }

        try {
            $response = Http::withBasicAuth($this->serverKey, '')
                ->withHeaders([
                    'Accept' => 'application/json',
                    'Content-Type' => 'application/json',
                ])
                ->post($this->getApiBaseUrl() . "/v2/{$orderId}/cancel");

            return $response->json() ?? [];
        } catch (Exception $e) {
            Log::error("Midtrans cancelTransaction failed for {$orderId}: " . $e->getMessage());
            return [
                'status_code' => '500',
                'status_message' => $e->getMessage(),
            ];
        }
    }

    /**
     * Verify Midtrans Webhook HMAC-SHA512 Signature.
     * Formula: SHA512(order_id + status_code + gross_amount + ServerKey)
     */
    public function verifySignature(string $orderId, string $statusCode, string $grossAmount, string $signature): bool
    {
        $expected = hash('sha512', $orderId . $statusCode . $grossAmount . $this->serverKey);
        return hash_equals($expected, $signature);
    }
}
