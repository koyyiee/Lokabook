<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>E-Ticket &amp; QR Check-In LokaBook - {{ $booking->partner_booking_id }}</title>
</head>
<body style="margin:0; padding:0; background-color:#f1f5f9; font-family:'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color:#0f172a;">
    <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background-color:#f1f5f9; padding:24px 12px;">
        <tr>
            <td align="center">
                <table role="presentation" cellpadding="0" cellspacing="0" width="600" style="max-width:600px; width:100%; background-color:#ffffff; border:1px solid #cbd5e1; border-radius:16px; overflow:hidden;">
                    <!-- Top Brand Header -->
                    <tr>
                        <td style="background-color:#0070ba; padding:22px 24px; color:#ffffff;">
                            <table role="presentation" cellpadding="0" cellspacing="0" width="100%">
                                <tr>
                                    <td style="vertical-align:middle;">
                                        <span style="font-size:22px; font-weight:800; letter-spacing:-0.4px; color:#ffffff;">LokaBook</span>
                                        <div style="font-size:12px; color:#dbeafe; margin-top:4px;">E-Ticket &amp; Kartu Check-In Resmi</div>
                                    </td>
                                    <td align="right" style="vertical-align:middle;">
                                        <span style="display:inline-block; background-color:#dcfce7; color:#166534; font-size:11px; font-weight:700; padding:5px 12px; border-radius:999px;">
                                            Tervalidasi Admin
                                        </span>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>

                    <!-- Greeting & Summary -->
                    <tr>
                        <td style="padding:24px;">
                            <p style="margin:0 0 10px 0; font-size:15px; font-weight:700; color:#0f172a;">
                                Halo {{ $booking->user?->name ?? ($booking->guests->first()?->first_name ?? 'Pelanggan LokaBook') }},
                            </p>
                            <p style="margin:0 0 18px 0; font-size:13px; line-height:1.6; color:#334155;">
                                Bukti pembayaran Midtrans Snap untuk pesanan <strong>{{ $booking->partner_booking_id }}</strong> telah diverifikasi oleh admin LokaBook. Gunakan QR Check-In di bawah ini saat melakukan check-in di lokasi atau mencetak boarding pass.
                            </p>

                            <!-- Primary Check-In QR Card -->
                            <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background-color:#e8f6ff; border:1px solid #bae6fd; border-radius:14px; margin-bottom:20px;">
                                <tr>
                                    <td align="center" style="padding:22px 16px;">
                                        <div style="font-size:12px; font-weight:800; color:#0070ba; text-transform:uppercase; letter-spacing:0.6px; margin-bottom:12px;">
                                            QR Code Check-In Resmi
                                        </div>
                                        <div style="display:inline-block; background-color:#ffffff; border:2px solid #0070ba; border-radius:12px; padding:10px;">
                                            <img
                                                src="{{ $message->embedData($qrPngBinary, $qrFilename, 'image/png') }}"
                                                alt="QR Code Check-In {{ $booking->partner_booking_id }}"
                                                width="180"
                                                height="180"
                                                style="display:block; width:180px; height:180px;"
                                            />
                                        </div>
                                        <div style="margin-top:12px; font-family:'Courier New', Courier, monospace; font-size:13px; font-weight:700; color:#0f172a; background-color:#ffffff; border:1px solid #cbd5e1; display:inline-block; padding:6px 14px; border-radius:8px;">
                                            {{ $checkInCode }}
                                        </div>
                                        <div style="margin-top:8px; font-size:11px; color:#334155;">
                                            Tunjukkan QR Code ini beserta kartu identitas (KTP/Paspor) saat check-in.
                                        </div>
                                    </td>
                                </tr>
                            </table>

                            <!-- Booking Metadata Table -->
                            <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border-collapse:collapse; margin-bottom:18px; font-size:13px;">
                                <tr>
                                    <td style="padding:9px 12px; background-color:#f8fafc; border:1px solid #e2e8f0; font-weight:700; color:#475569; width:42%;">Kode Pesanan</td>
                                    <td style="padding:9px 12px; border:1px solid #e2e8f0; font-family:'Courier New', Courier, monospace; font-weight:700; color:#0f172a;">{{ $booking->partner_booking_id }}</td>
                                </tr>
                                <tr>
                                    <td style="padding:9px 12px; background-color:#f8fafc; border:1px solid #e2e8f0; font-weight:700; color:#475569;">Nomor Itinerary</td>
                                    <td style="padding:9px 12px; border:1px solid #e2e8f0; font-family:'Courier New', Courier, monospace; font-weight:700; color:#0070ba;">{{ $booking->itinerary_id ?? '-' }}</td>
                                </tr>
                                <tr>
                                    <td style="padding:9px 12px; background-color:#f8fafc; border:1px solid #e2e8f0; font-weight:700; color:#475569;">Total Pembayaran</td>
                                    <td style="padding:9px 12px; border:1px solid #e2e8f0; font-weight:700; color:#0f172a;">Rp {{ number_format($booking->total_sell_amount, 0, ',', '.') }} (Lunas)</td>
                                </tr>
                                @if($booking->booking_type === 'HOTEL' && $booking->hotel)
                                    <tr>
                                        <td style="padding:9px 12px; background-color:#f8fafc; border:1px solid #e2e8f0; font-weight:700; color:#475569;">Akomodasi</td>
                                        <td style="padding:9px 12px; border:1px solid #e2e8f0; color:#0f172a;">
                                            <strong>{{ $booking->hotel->property_name }}</strong><br>
                                            <span style="font-size:12px; color:#475569;">{{ $booking->hotel->room_name }} ({{ $booking->hotel->meal_type === 'BF' ? 'Termasuk Sarapan' : 'Room Only' }})</span>
                                        </td>
                                    </tr>
                                    <tr>
                                        <td style="padding:9px 12px; background-color:#f8fafc; border:1px solid #e2e8f0; font-weight:700; color:#475569;">Jadwal Menginap</td>
                                        <td style="padding:9px 12px; border:1px solid #e2e8f0; color:#0f172a;">
                                            Check-in: {{ $booking->hotel->check_in_date->format('d M Y') }}<br>
                                            Check-out: {{ $booking->hotel->check_out_date->format('d M Y') }}
                                        </td>
                                    </tr>
                                @else
                                    @php
                                        $schedule = $booking->seats->first()?->schedule;
                                    @endphp
                                    <tr>
                                        <td style="padding:9px 12px; background-color:#f8fafc; border:1px solid #e2e8f0; font-weight:700; color:#475569;">Layanan Transportasi</td>
                                        <td style="padding:9px 12px; border:1px solid #e2e8f0; color:#0f172a;">
                                            <strong>{{ $schedule?->operator_name ?? $booking->booking_type }}</strong>
                                            @if($schedule)
                                                ({{ $schedule->transport_code }})<br>
                                                <span style="font-size:12px; color:#475569;">
                                                    {{ $schedule->route?->origin_city }} ({{ $schedule->route?->origin_code }}) ke {{ $schedule->route?->destination_city }} ({{ $schedule->route?->destination_code }})
                                                </span>
                                            @endif
                                        </td>
                                    </tr>
                                    <tr>
                                        <td style="padding:9px 12px; background-color:#f8fafc; border:1px solid #e2e8f0; font-weight:700; color:#475569;">Kursi / Unit</td>
                                        <td style="padding:9px 12px; border:1px solid #e2e8f0; font-weight:700; color:#0070ba;">
                                            {{ $booking->guests->pluck('seat_number')->filter()->implode(', ') ?: 'Sesuai alokasi' }}
                                        </td>
                                    </tr>
                                @endif
                            </table>

                            <!-- Guest Roster -->
                            <div style="font-size:13px; font-weight:800; color:#0f172a; margin-bottom:8px;">
                                Tamu / Penumpang Terdaftar
                            </div>
                            <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border-collapse:collapse; margin-bottom:18px; font-size:12px;">
                                <tr>
                                    <th align="left" style="padding:8px 10px; background-color:#f1f5f9; border:1px solid #cbd5e1; color:#334155;">Nama Lengkap</th>
                                    <th align="left" style="padding:8px 10px; background-color:#f1f5f9; border:1px solid #cbd5e1; color:#334155;">Identitas</th>
                                </tr>
                                @foreach($booking->guests as $guest)
                                    <tr>
                                        <td style="padding:8px 10px; border:1px solid #e2e8f0; font-weight:700; color:#0f172a;">{{ $guest->title }} {{ $guest->first_name }} {{ $guest->last_name }}</td>
                                        <td style="padding:8px 10px; border:1px solid #e2e8f0; color:#334155;">{{ $guest->id_type }}: {{ $guest->id_number ?? '-' }}</td>
                                    </tr>
                                @endforeach
                            </table>

                            <p style="margin:0; font-size:12px; line-height:1.6; color:#475569;">
                                E-Voucher PDF resmi juga terlampir pada email ini dan selalu dapat diunduh dari menu <strong>Cek Pesanan</strong> di LokaBook.
                            </p>
                        </td>
                    </tr>

                    <!-- Footer -->
                    <tr>
                        <td style="background-color:#f8fafc; border-top:1px solid #e2e8f0; padding:16px 24px; text-align:center; font-size:11px; color:#64748b;">
                            Email ini dikirim otomatis oleh sistem tiket LokaBook setelah verifikasi pembayaran.
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
