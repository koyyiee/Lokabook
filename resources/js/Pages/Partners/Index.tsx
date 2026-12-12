import React, { useState } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
    ArrowLeft,
    CheckCircle2,
    Clock,
    CreditCard,
    Download,
    Hotel,
    Lock,
    MapPin,
    Receipt,
    ShieldCheck,
    Star,
    XCircle,
} from 'lucide-react';
import {
    BusIcon,
    CarIcon,
    FlightIcon,
    ShuttleIcon,
    TrainIcon,
    WhooshIcon,
} from '@/components/Icons/TransitIcons';
import { PageProps } from '@/types';

interface PropertyItem {
    id: number;
    name: string;
    property_type: string;
    city: string;
    address: string;
    star_rating: number;
    review_score: number;
    total_reviews: number;
    images?: string[];
    rooms?: Array<{ name: string; inventories?: Array<{ base_price: number }> }>;
}

interface ScheduleItem {
    id: number;
    transport_type: string;
    operator_name: string;
    transport_code: string;
    departure_time: string;
    arrival_time: string;
    class: string;
    price: number;
    available_seats: number;
    route?: {
        origin_city: string;
        origin_code: string;
        destination_city: string;
        destination_code: string;
    };
}

interface BookingItem {
    id: number;
    partner_booking_id: string;
    booking_type: string;
    booking_status: string;
    payment_status: string;
    total_sell_amount: number;
    created_at: string;
    hotel?: {
        property_name: string;
        room_name: string;
    };
    guests?: Array<{ first_name: string; last_name: string; seat_number?: string }>;
}

interface PartnersProps {
    properties: PropertyItem[];
    schedules: ScheduleItem[];
    bookings: BookingItem[];
    stats: {
        isGuest: boolean;
        totalBookings: number;
        totalSpent: number;
        totalIssued: number;
        totalPending: number;
        activeProperties: number;
        totalSchedules: number;
    };
}

export default function PartnersIndex({ properties, schedules, bookings, stats }: PartnersProps) {
    const { auth, flash } = usePage<PageProps>().props;
    const [activeSection, setActiveSection] = useState<'transactions' | 'hotels' | 'transports'>('transactions');

    const formatCurrency = (val: number) =>
        new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            maximumFractionDigits: 0,
        }).format(val);

    const renderModeIcon = (type: string) => {
        switch (type) {
            case 'FLIGHT':
                return <FlightIcon className="w-4 h-4 text-[#0070BA]" />;
            case 'WHOOSH':
                return <WhooshIcon className="w-4 h-4 text-[#C83E06]" />;
            case 'BUS':
                return <BusIcon className="w-4 h-4 text-[#0070BA]" />;
            case 'SHUTTLE':
                return <ShuttleIcon className="w-4 h-4 text-[#0070BA]" />;
            case 'CAR':
                return <CarIcon className="w-4 h-4 text-[#0070BA]" />;
            default:
                return <TrainIcon className="w-4 h-4 text-[#0070BA]" />;
        }
    };

    return (
        <MainLayout>
            <Head title="Portal Loka Partners - LokaBook" />

            <div className="bg-[#0070BA] text-white border-b border-blue-800/30">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="space-y-1.5">
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/15 border border-white/20 text-[11px] font-bold">
                                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
                                    MODE LIHAT SAJA (READ-ONLY)
                                </span>
                                <span className="text-xs text-sky-100 font-medium">
                                    Jaringan Resmi Mitra LokaBook
                                </span>
                            </div>
                            <h1 className="text-2xl font-black tracking-tight text-white">
                                Portal Loka Partners & Ringkasan Transaksi Akun
                            </h1>
                            <p className="text-xs sm:text-sm text-sky-100 max-w-2xl">
                                Telusuri daftar properti hotel mitra, jadwal armada transportasi resmi, serta ringkasan transaksi pribadi untuk akun Anda.
                            </p>
                        </div>

                        <Link
                            href="/"
                            className="inline-flex items-center justify-center gap-2 h-11 px-4 rounded-xl bg-white text-[#0070BA] hover:bg-sky-50 text-xs font-bold whitespace-nowrap transition-colors"
                        >
                            <ArrowLeft className="w-4 h-4" />
                            <span>Kembali ke Beranda</span>
                        </Link>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
                {flash?.error && (
                    <div className="p-4 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-xs font-semibold flex items-center gap-2">
                        <Lock className="w-4 h-4 text-amber-700 shrink-0" />
                        <span>{flash.error}</span>
                    </div>
                )}

                {/* User Account KPI Summary (Scoped strictly to the logged-in user) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <Card className="bg-white border-slate-200 rounded-2xl">
                        <CardContent className="p-5 space-y-1">
                            <p className="text-xs font-semibold text-slate-600">Total Transaksi Akun Anda</p>
                            <p className="text-2xl font-black text-slate-900">
                                {stats.isGuest ? '-' : stats.totalBookings}
                            </p>
                            <p className="text-[11px] text-slate-500">
                                {stats.isGuest ? 'Masuk untuk melihat data' : `${stats.totalIssued} e-voucher terbit`}
                            </p>
                        </CardContent>
                    </Card>

                    <Card className="bg-white border-slate-200 rounded-2xl">
                        <CardContent className="p-5 space-y-1">
                            <p className="text-xs font-semibold text-slate-600">Total Belanja Terkonfirmasi</p>
                            <p className="text-2xl font-black text-[#0070BA]">
                                {stats.isGuest ? '-' : formatCurrency(stats.totalSpent)}
                            </p>
                            <p className="text-[11px] text-slate-500">Khusus transaksi lunas akun ini</p>
                        </CardContent>
                    </Card>

                    <Card className="bg-white border-slate-200 rounded-2xl">
                        <CardContent className="p-5 space-y-1">
                            <p className="text-xs font-semibold text-slate-600">Properti Mitra Aktif</p>
                            <p className="text-2xl font-black text-slate-900">{stats.activeProperties}</p>
                            <p className="text-[11px] text-slate-500">Tersedia di seluruh Indonesia</p>
                        </CardContent>
                    </Card>

                    <Card className="bg-white border-slate-200 rounded-2xl">
                        <CardContent className="p-5 space-y-1">
                            <p className="text-xs font-semibold text-slate-600">Jadwal Transportasi</p>
                            <p className="text-2xl font-black text-slate-900">{stats.totalSchedules}</p>
                            <p className="text-[11px] text-slate-500">Pesawat, KAI, Whoosh, Bus, Shuttle, Mobil</p>
                        </CardContent>
                    </Card>
                </div>

                {/* Read-Only Navigation Tabs */}
                <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
                    {[
                        { id: 'transactions' as const, label: 'Ringkasan Transaksi Akun Saya' },
                        { id: 'hotels' as const, label: `Direktori Akomodasi (${properties.length})` },
                        { id: 'transports' as const, label: `Jadwal Transportasi (${schedules.length})` },
                    ].map((tab) => {
                        const active = activeSection === tab.id;
                        return (
                            <button
                                key={tab.id}
                                type="button"
                                onClick={() => setActiveSection(tab.id)}
                                className={`min-h-[44px] px-4 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                                    active
                                        ? 'bg-[#0070BA] text-white shadow-2xs'
                                        : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                                }`}
                            >
                                {tab.label}
                            </button>
                        );
                    })}
                </div>

                {/* Section 1: Scoped User Transactions */}
                {activeSection === 'transactions' && (
                    <Card className="bg-white border-slate-200 rounded-2xl overflow-hidden">
                        <CardHeader className="border-b border-slate-100 flex flex-row items-center justify-between gap-2">
                            <div>
                                <CardTitle className="text-base font-black text-slate-900 flex items-center gap-2">
                                    <Receipt className="w-4 h-4 text-[#0070BA]" />
                                    Riwayat Transaksi Akun {auth?.user ? `(${auth.user.name})` : ''}
                                </CardTitle>
                                <p className="text-xs text-slate-600 mt-0.5">
                                    Menampilkan pesanan milik akun Anda sendiri secara privat.
                                </p>
                            </div>
                            {auth?.user && (
                                <Link
                                    href="/bookings"
                                    className="inline-flex items-center h-10 px-4 rounded-xl bg-[#E8F6FF] text-[#0070BA] hover:bg-[#0070BA] hover:text-white text-xs font-bold transition-colors"
                                >
                                    Buka Halaman Pesanan
                                </Link>
                            )}
                        </CardHeader>

                        <CardContent className="p-0">
                            {stats.isGuest ? (
                                <div className="py-12 px-6 text-center space-y-3">
                                    <div className="w-12 h-12 rounded-2xl bg-[#E8F6FF] text-[#0070BA] flex items-center justify-center mx-auto">
                                        <Lock className="w-6 h-6" />
                                    </div>
                                    <h3 className="text-base font-extrabold text-slate-900">
                                        Masuk untuk Melihat Transaksi Akun Anda
                                    </h3>
                                    <p className="text-xs text-slate-600 max-w-md mx-auto">
                                        Demi privasi pengguna, ringkasan transaksi hanya ditampilkan kepada pemilik akun yang sudah masuk.
                                    </p>
                                    <div className="pt-1">
                                        <Link
                                            href="/login"
                                            className="inline-flex items-center justify-center h-11 px-6 rounded-xl bg-[#0070BA] hover:bg-[#005B99] text-white text-xs font-bold"
                                        >
                                            Masuk ke Akun LokaBook
                                        </Link>
                                    </div>
                                </div>
                            ) : bookings.length === 0 ? (
                                <div className="py-12 px-6 text-center space-y-3">
                                    <p className="text-sm font-bold text-slate-800">
                                        Akun Anda belum memiliki transaksi.
                                    </p>
                                    <Link
                                        href="/"
                                        className="inline-flex items-center justify-center h-11 px-5 rounded-xl bg-[#C83E06] hover:bg-[#A63203] text-white text-xs font-bold"
                                    >
                                        Mulai Pesan Hotel atau Tiket
                                    </Link>
                                </div>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left text-xs">
                                        <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase text-[11px]">
                                            <tr>
                                                <th className="px-5 py-3 font-bold">Kode Booking</th>
                                                <th className="px-5 py-3 font-bold">Layanan</th>
                                                <th className="px-5 py-3 font-bold">Status Pembayaran</th>
                                                <th className="px-5 py-3 font-bold text-right">Total</th>
                                                <th className="px-5 py-3 font-bold text-right">Aksi</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {bookings.map((b) => (
                                                <tr key={b.id} className="hover:bg-slate-50/70">
                                                    <td className="px-5 py-3.5 font-mono font-bold text-slate-900">
                                                        {b.partner_booking_id}
                                                    </td>
                                                    <td className="px-5 py-3.5">
                                                        <p className="font-bold text-slate-900">
                                                            {b.hotel ? b.hotel.property_name : `Tiket ${b.booking_type}`}
                                                        </p>
                                                        <p className="text-[11px] text-slate-500">
                                                            {b.hotel
                                                                ? b.hotel.room_name
                                                                : b.guests?.[0]
                                                                    ? `${b.guests[0].first_name} ${b.guests[0].last_name}`
                                                                    : 'Penumpang'}
                                                        </p>
                                                    </td>
                                                    <td className="px-5 py-3.5">
                                                        {b.booking_status === 'ISSUED' ? (
                                                            <Badge className="bg-emerald-700 text-white text-[10px]">
                                                                <CheckCircle2 className="w-3 h-3 mr-1" /> Terbit
                                                            </Badge>
                                                        ) : b.booking_status === 'CANCELLED' ? (
                                                            <Badge variant="outline" className="text-slate-600 text-[10px]">
                                                                <XCircle className="w-3 h-3 mr-1" /> Dibatalkan
                                                            </Badge>
                                                        ) : (
                                                            <Badge className="bg-amber-600 text-white text-[10px]">
                                                                <Clock className="w-3 h-3 mr-1" /> Menunggu
                                                            </Badge>
                                                        )}
                                                    </td>
                                                    <td className="px-5 py-3.5 text-right font-extrabold text-[#0070BA]">
                                                        {formatCurrency(b.total_sell_amount)}
                                                    </td>
                                                    <td className="px-5 py-3.5 text-right">
                                                        {b.booking_status === 'ISSUED' ? (
                                                            <a
                                                                href={`/bookings/${b.id}/pdf`}
                                                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#E8F6FF] text-[#0070BA] hover:bg-[#0070BA] hover:text-white font-bold text-[11px] transition-colors"
                                                            >
                                                                <Download className="w-3.5 h-3.5" /> E-Voucher
                                                            </a>
                                                        ) : (
                                                            <Link
                                                                href={`/bookings?search_id=${b.partner_booking_id}`}
                                                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 font-bold text-[11px]"
                                                            >
                                                                <CreditCard className="w-3.5 h-3.5" /> Detail
                                                            </Link>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                )}

                {/* Section 2: Read-Only Hotels Partner Catalog */}
                {activeSection === 'hotels' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {properties.map((prop) => {
                            const lowestRate = prop.rooms?.[0]?.inventories?.[0]?.base_price ?? 750000;
                            const img = prop.images?.[0] || '/images/banners/hotel.jpg';
                            return (
                                <Card key={prop.id} className="bg-white border-slate-200 rounded-2xl overflow-hidden flex flex-col justify-between">
                                    <div>
                                        <div className="relative h-44 bg-slate-100">
                                            <img
                                                src={img}
                                                alt={prop.name}
                                                loading="lazy"
                                                className="w-full h-full object-cover"
                                            />
                                            <span className="absolute top-3 left-3 bg-white/95 px-2.5 py-1 rounded-lg text-[11px] font-bold text-slate-900 inline-flex items-center gap-1 shadow-xs">
                                                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                                                {prop.star_rating} Bintang
                                            </span>
                                            <span className="absolute top-3 right-3 bg-[#0070BA] text-white px-2.5 py-1 rounded-lg text-[10px] font-bold">
                                                {prop.property_type}
                                            </span>
                                        </div>
                                        <CardContent className="p-5 space-y-2">
                                            <h3 className="font-extrabold text-slate-900 text-base line-clamp-1">
                                                {prop.name}
                                            </h3>
                                            <p className="text-xs text-slate-600 flex items-center gap-1 line-clamp-1">
                                                <MapPin className="w-3.5 h-3.5 text-[#0070BA] shrink-0" />
                                                {prop.city} - {prop.address}
                                            </p>
                                        </CardContent>
                                    </div>
                                    <div className="px-5 pb-5 pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                                        <div>
                                            <p className="text-[11px] text-slate-500">Mulai dari</p>
                                            <p className="text-base font-black text-[#C83E06]">
                                                {formatCurrency(lowestRate)}
                                            </p>
                                        </div>
                                        <Link
                                            href={`/hotels/${prop.id}`}
                                            className="inline-flex items-center justify-center h-10 px-4 rounded-xl bg-[#E8F6FF] hover:bg-[#0070BA] text-[#0070BA] hover:text-white text-xs font-bold transition-colors"
                                        >
                                            <Hotel className="w-3.5 h-3.5 mr-1.5" />
                                            Lihat Kamar
                                        </Link>
                                    </div>
                                </Card>
                            );
                        })}
                    </div>
                )}

                {/* Section 3: Read-Only Transport Schedules Catalog */}
                {activeSection === 'transports' && (
                    <Card className="bg-white border-slate-200 rounded-2xl overflow-hidden">
                        <CardContent className="p-0 overflow-x-auto">
                            <table className="w-full text-left text-xs">
                                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase text-[11px]">
                                    <tr>
                                        <th className="px-5 py-3 font-bold">Moda & Operator</th>
                                        <th className="px-5 py-3 font-bold">Rute</th>
                                        <th className="px-5 py-3 font-bold">Kelas</th>
                                        <th className="px-5 py-3 font-bold text-right">Harga</th>
                                        <th className="px-5 py-3 font-bold text-right">Pemesanan</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {schedules.map((s) => (
                                        <tr key={s.id} className="hover:bg-slate-50/70">
                                            <td className="px-5 py-3.5">
                                                <div className="flex items-center gap-2.5">
                                                    <span className="w-8 h-8 rounded-lg bg-[#E8F6FF] flex items-center justify-center shrink-0">
                                                        {renderModeIcon(s.transport_type)}
                                                    </span>
                                                    <div>
                                                        <p className="font-bold text-slate-900">{s.operator_name}</p>
                                                        <p className="text-[11px] font-mono text-slate-500">{s.transport_code}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-5 py-3.5 font-semibold text-slate-800">
                                                {s.route
                                                    ? `${s.route.origin_city} (${s.route.origin_code}) ke ${s.route.destination_city} (${s.route.destination_code})`
                                                    : '-'}
                                            </td>
                                            <td className="px-5 py-3.5">
                                                <Badge variant="outline" className="text-[10px] font-bold">
                                                    {s.class}
                                                </Badge>
                                            </td>
                                            <td className="px-5 py-3.5 text-right font-black text-[#0070BA]">
                                                {formatCurrency(s.price)}
                                            </td>
                                            <td className="px-5 py-3.5 text-right">
                                                <Link
                                                    href={`/transports?type=${s.transport_type}&code=${s.transport_code}&autoSelect=1`}
                                                    className="inline-flex items-center h-9 px-3.5 rounded-lg bg-[#0070BA] hover:bg-[#005B99] text-white text-[11px] font-bold"
                                                >
                                                    Pilih Kursi
                                                </Link>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </CardContent>
                    </Card>
                )}
            </div>
        </MainLayout>
    );
}
