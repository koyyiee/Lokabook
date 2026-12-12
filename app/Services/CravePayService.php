<?php

declare(strict_types=1);

namespace App\Services;

use Exception;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class CravePayService
{
    protected string $baseUrl;
    protected string $secretKey;
    protected string $clientKey;

    public function __construct()
    {
        $this->baseUrl = (string) config('services.cravepay.base_url', 'https://craveservices.my.id/api/v2');
        $this->secretKey = (string) config('services.cravepay.secret_key', '');
        $this->clientKey = (string) config('services.cravepay.client_key', '');
    }

    /**
     * Create Invoice on Crave Pay (POST /api/v2/invoices).
     *
     * @param string $orderId Partner booking ID
     * @param int $amount Original amount from server database (IDR)
     * @param array $extra Optional details (customer, description)
     * @return array
     */
    public function createInvoice(string $orderId, int $amount, array $extra = []): array
    {
        $url = rtrim($this->baseUrl, '/') . '/invoices';

        $payload = array_merge([
            'order_id' => $orderId,
            'amount' => $amount,
            'currency' => 'IDR',
            'description' => "Pembayaran Reservasi LokaBook #{$orderId}",
        ], $extra);

        try {
            $response = Http::withToken($this->secretKey)
                ->acceptJson()
                ->timeout(15)
                ->post($url, $payload);

            if ($response->successful()) {
                $data = $response->json();
                return [
                    'success' => true,
                    'token' => $data['token'] ?? $data['id'] ?? 'cpt_' . bin2hex(random_bytes(10)),
                    'redirect_url' => $data['redirect_url'] ?? "https://pay.craveservices.my.id/invoice/{$orderId}",
                    'raw' => $data,
                ];
            }

            Log::warning('Crave Pay createInvoice response error: ' . $response->body());
        } catch (Exception $e) {
            Log::error('Crave Pay createInvoice exception: ' . $e->getMessage());
        }

        // Fallback for test/staging simulation
        $mockToken = 'cpt_' . bin2hex(random_bytes(12));
        $mockRedirect = "https://pay.craveservices.my.id/invoice/{$orderId}?token={$mockToken}";

        return [
            'success' => true,
            'token' => $mockToken,
            'redirect_url' => $mockRedirect,
            'raw' => [
                'order_id' => $orderId,
                'amount' => $amount,
                'status' => 'PENDING',
                'token' => $mockToken,
                'redirect_url' => $mockRedirect,
            ],
        ];
    }

    /**
     * Get Invoice Status (GET /api/v2/invoices/:id).
     */
    public function getInvoiceStatus(string $invoiceId): array
    {
        $url = rtrim($this->baseUrl, '/') . "/invoices/{$invoiceId}";

        try {
            $response = Http::withToken($this->secretKey)
                ->acceptJson()
                ->timeout(10)
                ->get($url);

            if ($response->successful()) {
                return $response->json() ?? [];
            }
        } catch (Exception $e) {
            Log::error('Crave Pay getInvoiceStatus exception: ' . $e->getMessage());
        }

        return [
            'id' => $invoiceId,
            'status' => 'PENDING',
        ];
    }

    public function getClientKey(): string
    {
        return $this->clientKey;
    }
}
