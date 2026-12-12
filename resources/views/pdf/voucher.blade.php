<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>E-Voucher LokaBook - {{ $booking->partner_booking_id }}</title>
    <style>
        @page {
            margin: 24px;
        }
        body {
            font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
            color: #1e293b;
            font-size: 11px;
            line-height: 1.4;
            background: #ffffff;
            margin: 0;
            padding: 0;
        }
        .header-table {
            width: 100%;
            border-bottom: 2px solid #0194F3;
            padding-bottom: 12px;
            margin-bottom: 16px;
        }
        .brand-title {
            font-size: 22px;
            font-weight: bold;
            color: #0f172a;
        }
        .brand-title span {
            color: #0194F3;
        }
        .badge-partner {
            background-color: #E8F6FF;
            color: #0194F3;
            font-size: 9px;
            font-weight: bold;
            padding: 3px 8px;
            border-radius: 4px;
            display: inline-block;
            margin-top: 4px;
        }
        .voucher-title {
            font-size: 15px;
            font-weight: bold;
            color: #0070BA;
            text-align: right;
            text-transform: uppercase;
        }
        .meta-box {
            background-color: #f8fafc;
            border: 1px solid #e2e8f0;
            border-radius: 6px;
            padding: 10px;
            margin-bottom: 16px;
        }
        .meta-table {
            width: 100%;
        }
        .meta-label {
            color: #64748b;
            font-size: 10px;
            text-transform: uppercase;
            font-weight: bold;
        }
        .meta-value {
            color: #0f172a;
            font-size: 12px;
            font-weight: bold;
        }
        .badge-status {
            background-color: #dcfce7;
            color: #15803d;
            font-size: 10px;
            font-weight: bold;
            padding: 3px 10px;
            border-radius: 12px;
            display: inline-block;
        }
        .section-title {
            font-size: 13px;
            font-weight: bold;
            color: #0f172a;
            border-left: 3px solid #0194F3;
            padding-left: 8px;
            margin-top: 14px;
            margin-bottom: 8px;
        }
        .data-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 12px;
        }
        .data-table th {
            background-color: #f1f5f9;
            color: #475569;
            text-align: left;
            padding: 7px 10px;
            font-size: 10px;
            border: 1px solid #e2e8f0;
        }
        .data-table td {
            padding: 8px 10px;
            border: 1px solid #e2e8f0;
            font-size: 11px;
        }
        .notice-box {
            background-color: #fffbeb;
            border: 1px solid #fde68a;
            border-radius: 6px;
            padding: 10px;
            margin-top: 14px;
            color: #92400e;
            font-size: 10px;
            line-height: 1.5;
        }
        .footer {
            margin-top: 24px;
            border-top: 1px solid #e2e8f0;
            padding-top: 12px;
            text-align: center;
            font-size: 9px;
            color: #94a3b8;
        }
        .qr-placeholder {
            width: 80px;
            height: 80px;
            background-color: #f8fafc;
            border: 1px solid #cbd5e1;
            text-align: center;
            padding-top: 15px;
            font-size: 8px;
            font-weight: bold;
            color: #64748b;
        }
    </style>
</head>
<body>

    <!-- Header Section -->
    <table class="header-table">
        <tr>
            <td style="width: 60%;">
                <div class="brand-title">Loka<span>Book</span></div>
                <div class="badge-partner">OFFICIAL TRAVELOKA PARTNER NETWORK & CRAVE PAY SECURED</div>
            </td>
            <td style="width: 40%; text-align: right;">
                <div class="voucher-title">
                    @if($booking->booking_type === 'HOTEL')
                        E-VOUCHER HOTEL RESMI
                    @elseif($booking->booking_type === 'FLIGHT')
                        E-TIKET PENERBANGAN RESMI
                    @elseif($booking->booking_type === 'WHOOSH')
                        E-TIKET KERETA CEPAT WHOOSH
                    @else
                        E-TIKET KERETA API RESMI
                    @endif
                </div>
                <div style="font-size: 10px; color: #64748b; margin-top: 4px;">
                    Diterbitkan: {{ $booking->created_at->format('d M Y H:i') }} WIB
                </div>
            </td>
        </tr>
    </table>

    <!-- Meta Details Box -->
    <div class="meta-box">
        <table class="meta-table">
            <tr>
                <td style="width: 30%;">
                    <div class="meta-label">Kode Pesanan (Partner Booking ID)</div>
                    <div class="meta-value">{{ $booking->partner_booking_id }}</div>
                </td>
                <td style="width: 30%;">
                    <div class="meta-label">Nomor Itinerary Resmi</div>
                    <div class="meta-value" style="color: #0194F3;">{{ $booking->itinerary_id ?? 'ITN-' . strtoupper(bin2hex(random_bytes(4))) }}</div>
                </td>
                <td style="width: 25%;">
                    <div class="meta-label">Status Transaksi</div>
                    <div style="margin-top: 3px;">
                        <span class="badge-status">LUNAS / CONFIRMED</span>
                    </div>
                </td>
                <td style="width: 18%; text-align: right; vertical-align: middle;">
                    @php
                        $resolvedQrUri = $qrDataUri ?? app(\App\Services\QrCodeService::class)->toDataUri($booking->checkInQrPayload(), 5, 2);
                    @endphp
                    <div style="display: inline-block; padding: 4px; background: #ffffff; border: 1px solid #cbd5e1; border-radius: 6px; text-align: center;">
                        <img src="{{ $resolvedQrUri }}" alt="QR Check-In" width="76" height="76" style="display: block;" />
                        <div style="font-size: 7px; font-weight: bold; color: #0070BA; margin-top: 2px;">CHECK-IN QR</div>
                    </div>
                </td>
            </tr>
        </table>
    </div>

    <!-- Booking Details Content -->
    @if($booking->booking_type === 'HOTEL' && $booking->hotel)
        <div class="section-title">Detail Reservasi Hotel</div>
        <table class="data-table">
            <tr>
                <th style="width: 30%;">Nama Akomodasi</th>
                <td style="width: 70%; font-weight: bold; color: #0194F3;">{{ $booking->hotel->property_name }}</td>
            </tr>
            <tr>
                <th>Tipe Kamar</th>
                <td>{{ $booking->hotel->room_name }} ({{ $booking->hotel->meal_type === 'BF' ? 'Termasuk Sarapan' : 'Room Only' }})</td>
            </tr>
            <tr>
                <th>Waktu Menginap</th>
                <td>
                    <strong>Check-in:</strong> {{ $booking->hotel->check_in_date->format('d M Y') }} (Mulai 14:00 WIB) <br>
                    <strong>Check-out:</strong> {{ $booking->hotel->check_out_date->format('d M Y') }} (Maks. 12:00 WIB)
                </td>
            </tr>
            <tr>
                <th>Jumlah Kamar & Tamu</th>
                <td>{{ $booking->hotel->num_rooms }} Kamar, {{ $booking->hotel->num_adults }} Tamu Dewasa</td>
            </tr>
            <tr>
                <th>Kebijakan Refund</th>
                <td>{{ $booking->hotel->is_refundable ? 'Bisa Refund (Dapat Dibatalkan Sesuai Syarat)' : 'Non-Refundable (Tidak Dapat Dibatalkan)' }}</td>
            </tr>
        </table>

        <!-- Check-in Instruction -->
        <div class="notice-box">
            <strong>Petunjuk Check-in Resepsionis (CheckInInstruction):</strong><br>
            Tunjukkan E-Voucher ini beserta kartu identitas fisik resmi (KTP/Paspor) yang berlaku atas nama tamu saat tiba di meja resepsionis hotel. Deposit kamar dapat diminta sesuai kebijakan manajemen properti.
        </div>
    @else
        <div class="section-title">Detail Tiket Transportasi</div>
        <table class="data-table">
            <tr>
                <th style="width: 30%;">Jenis & Maskapai/Operator</th>
                <td style="width: 70%; font-weight: bold;">
                    @if($booking->booking_type === 'FLIGHT')
                        Pesawat Terbang
                    @elseif($booking->booking_type === 'WHOOSH')
                        Kereta Cepat Whoosh (KCIC)
                    @elseif($booking->booking_type === 'BUS')
                        Bus & Travel Resmi Partner
                    @elseif($booking->booking_type === 'SHUTTLE')
                        Antar Jemput Bandara
                    @elseif($booking->booking_type === 'CAR')
                        Rental Mobil LokaBook
                    @else
                        Kereta Api (KAI)
                    @endif
                    - {{ $booking->external_booking_id ?? 'LokaTransport' }}
                </td>
            </tr>
            <tr>
                <th>Nomor Kursi</th>
                <td style="font-weight: bold; color: #0194F3;">
                    {{ $booking->guests->first()->seat_number ?? '1A' }}
                </td>
            </tr>
            <tr>
                <th>Total Pembayaran</th>
                <td>Rp {{ number_format($booking->total_sell_amount, 0, ',', '.') }} (Midtrans Payment Gateway Verified)</td>
            </tr>
        </table>

        <div class="notice-box">
            <strong>Instruksi Boarding / Keberangkatan:</strong><br>
            Harap tiba di stasiun / bandara minimal 60 menit sebelum waktu keberangkatan untuk pencetakan boarding pass mandiri di mesin cetak tiket dengan memindai kode pesanan atau kode itinerary di atas.
        </div>
    @endif

    <!-- Guest Information -->
    <div class="section-title">Daftar Tamu / Penumpang Terdaftar</div>
    <table class="data-table">
        <thead>
            <tr>
                <th style="width: 10%;">No.</th>
                <th style="width: 45%;">Nama Lengkap</th>
                <th style="width: 25%;">Nomor Identitas</th>
                <th style="width: 20%;">Nomor Kursi</th>
            </tr>
        </thead>
        <tbody>
            @foreach($booking->guests as $index => $guest)
                <tr>
                    <td style="text-align: center;">{{ $index + 1 }}</td>
                    <td style="font-weight: bold;">{{ $guest->title }} {{ $guest->first_name }} {{ $guest->last_name }}</td>
                    <td>{{ $guest->id_type }}: {{ $guest->id_number ?? '-' }}</td>
                    <td style="font-weight: bold; color: #0194F3;">{{ $guest->seat_number ?? '-' }}</td>
                </tr>
            @endforeach
        </tbody>
    </table>

    @if($booking->special_request)
        <div style="font-size: 10px; color: #64748b; margin-top: 6px;">
            <em>Permintaan Khusus: {{ $booking->special_request }}</em>
        </div>
    @endif

    <!-- Important Notice -->
    <div style="margin-top: 14px; font-size: 9px; color: #64748b; line-height: 1.4;">
        <strong>Catatan Penting (Important Notice):</strong><br>
        1. E-Voucher ini sah dan diterbitkan secara digital tanpa memerlukan tanda tangan basah.<br>
        2. Perubahan jadwal atau pembatalan tunduk pada regulasi penyedia akomodasi/transportasi dan Traveloka Partner API v2.5.0.<br>
        3. Untuk bantuan darurat selama perjalanan, hubungi Customer Care LokaBook 24/7 di 021-29707600 atau cs@lokabook.travel.
    </div>

    <!-- Footer -->
    <div class="footer">
        Hak Cipta &copy; 2026 LokaBook OTA Platform. Didukung oleh Traveloka LOKA Partner Network dan Midtrans Payment Gateway.
    </div>

</body>
</html>
