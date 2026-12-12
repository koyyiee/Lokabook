# Phased Sprint Plan & Deliverable Checklist (sprint.md)

Pengembangan **LokaBook** dibagi menjadi **5 Phase (Sprint)** terstruktur agar setiap modul dapat diuji secara bertahap dari fondasi hingga siap rilis.

---

## Phase 1: Foundation, Theme Setup & Database Architecture
**Goal:** Lingkungan Laravel + Inertia React TS siap pakai dengan seluruh komponen `shadcn/ui` terinstal dan struktur database terbentuk.

- [x] **Task 1.1:** Inisialisasi proyek Laravel 11/12 dengan starter kit Inertia.js (React + TypeScript) dan Tailwind CSS.
- [x] **Task 1.2:** Jalankan `npx shadcn@latest init` dan `npx shadcn@latest add --all` untuk menginstal seluruh komponen UI ke `resources/js/components/ui`.
- [x] **Task 1.3:** Konfigurasi `resources/css/app.css` dengan skema warna Biru-Putih Traveloka (`--primary: 199 98% 48%`, `--accent: 24 95% 53%`).
- [x] **Task 1.4:** Buat seluruh file *Database Migration* (`saved_passengers`, `bookings`, `booking_hotels`, `booking_guests`, `transport_routes`, `transport_schedules`, `transport_seats`).
- [x] **Task 1.5:** Buat komponen `MainLayout.tsx` (Navbar Biru-Putih responsif, menu "Cek Pesanan", "Saved Passengers", profil user, dan Footer).
- [x] **Deliverable Phase 1:** Aplikasi berjalan dengan *Landing Page* bertema Biru-Putih, autentikasi berfungsi, dan tabel database siap digunakan.

---

## Phase 2: Traveloka LOKA API Integration (Hotel Discovery & Content)
**Goal:** Pengguna dapat mencari kota, memfilter daftar hotel secara *real-time* dari API Traveloka, dan melihat detail kamar beserta harganya.

- [x] **Task 2.1:** Konfigurasi variabel `.env` dan `config/services.php` untuk kredensial Traveloka LOKA API Staging/Production.
- [x] **Task 2.2:** Bangun `TravelokaHotelService.php` dengan fitur `getAccessToken()` (di-cache 55 menit) dan penanganan otomatis untuk error HTTP 401/429.
- [x] **Task 2.3:** Buat endpoint internal `GET /api/hotels/geo` yang memanggil `/discovery/getGeo` dan hubungkan dengan komponen `Command` (Autocomplete) di Search Widget.
- [x] **Task 2.4:** Bangun halaman Hasil Pencarian Hotel (`Pages/Hotels/Index.tsx`) yang memanggil `POST /discovery/getRates`. Implementasikan sidebar filter `shadcn/ui` (`Slider` harga, `Checkbox` bintang 1–5, tipe makan `BF`/`RO`, `Select` sorting `PRICE`/`POPULARITY`/`REVIEW`, dan pagination berbasis `nextCursor`).
- [x] **Task 2.5:** Bangun halaman Detail Hotel (`Pages/Hotels/Show.tsx`) yang menggabungkan data `/properties/content/hotel`, `/properties/content/room`, dan `/properties/:getRates` (menampilkan `Carousel` foto, fasilitas, `bedArrangement`, ukuran kamar, dan badge `Refundable`).
- [x] **Deliverable Phase 2:** Alur pencarian hingga pemilihan kamar hotel dari Traveloka API berfungsi penuh dengan UI `shadcn/ui`.

---

## Phase 3: Flight & Train Ticketing Engine + Interactive Seat Selector
**Goal:** Pengguna dapat mencari jadwal Pesawat & Kereta Api serta memilih kursi secara interaktif.

- [x] **Task 3.1:** Buat *Seeder* untuk daftar Stasiun Kereta Api (KAI) dan Bandara domestik beserta jadwal harian dan kuota kursi per gerbong/kabin.
- [x] **Task 3.2:** Bangun tab pencarian Pesawat & Kereta Api di Hero Widget (mendukung pencarian *One-Way* & *Round-Trip*, filter kelas Ekonomi/Bisnis/Eksekutif).
- [x] **Task 3.3:** Bangun halaman hasil pencarian jadwal transportasi (`Pages/Transports/Index.tsx`) lengkap dengan timeline durasi perjalanan dan rincian harga.
- [x] **Task 3.4:** Bangun komponen **Interactive Seat Selector** (`Components/Transport/SeatMapModal.tsx`) menggunakan `Dialog`, `Tabs` (pindah gerbong), dan `Tooltip` untuk memilih kursi kosong.
- [x] **Deliverable Phase 3:** Modul pemesanan tiket Pesawat & Kereta Api beserta pemilihan kursi interaktif berjalan mulus.

---

## Phase 4: Checkout Flow & Crave Pay Payment Gateway Integration
**Goal:** Menyelesaikan alur pemesanan terpadu, penguncian harga, pembayaran via Crave Pay (`pay.craveservices.my.id`), dan verifikasi Webhook.

- [x] **Task 4.1:** Bangun fitur CRUD **Saved Passengers** di profil user dan integrasikan fitur *Quick-Pick Dropdown* di halaman Checkout (`Pages/Checkout/Show.tsx`).
- [x] **Task 4.2:** Implementasikan pemanggilan `POST /properties/checkRate` di backend saat user masuk ke tahap pembayaran untuk memvalidasi `rateKey` dan memastikan status `"Rates Available"`.
- [x] **Task 4.3:** Bangun `CravePayService.php` (`createInvoice` & `getInvoiceStatus`) menggunakan `CRAVEPAY_SECRET_KEY` (`pgk_test_...`).
- [x] **Task 4.4:** Buat route `POST /api/checkout` yang menyimpan pesanan berstatus `UNPAID`, membuat tagihan ke `https://crave-payment-services-57oz.vercel.app/api/v2/invoices`, dan mengarahkan user (HTTP 303 / `Inertia::location`) ke `redirect_url` Crave Pay (serta opsi JS Popup dengan `CRAVEPAY_CLIENT_KEY`).
- [x] **Task 4.5:** Bangun `CravePayWebhookController` (`POST /api/webhooks/crave-pay`), kecualikan dari CSRF middleware, terapkan validasi HMAC-SHA256 `X-CravePay-Signature` + *freshness check* (< 300s) + *idempotency check* (`event.id`).
- [x] **Task 4.6:** Buat `IssueTravelokaBookingJob` yang dipicu saat webhook `invoice.paid` masuk untuk menembak `POST /bookings/booking/create` ke Traveloka dan mengubah status pesanan menjadi `ISSUED`.
- [x] **Deliverable Phase 4:** Pembayaran end-to-end dengan Crave Pay berhasil mengubah status transaksi secara otomatis dan menerbitkan booking di sistem Traveloka.

---

## Phase 5: Post-Booking, Cancellation, E-Voucher PDF & Smart Itinerary
**Goal:** Pengguna dapat mengelola tiket/voucher yang sudah terbit, mengunduh PDF, melihat linimasa perjalanan, dan mengajukan pembatalan.

- [x] **Task 5.1:** Bangun halaman **My Bookings & Smart Trip Timeline** (`Pages/Bookings/Index.tsx`) yang menyinkronkan data lokal dengan `GET /bookings/detail` dari Traveloka.
- [x] **Task 5.2:** Buat generator **E-Voucher Hotel & E-Ticket Transportasi (PDF)** menggunakan `barryvdh/laravel-dompdf` lengkap dengan QR Code, `itineraryId`, `checkInInstruction`, dan `importantNotice`.
- [x] **Task 5.3:** Implementasikan fitur **Cancel Booking** menggunakan `AlertDialog` shadcn yang menembak `POST /bookings/cancellation/submit` ke Traveloka (khusus pesanan dengan `isRefundable == true`).
- [x] **Task 5.4:** Bangun Dashboard Admin untuk memantau log transaksi Crave Pay, status booking Traveloka, dan manajemen promo/jadwal.
- [x] **Deliverable Phase 5:** Aplikasi OTA LokaBook siap digunakan secara penuh (*Production-Ready*).
