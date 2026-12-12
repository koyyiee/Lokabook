<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\Booking;
use App\Models\SupportMessage;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;
use Inertia\Response;

class SupportController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Support/Contact');
    }

    public function chatHistory(Request $request): JsonResponse
    {
        $sessionId = $request->session()->getId();
        $user = $request->user();

        $messages = SupportMessage::where('session_id', $sessionId)
            ->orderBy('id')
            ->get()
            ->map(fn (SupportMessage $msg) => [
                'id' => $msg->id,
                'sender' => $msg->sender,
                'message' => $msg->message,
                'quickActions' => $msg->quick_actions ?? [],
                'time' => $msg->created_at?->format('H:i'),
            ]);

        if ($messages->isEmpty()) {
            $greeting = $user
                ? "Halo **{$user->name}**! Saya asisten **Loka Service** dari LokaBook. Ada yang bisa saya bantu seputar hotel, tiket pesawat, kereta KAI/Whoosh, promo, atau status pesanan Anda?"
                : 'Halo! Saya asisten **Loka Service** dari LokaBook. Silakan tanyakan apa saja seputar pemesanan hotel, tiket transportasi, promo diskon, pembayaran Midtrans, atau cek pesanan Anda!';

            $welcome = SupportMessage::create([
                'session_id' => $sessionId,
                'user_id' => $user?->id,
                'sender' => 'agent',
                'message' => $greeting,
                'quick_actions' => [
                    ['label' => 'Rekomendasi Hotel', 'prompt' => 'Bagaimana cara mencari hotel terbaik di LokaBook?'],
                    ['label' => 'Promo & Kode Diskon', 'prompt' => 'Apa saja promo dan kode diskon yang tersedia saat ini?'],
                    ['label' => 'Cek Status Pesanan', 'prompt' => 'Cek status pesanan terbaru saya'],
                    ['label' => 'Pembayaran Midtrans', 'prompt' => 'Metode pembayaran apa saja yang didukung di LokaBook?'],
                ],
            ]);

            $messages = collect([[
                'id' => $welcome->id,
                'sender' => $welcome->sender,
                'message' => $welcome->message,
                'quickActions' => $welcome->quick_actions ?? [],
                'time' => $welcome->created_at?->format('H:i'),
            ]]);
        }

        return response()->json([
            'messages' => $messages->values(),
        ]);
    }

    public function sendMessage(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'message' => ['required', 'string', 'max:1500'],
        ]);

        $sessionId = $request->session()->getId();
        $user = $request->user();
        $text = trim($validated['message']);

        // Load recent prior conversation context before appending the new user message
        $priorMessages = SupportMessage::where('session_id', $sessionId)
            ->orderByDesc('id')
            ->take(10)
            ->get()
            ->reverse()
            ->values();

        $userMsg = SupportMessage::create([
            'session_id' => $sessionId,
            'user_id' => $user?->id,
            'sender' => 'user',
            'message' => $text,
        ]);

        $rawReply = $this->generateGeminiReply($text, $priorMessages, $user);
        $replyText = $this->sanitizeReply($rawReply);
        $quickActions = $this->inferQuickActions($text.' '.$replyText, $user !== null);

        $agentMsg = SupportMessage::create([
            'session_id' => $sessionId,
            'user_id' => $user?->id,
            'sender' => 'agent',
            'message' => $replyText,
            'quick_actions' => $quickActions,
        ]);

        return response()->json([
            'userMessage' => [
                'id' => $userMsg->id,
                'sender' => 'user',
                'message' => $userMsg->message,
                'quickActions' => [],
                'time' => $userMsg->created_at?->format('H:i'),
            ],
            'agentMessage' => [
                'id' => $agentMsg->id,
                'sender' => 'agent',
                'message' => $agentMsg->message,
                'quickActions' => $agentMsg->quick_actions ?? [],
                'time' => $agentMsg->created_at?->format('H:i'),
            ],
        ]);
    }

    public function resetChat(Request $request): JsonResponse
    {
        SupportMessage::where('session_id', $request->session()->getId())->delete();

        return $this->chatHistory($request);
    }

    /**
     * Calls Google Gemini generateContent with grounded LokaBook instructions and user booking context.
     *
     * @param \Illuminate\Support\Collection<int, SupportMessage> $priorMessages
     */
    private function generateGeminiReply(string $userText, $priorMessages, ?\App\Models\User $user): string
    {
        $apiKey = (string) config('services.gemini.api_key');
        $model = (string) config('services.gemini.model', 'gemini-3.5-flash-lite');

        if ($apiKey === '') {
            return 'Maaf, layanan **Loka Service** belum dikonfigurasi. Silakan hubungi tim kami lewat email **loka@lokabook.id**.';
        }

        $systemPrompt = $this->buildSystemInstruction($user);

        $contents = [];
        foreach ($priorMessages as $msg) {
            $contents[] = [
                'role' => $msg->sender === 'user' ? 'user' : 'model',
                'parts' => [['text' => (string) $msg->message]],
            ];
        }
        $contents[] = [
            'role' => 'user',
            'parts' => [['text' => $userText]],
        ];

        try {
            $endpoint = sprintf(
                'https://generativelanguage.googleapis.com/v1beta/models/%s:generateContent?key=%s',
                urlencode($model),
                urlencode($apiKey)
            );

            $response = Http::timeout(20)
                ->acceptJson()
                ->post($endpoint, [
                    'systemInstruction' => [
                        'parts' => [['text' => $systemPrompt]],
                    ],
                    'contents' => $contents,
                    'generationConfig' => [
                        'temperature' => 0.6,
                        'maxOutputTokens' => 500,
                    ],
                ]);

            if ($response->successful()) {
                $parts = $response->json('candidates.0.content.parts', []);
                $reply = collect($parts)
                    ->pluck('text')
                    ->filter(fn ($t) => is_string($t) && trim($t) !== '')
                    ->implode("\n");

                if ($reply !== '') {
                    return trim($reply);
                }
            }

            Log::warning('Gemini Live Chat non-200 response', [
                'status' => $response->status(),
                'body' => mb_substr($response->body(), 0, 500),
            ]);
        } catch (\Throwable $e) {
            Log::warning('Gemini Live Chat exception: '.$e->getMessage());
        }

        return 'Maaf, **Loka Service** sedang sibuk sesaat. Silakan coba kirim pesan lagi atau hubungi kami melalui email **loka@lokabook.id** (Senin - Jumat, 08.00 - 17.00 WIB).';
    }

    private function buildSystemInstruction(?\App\Models\User $user): string
    {
        $bookingSummary = 'Pengguna belum masuk ke akun (pengunjung tamu). Arahkan dengan ramah untuk masuk ke akun melalui halaman Masuk atau membuka halaman Cek Pesanan memakai tombol di bawah chat.';

        if ($user) {
            $bookings = Booking::where('user_id', $user->id)
                ->latest()
                ->take(5)
                ->get(['partner_booking_id', 'booking_type', 'booking_status', 'payment_status', 'total_sell_amount', 'created_at']);

            if ($bookings->isEmpty()) {
                $bookingSummary = "Pengguna masuk sebagai {$user->name} ({$user->email}), saldo LokaPoin: ".($user->loyalty_points ?? 0).'. Belum memiliki riwayat transaksi di LokaBook.';
            } else {
                $lines = $bookings->map(function (Booking $b) {
                    $amount = number_format((int) $b->total_sell_amount, 0, ',', '.');
                    return "- {$b->partner_booking_id} ({$b->booking_type}): status={$b->booking_status}, bayar={$b->payment_status}, total=Rp {$amount}";
                })->implode("\n");

                $bookingSummary = "Pengguna masuk sebagai {$user->name} ({$user->email}), saldo LokaPoin: ".($user->loyalty_points ?? 0).". Daftar pesanan terbaru:\n{$lines}";
            }
        }

        return <<<PROMPT
Kamu adalah asisten **Loka Service**, layanan Customer Service resmi untuk platform travel Indonesia **LokaBook**.

Aturan & Fakta LokaBook (PATUHI DENGAN KETAT):
1. Jawab selalu dalam Bahasa Indonesia yang ramah, ringkas, jelas, dan natural layaknya agen Customer Service profesional (maksimal 2-4 kalimat atau daftar poin singkat). Gunakan **tebal** secukupnya; jangan membuat tabel markdown.
2. DILARANG KERAS menulis path URL teknis atau tanda garis miring rute web (seperti `/bookings`, `/login`, `/hotels`, `/transports`, `/hubungi-kami`) maupun tanda backtick (`) di dalam jawaban. Sebutkan saja nama menu atau halamannya secara alami (misalnya "halaman Cek Pesanan", "halaman Masuk", "menu Hotel", "menu Tiket Pesawat", "halaman Cara Hubungi Kami"), karena tombol tautan langsung sudah muncul otomatis di bawah chat.
3. Layanan resmi LokaBook yang bisa dipesan:
   - Menu Hotel (LokaStay)
   - Menu Tiket Pesawat domestik
   - Menu Kereta Api KAI
   - Menu Kereta Cepat Whoosh
   - Menu Bus & Travel
   - Menu Antar Jemput Bandara
   - Menu Rental Mobil
4. Keunggulan nyata LokaBook: bisa memilih kursi pesawat, gerbong kereta, bus, serta tipe kamar hotel secara langsung; pembayaran resmi Midtrans (QRIS, Virtual Account BCA, Mandiri, BNI, BRI, dompet digital, dan kartu); E-Voucher PDF instan; pengumpulan LokaPoin; pembatalan mandiri untuk pesanan Bisa Refund di halaman Cek Pesanan; serta aplikasi bisa di-install (PWA) lewat tombol Unduh Aplikasi.
5. Kontak resmi yang boleh disebut HANYA:
   - Email: loka@lokabook.id
   - Kantor: Gedung Pusat LokaBook, Jl. Nusantara No. 88, Jakarta, Indonesia
   - Jam operasional: Senin - Jumat, pukul 08.00 - 17.00 WIB
   - Halaman: Cara Hubungi Kami
   DILARANG KERAS mencantumkan atau mengarang nomor telepon atau WhatsApp apa pun.
6. Promo aktif resmi LokaBook (otomatis terpasang atau bisa dimasukkan di halaman Checkout):
   - LOKASTAY15: Diskon 15% Hotel (maks. Rp 200.000)
   - LOKAFLY12: Diskon 12% Tiket Pesawat (maks. Rp 150.000)
   - LOKAKAI15: Diskon 15% Kereta Api KAI (maks. Rp 75.000)
   - WHOOSH20: Flash Sale 20% Kereta Cepat Whoosh (maks. Rp 60.000)
   - LOKABUS15: Diskon 15% Bus & Travel (maks. Rp 50.000)
   - SHUTTLE20: Diskon 20% Antar Jemput Bandara (maks. Rp 40.000)
   - LOKACAR15: Diskon 15% Rental Mobil (maks. Rp 100.000)
   - LOKAMID10: Diskon 10% semua layanan + bonus 2x LokaPoin via Midtrans (maks. Rp 80.000)
7. Jangan pernah mengarang kode booking, tarif pasti di luar data yang diberikan, atau kebijakan yang tidak ada.
8. Konteks akun saat ini:
{$bookingSummary}
PROMPT;
    }

    /**
     * Strips technical developer route paths (e.g. (`/bookings`), `/login`) and stray backticks from AI output.
     */
    private function sanitizeReply(string $reply): string
    {
        // Remove parenthetical URL path hints such as (`/bookings`) or (/transports?type=FLIGHT)
        $cleaned = preg_replace('/\s*\(\s*`?\/[a-z0-9\-_\/?=&%]*`?\s*\)/i', '', $reply) ?? $reply;
        // Remove any remaining backticked or standalone app route tokens while keeping normal dates/ratios intact
        $cleaned = preg_replace('/`\/[a-z0-9\-_\/?=&%]*`/i', '', $cleaned) ?? $cleaned;
        $cleaned = preg_replace('/(?<!\w)\/(?:bookings|login|register|hotels|transports|hubungi-kami|checkout|partners|profile|saved-passengers|admin)(?:\?[a-z0-9_=&%-]*)?\b/i', '', $cleaned) ?? $cleaned;
        // Remove stray backticks if any
        $cleaned = str_replace('`', '', $cleaned);
        // Normalize extra horizontal spaces before punctuation or between words per line
        $cleaned = preg_replace('/[ \t]{2,}/', ' ', $cleaned) ?? $cleaned;
        $cleaned = preg_replace('/ +([.,!?])/', '$1', $cleaned) ?? $cleaned;

        return trim($cleaned);
    }

    /**
     * Suggests clean deep-link buttons matching the conversation topic.
     *
     * @return array<int, array<string, string>>
     */
    private function inferQuickActions(string $combinedText, bool $isAuthenticated): array
    {
        $lower = mb_strtolower($combinedText);
        $actions = [];

        if (!$isAuthenticated && (str_contains($lower, 'masuk') || str_contains($lower, 'login') || str_contains($lower, 'pesanan') || str_contains($lower, 'booking'))) {
            $actions[] = ['label' => 'Masuk Akun', 'href' => '/login'];
        }
        if (str_contains($lower, 'hotel') || str_contains($lower, 'menginap') || str_contains($lower, 'kamar') || str_contains($lower, 'lokastay')) {
            $actions[] = ['label' => 'Cari Hotel', 'href' => '/hotels'];
        }
        if (str_contains($lower, 'pesawat') || str_contains($lower, 'terbang') || str_contains($lower, 'bandara') || str_contains($lower, 'lokafly')) {
            $actions[] = ['label' => 'Tiket Pesawat', 'href' => '/transports?type=FLIGHT'];
        }
        if (str_contains($lower, 'kereta') || str_contains($lower, 'kai') || str_contains($lower, 'lokakai')) {
            $actions[] = ['label' => 'Kereta Api KAI', 'href' => '/transports?type=TRAIN'];
        }
        if (str_contains($lower, 'whoosh')) {
            $actions[] = ['label' => 'Tiket Whoosh', 'href' => '/transports?type=WHOOSH'];
        }
        if (str_contains($lower, 'pesanan') || str_contains($lower, 'booking') || str_contains($lower, 'voucher') || str_contains($lower, 'refund') || str_contains($lower, 'batal') || str_contains($lower, 'bayar')) {
            $actions[] = ['label' => 'Cek Pesanan', 'href' => '/bookings'];
        }
        if (str_contains($lower, 'email') || str_contains($lower, 'hubungi') || str_contains($lower, 'loka@lokabook.id')) {
            $actions[] = ['label' => 'Cara Hubungi Kami', 'href' => '/hubungi-kami'];
        }

        if ($actions === []) {
            return [
                ['label' => 'Cari Hotel', 'href' => '/hotels'],
                ['label' => 'Cari Transportasi', 'href' => '/transports?type=FLIGHT'],
                ['label' => 'Cek Pesanan', 'href' => '/bookings'],
            ];
        }

        return array_slice($actions, 0, 3);
    }
}
