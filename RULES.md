# Project Rules & Coding Guidelines (rules.md)

Dokumen ini adalah aturan wajib yang harus dipatuhi oleh setiap developer dan AI Agent saat menulis kode di repositori **LokaBook**.

## 1. Tech Stack & Arsitektur
* **Backend:** Laravel 11/12 (PHP 8.3+), menggunakan *Strict Types* (`declare(strict_types=1);`).
* **Frontend:** Inertia.js + React 18/19 + TypeScript + Tailwind CSS.
* **UI Component Library:** Wajib menggunakan komponen dari **`shadcn/ui`** (`@/components/ui/*`) yang telah diinstal via `npx shadcn@latest add --all`. Dilarang membuat komponen modal, dropdown, kalender, atau tab dari nol jika sudah tersedia di `shadcn/ui`.
* **Pattern Backend:** Gunakan **Service Pattern** (`app/Services/`) untuk seluruh komunikasi API eksternal dan logika bisnis kompleks. *Controller* hanya bertugas menerima request, memvalidasi via *FormRequest*, memanggil *Service*, dan mengembalikan respons Inertia/JSON.

## 2. Aturan Desain & Tema Visual (Biru-Putih Traveloka Theme)
* **Wajib Clean Light Mode Default:** Gunakan latar belakang putih bersih (`bg-white`) untuk kartu dan `bg-slate-50` untuk latar halaman utama agar memberikan kesan bersih dan terpercaya.
* **Palet Warna Utama:**
  * **Primary (Traveloka Blue):** `#0194F3` (`bg-[#0194F3]`, `text-[#0194F3]`, `border-[#0194F3]`). Gunakan untuk navigasi aktif, header, badge utama, dan ikon.
  * **Secondary (Soft Blue):** `#E8F6FF` (`bg-[#E8F6FF]`). Gunakan untuk highlight informasi, background badge fasilitas, dan hover state ringan.
  * **CTA Accent (Action Orange):** `#FF5E1F` (`bg-[#FF5E1F] hover:bg-[#e04f16] text-white`). Gunakan **HANYA** untuk tombol konversi utama: *"Cari Tiket/Hotel"*, *"Pilih Kamar"*, dan *"Bayar Sekarang"*.
* **Tipografi & Kerapian:** Gunakan font `Plus Jakarta Sans` atau `Inter`. Format mata uang wajib menggunakan standar Indonesia (`Rp 1.250.000` dengan `Intl.NumberFormat('id-ID')`).

## 3. Aturan Keamanan & Pembayaran (Crave Pay Rules)
* **Zero Client-Side Price Trust:** DILARANG KERAS mengambil nominal harga (`amount`) dari payload request frontend/browser saat membuat invoice pembayaran. Nominal wajib diambil dari kolom `total_sell_amount` di database setelah divalidasi oleh `POST /properties/checkRate` (untuk Hotel) atau harga jadwal dari tabel `transport_schedules`.
* **Keamanan Kredensial:**
  * `CRAVEPAY_SECRET_KEY` (`pgk_test_...` / `pgk_...`) hanya boleh dipanggil di sisi server melalui `config('services.cravepay.secret_key')`. Jangan pernah mengeksposnya ke props Inertia atau variabel `VITE_*`.
  * `CRAVEPAY_CLIENT_KEY` (`pgk_pub_test_...`) boleh diekspos ke frontend untuk kebutuhan Popup Checkout.
* **Verifikasi Webhook Ketat:**
  * Endpoint `/api/webhooks/crave-pay` wajib membaca *raw body* (`$request->getContent()`).
  * Wajib memvalidasi `X-CravePay-Signature` menggunakan `hash_hmac('sha256', "{$t}.{$rawBody}", $webhookSecret)` dan `hash_equals()`.
  * Tolak request jika selisih waktu `abs(time() - (int)$t) >= 300` detik (mencegah *replay attack*).
  * Wajib memeriksa kolom `cravepay_event_id` di database untuk menjamin *idempotency* (satu event tidak boleh memicu booking Traveloka dua kali).
  * Balas webhook dengan HTTP `200 OK` secepat mungkin, lalu jalankan pemanggilan `POST /bookings/booking/create` Traveloka di dalam **Laravel Queue Job** (`IssueTravelokaBookingJob`).

## 4. Aturan Integrasi Traveloka LOKA API v2.5.0
* **Token Caching:** Token dari `POST /oauth/accesstoken` berlaku 60 menit. Wajib disimpan di Cache (`Cache::remember('traveloka_oauth_token', 3300, ...)`) dan otomatis di-*refresh* jika menerima respons HTTP `401 Unauthorized`.
* **Pre-Booking Rate Check:** Sebelum mengarahkan user ke Crave Pay, sistem wajib memanggil `POST /properties/checkRate` dengan `rateKey` yang dipilih untuk memastikan statusnya `"Rates Available"`.
* **Error Mapping:** Tangkap semua error `AFI100` hingga `AFI742` serta `BookingsV2ErrorMessage` dari JSON Traveloka dan terjemahkan menjadi pesan Bahasa Indonesia yang ramah pengguna menggunakan komponen `Alert` atau `Sonner` (`toast.error()`) dari `shadcn/ui`.
