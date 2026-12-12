<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\Booking;
use finfo;
use Illuminate\Http\Response;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;

class PaymentProofService
{
    private const ALLOWED_MIME_EXTENSIONS = [
        'image/jpeg' => 'jpg',
        'image/png' => 'png',
        'image/webp' => 'webp',
        'application/pdf' => 'pdf',
    ];

    /**
     * Validate proof contents via magic bytes (independent of OS is_readable ACL quirks) and store securely.
     *
     * @throws ValidationException
     */
    public function storeUploadedProof(UploadedFile $file, ?string $previousPath = null): string
    {
        $sourcePath = $file->getRealPath() ?: $file->getPathname();
        $contents = @file_get_contents($sourcePath);
        if ($contents === false || $contents === '') {
            throw ValidationException::withMessages([
                'payment_proof' => 'File bukti pembayaran tidak dapat dibaca. Silakan pilih ulang file.',
            ]);
        }

        if (strlen($contents) > 5 * 1024 * 1024) {
            throw ValidationException::withMessages([
                'payment_proof' => 'Ukuran maksimal file bukti pembayaran adalah 5 MB.',
            ]);
        }

        $detectedMime = (new finfo(FILEINFO_MIME_TYPE))->buffer($contents) ?: '';
        if (!isset(self::ALLOWED_MIME_EXTENSIONS[$detectedMime])) {
            throw ValidationException::withMessages([
                'payment_proof' => 'Format file harus berupa foto JPG, PNG, WEBP, atau dokumen PDF yang valid.',
            ]);
        }

        if ($previousPath && Storage::disk('local')->exists($previousPath)) {
            Storage::disk('local')->delete($previousPath);
        }

        $ext = self::ALLOWED_MIME_EXTENSIONS[$detectedMime];
        $targetPath = 'payment-proofs/' . date('YmdHis') . '_' . bin2hex(random_bytes(8)) . '.' . $ext;
        Storage::disk('local')->put($targetPath, $contents);

        return $targetPath;
    }

    /**
     * Stream an uploaded payment proof inline with verified MIME headers.
     */
    public function buildInlineResponse(Booking $booking): Response
    {
        $path = $booking->payment_proof_path;
        if (!$path || !Storage::disk('local')->exists($path)) {
            abort(404, 'File bukti pembayaran tidak ditemukan.');
        }

        $bytes = Storage::disk('local')->get($path);
        if ($bytes === null || $bytes === false) {
            abort(404, 'File bukti pembayaran tidak dapat dimuat.');
        }

        $mime = (new finfo(FILEINFO_MIME_TYPE))->buffer($bytes) ?: 'application/octet-stream';

        return response($bytes, 200)
            ->header('Content-Type', $mime)
            ->header('Content-Disposition', 'inline; filename="' . basename($path) . '"')
            ->header('Cache-Control', 'private, max-age=300');
    }
}
