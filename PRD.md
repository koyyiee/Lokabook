# Product Requirements Document (PRD) — LokaBook OTA Platform

## 1. Executive Summary
**LokaBook** adalah platform *Online Travel Agent* (OTA) berbasis web yang dibangun menggunakan **Laravel 11/12**, **Inertia.js (React + TypeScript)**, dan komponen penuh **shadcn/ui** (`npx shadcn@latest add --all`) dengan tema visual **Biru-Putih (Traveloka Aesthetic)**. Aplikasi ini menyediakan layanan pemesanan satu pintu untuk:
1. **Akomodasi (Hotel, Resort, Villa, Apartment)** — Terintegrasi langsung secara *real-time* dengan **Traveloka Affiliate Partner Network (LOKA API v2.5.0)**.
2. **Tiket Pesawat & Kereta Api** — Menggunakan *Internal Ticketing & Seat Engine* dengan arsitektur *Service Pattern* yang seragam, dilengkapi pemilihan kursi interaktif per gerbong/kabin.
3. **Payment Gateway Mandiri** — Terintegrasi penuh dengan **Crave Pay (`pay.craveservices.my.id`)** menggunakan skema Server-to-Server Invoice Creation (`303 Redirect` & JS Popup) serta verifikasi Webhook HMAC-SHA256.

---

## 2. Arsitektur Integrasi Eksternal

### 2.1. Traveloka LOKA API v2.5.0 (Modul Hotel)
* **Base URL Staging:** `https://api.staging-travelokapartnersnetwork.com/v2`
* **Base URL Production:** `https://api.travelokapartnersnetwork.com/v2`
* **Auth URL Staging:** `https://auth-api.afc.staging-traveloka.com`
* **Endpoint Utama:**
  * `POST /oauth/accesstoken`: Mengambil token OAuth (`client_id` & `client_secret` via `application/x-www-form-urlencoded`). Masa aktif 60 menit; wajib di-cache di Redis selama 55 menit (3300 detik).
  * `GET /discovery/getGeo`: Autocomplete pencarian kota/wilayah untuk mendapatkan `geoId`.
  * `POST /discovery/getRates`: Pencarian ketersediaan dan harga hotel berdasarkan `geoId`, tanggal menginap, jumlah tamu/anak (`childrenAges`), filter bintang (`starRating`), rentang harga (`priceRange`), tipe sarapan (`BF`/`RO`), dan pengurutan (`PRICE`, `REVIEW`, `POPULARITY`).
  * `GET /properties/content/hotel` & `GET /properties/content/room`: Mengambil detail properti, foto, fasilitas, ukuran kamar (`SQUARE_METER`), dan tipe kasur (`bedArrangement`).
  * `POST /properties/checkRate`: Validasi ketersediaan kamar (`Rates Available` vs `Rates Sold Out`) dan penguncian harga (`rateKey`) sesaat sebelum membuat tagihan Crave Pay.
  * `POST /bookings/booking/create`: Eksekusi pembuatan reservasi hotel setelah pembayaran Crave Pay berstatus `PAID` (menggunakan `userPayment: DUMMY_TESTING` pada staging).
  * `GET /bookings`, `GET /bookings/detail`, & `POST /bookings/cancellation/submit`: Manajemen riwayat pesanan, detail `itineraryId`, dan pembatalan pesanan (`refund`).

### 2.2. Crave Pay Payment Gateway (`pay.craveservices.my.id`)
* **API Endpoint:** `POST https://crave-payment-services-57oz.vercel.app/api/v2/invoices`
* **Status Check Endpoint:** `GET https://crave-payment-services-57oz.vercel.app/api/v2/invoices/:id`
* **Kredensial Lingkungan Testing:**
  * `CRAVEPAY_SECRET_KEY`: `pgk_test_Ui3Mi3EREryz_LcuoBHG9rSFzz-mQYXa52KGRnn5ls` (Hanya di Server `.env`)
  * `CRAVEPAY_CLIENT_KEY`: `pgk_pub_test_LnsQNSSpR1VaZIb_9JlIhQ` (Untuk Popup Checkout Frontend)
* **Alur Pembayaran:**
  1. Pelanggan klik tombol "Bayar" di halaman Checkout.
  2. Server mengambil nominal asli `total_sell_amount` dari database lokal berdasarkan `partner_booking_id` (dilarang mengambil nominal dari request browser).
  3. Server menembak `POST /api/v2/invoices` ke Crave Pay dengan header `Authorization: Bearer CRAVEPAY_SECRET_KEY` dan body `{ order_id, amount }`.
  4. Server menyimpan `token` dan `redirect_url`, lalu mengarahkan pengguna via HTTP `303 Redirect` (`Inertia::location($redirect_url)`) ke halaman bayar Crave Pay.
  5. Saat pembayaran lunas, Crave Pay memanggil `POST /api/webhooks/crave-pay`.
  6. Server memverifikasi header `X-CravePay-Signature` (`t` dan `v1`) menggunakan HMAC-SHA256 (`CRAVEPAY_WEBHOOK_SECRET`), memastikan `abs(now - t) < 300` detik, memeriksa idempotensi `event.id`, menandai pesanan `PAID`, dan men-trigger Queue Job untuk menembak `POST /bookings/booking/create` ke Traveloka.

---

## 3. Spesifikasi Fitur Fungsional
1. **Multi-Product Search Engine Widget:** Tab interaktif untuk mencari Hotel, Tiket Pesawat, dan Tiket Kereta Api.
2. **Advanced Filtering & Cursor Pagination:** Filter bintang, harga, fasilitas, sarapan, dan *Free Cancellation* dengan *infinite scroll* / *load more* berbasis `nextCursor`.
3. **Interactive Seat & Room Selector:**
   * Pemilihan nomor kursi dan gerbong/kabin secara visual untuk Kereta Api & Pesawat.
   * Pemilihan tipe kasur dan `specialRequest` untuk Hotel.
4. **Saved Passengers (Quick Pick):** Penyimpanan data penumpang (`MR`/`MRS`/`MISS`, Nama Depan & Belakang, KTP/Paspor) untuk pengisian form checkout 1-klik.
5. **Smart Trip Timeline (My Itinerary):** Penggabungan otomatis tiket transportasi dan voucher hotel dalam satu tampilan linimasa perjalanan.
6. **E-Voucher & E-Ticket PDF + QR Code:** Generasi dokumen PDF otomatis setelah status `ISSUED`.

---

## 4. Skema Database Utama
* `users`: Data akun pengguna dan saldo poin loyalitas (`loyalty_points`).
* `saved_passengers`: Daftar tamu/penumpang tersimpan milik user.
* `bookings`: Tabel transaksi utama (`id`, `user_id`, `partner_booking_id`, `booking_type` [HOTEL/FLIGHT/TRAIN], `external_booking_id`, `itinerary_id`, `booking_status` [PENDING/BOOKED/ISSUED/CANCELLED/FAILED], `payment_status` [UNPAID/PAID/REFUNDED], `cravepay_token`, `cravepay_redirect_url`, `cravepay_event_id`, `total_sell_amount`, `total_net_amount`, `currency`, `special_request`).
* `booking_hotels`: Detail reservasi hotel (`booking_id`, `property_id`, `property_name`, `room_id`, `room_name`, `rate_key`, `check_in_date`, `check_out_date`, `num_rooms`, `num_adults`, `num_children`, `children_ages_json`, `meal_type`, `is_refundable`, `cancellation_policy_json`, `cancellation_id`).
* `booking_guests`: Daftar tamu per kamar/tiket (`booking_id`, `title`, `first_name`, `last_name`, `id_type`, `id_number`, `email`, `Seat_number`).
* `transport_routes`, `transport_schedules`, & `transport_seats`: Master data bandara/stasiun, jadwal keberangkatan, dan ketersediaan kursi kereta/pesawat.
