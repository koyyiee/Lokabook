<?php

declare(strict_types=1);

namespace App\Services;

class PromoService
{
    /**
     * Authoritative promo code rules for server-side checkout pricing.
     *
     * @return array<string, array{code: string, title: string, category: string, percent: int, max_discount: int}>
     */
    public static function catalog(): array
    {
        return [
            'LOKASTAY15' => [
                'code' => 'LOKASTAY15',
                'title' => 'Diskon 15% Hotel Pilihan',
                'category' => 'HOTEL',
                'percent' => 15,
                'max_discount' => 200000,
            ],
            'LOKAFLY12' => [
                'code' => 'LOKAFLY12',
                'title' => 'Diskon 12% Tiket Pesawat',
                'category' => 'FLIGHT',
                'percent' => 12,
                'max_discount' => 150000,
            ],
            'LOKAKAI15' => [
                'code' => 'LOKAKAI15',
                'title' => 'Hemat 15% Kereta Api KAI',
                'category' => 'TRAIN',
                'percent' => 15,
                'max_discount' => 75000,
            ],
            'WHOOSH20' => [
                'code' => 'WHOOSH20',
                'title' => 'Flash Sale 20% Kereta Cepat Whoosh',
                'category' => 'WHOOSH',
                'percent' => 20,
                'max_discount' => 60000,
            ],
            'LOKABUS15' => [
                'code' => 'LOKABUS15',
                'title' => 'Promo Bus & Travel Diskon 15%',
                'category' => 'BUS',
                'percent' => 15,
                'max_discount' => 50000,
            ],
            'SHUTTLE20' => [
                'code' => 'SHUTTLE20',
                'title' => 'Diskon 20% Antar Jemput Bandara',
                'category' => 'SHUTTLE',
                'percent' => 20,
                'max_discount' => 40000,
            ],
            'LOKACAR15' => [
                'code' => 'LOKACAR15',
                'title' => 'Hemat 15% Rental Mobil Harian',
                'category' => 'CAR',
                'percent' => 15,
                'max_discount' => 100000,
            ],
            'LOKAMID10' => [
                'code' => 'LOKAMID10',
                'title' => 'Promo Bayar Midtrans 10% + 2x Poin',
                'category' => 'ALL',
                'percent' => 10,
                'max_discount' => 80000,
            ],
        ];
    }

    /**
     * Validates a promo code against booking type and computes final discounted IDR amount.
     *
     * @return array{valid: bool, code: ?string, discount: int, final_amount: int, message: ?string}
     */
    public static function apply(?string $rawCode, string $bookingType, int $baseAmount): array
    {
        $code = strtoupper(trim((string) $rawCode));
        if ($code === '') {
            return [
                'valid' => false,
                'code' => null,
                'discount' => 0,
                'final_amount' => $baseAmount,
                'message' => null,
            ];
        }

        $catalog = self::catalog();
        if (!isset($catalog[$code])) {
            return [
                'valid' => false,
                'code' => $code,
                'discount' => 0,
                'final_amount' => $baseAmount,
                'message' => "Kode promo {$code} tidak ditemukan atau sudah tidak berlaku.",
            ];
        }

        $promo = $catalog[$code];
        $type = strtoupper($bookingType);
        if ($promo['category'] !== 'ALL' && $promo['category'] !== $type) {
            return [
                'valid' => false,
                'code' => $code,
                'discount' => 0,
                'final_amount' => $baseAmount,
                'message' => "Kode promo {$code} khusus untuk layanan {$promo['category']}, tidak berlaku untuk {$type}.",
            ];
        }

        $rawDiscount = (int) round($baseAmount * ($promo['percent'] / 100));
        $discount = min($rawDiscount, $promo['max_discount']);
        // Keep minimum Midtrans payable amount >= Rp 10.000
        $maxAllowedDiscount = max(0, $baseAmount - 10000);
        $discount = min($discount, $maxAllowedDiscount);

        return [
            'valid' => true,
            'code' => $promo['code'],
            'discount' => $discount,
            'final_amount' => max(10000, $baseAmount - $discount),
            'message' => null,
        ];
    }
}
