import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';
import PromoCarousel, { PromoCategory } from '@/components/PromoCarousel';
import { PageProps } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import SeatMapModal from '@/components/Transport/SeatMapModal';
import {
    Armchair,
    ArrowLeft,
    Calendar,
    CheckCircle2,
    Clock,
    MapPin,
    RotateCcw,
    ShieldCheck,
} from 'lucide-react';
import {
    BusIcon,
    CarIcon,
    FlightIcon,
    ShuttleIcon,
    TrainIcon,
    WhooshIcon,
} from '@/components/Icons/TransitIcons';

type TransportMode = 'FLIGHT' | 'TRAIN' | 'WHOOSH' | 'BUS' | 'SHUTTLE' | 'CAR';

interface TransportItem {
    id: number;
    transportType: TransportMode;
    operatorName: string;
    transportCode: string;
    class: string;
    departureTime: string;
    departureDate: string;
    arrivalTime: string;
    arrivalDate: string;
    duration: string;
    price: number;
    availableSeats: number;
    totalSeats: number;
    route: {
        originCode: string;
        originCity: string;
        originName: string;
        destinationCode: string;
        destinationCity: string;
        destinationName: string;
    };
}

interface RouteOption {
    id: number;
    type: string;
    origin_code: string;
    origin_city: string;
    origin_name: string;
    destination_code: string;
    destination_city: string;
    destination_name: string;
}

interface IndexProps {
    type: TransportMode;
    searchQuery: {
        type: TransportMode;
        origin: string;
        destination: string;
        date: string;
        class?: string;
        sort?: string;
        timeFilter?: string;
    };
    schedules: TransportItem[];
    routes?: RouteOption[];
}

const MODE_META: Record<
    TransportMode,
    {
        title: string;
        subtitle: string;
        badge: string;
        ctaLabel: string;
        priceUnit: string;
        transitLabel: string;
        Icon: React.ComponentType<{ className?: string }>;
    }
> = {
    FLIGHT: {
        title: 'Tiket Pesawat',
        subtitle: 'Jadwal maskapai domestik resmi dengan kuota kursi langsung',
        badge: 'Maskapai Resmi',
        ctaLabel: 'Pilih Kursi & Bayar',
        priceUnit: '/pax',
        transitLabel: 'Penerbangan Langsung',
        Icon: FlightIcon,
    },
    TRAIN: {
        title: 'Tiket Kereta Api',
        subtitle: 'Armada Kereta Api Indonesia (KAI) antar kota Jawa & sekitarnya',
        badge: 'KAI Resmi',
        ctaLabel: 'Pilih Kursi & Bayar',
        priceUnit: '/pax',
        transitLabel: 'Langsung',
        Icon: TrainIcon,
    },
    WHOOSH: {
        title: 'Kereta Cepat Whoosh',
        subtitle: 'Rute cepat Jakarta - Bandung bersama KCIC Whoosh',
        badge: 'KCIC Resmi',
        ctaLabel: 'Pilih Kursi & Bayar',
        priceUnit: '/pax',
        transitLabel: 'Kereta Cepat 350 km/jam',
        Icon: WhooshIcon,
    },
    BUS: {
        title: 'Tiket Bus & Travel',
        subtitle: 'Bus AKAP eksekutif, sleeper, dan travel pool terpercaya',
        badge: 'Partner AKAP Resmi',
        ctaLabel: 'Pilih Kursi & Bayar',
        priceUnit: '/kursi',
        transitLabel: 'Via Tol Langsung',
        Icon: BusIcon,
    },
    SHUTTLE: {
        title: 'Antar Jemput Bandara',
        subtitle: 'Penjemputan bandara tepat waktu menuju pusat kota & hotel',
        badge: 'Airport Transfer',
        ctaLabel: 'Pilih Kursi & Bayar',
        priceUnit: '/pax',
        transitLabel: 'Jemput Pintu Terminal',
        Icon: ShuttleIcon,
    },
    CAR: {
        title: 'Rental Mobil',
        subtitle: 'Sewa mobil harian lepas kunci atau dengan pengemudi berpengalaman',
        badge: 'Partner Rental Terverifikasi',
        ctaLabel: 'Pilih Unit & Bayar',
        priceUnit: '/12 jam',
        transitLabel: 'Durasi Sewa 12 Jam',
        Icon: CarIcon,
    },
};

export default function Index({ type, searchQuery, schedules, routes = [] }: IndexProps) {
    const { auth } = usePage<PageProps>().props;
    const isAdmin = auth?.user?.role === 'ADMIN';
    const activeMode: TransportMode = MODE_META[type] ? type : 'FLIGHT';
    const meta = MODE_META[activeMode];
    const ModeIcon = meta.Icon;

    const [selectedDate, setSelectedDate] = useState<string>(searchQuery.date);
    const [selectedOrigin, setSelectedOrigin] = useState<string>(searchQuery.origin || 'ALL');
    const [selectedDestination, setSelectedDestination] = useState<string>(searchQuery.destination || 'ALL');
    const [selectedTime, setSelectedTime] = useState<string>(searchQuery.timeFilter || 'ALL');
    const [sortBy, setSortBy] = useState<string>(searchQuery.sort || 'PRICE');

    const [seatModalOpen, setSeatModalOpen] = useState(false);
    const [activeSchedule, setActiveSchedule] = useState<TransportItem | null>(null);
    const hasAutoOpenedRef = useRef(false);

    useEffect(() => {
        if (hasAutoOpenedRef.current || !schedules || schedules.length === 0) return;
        const urlParams = new URLSearchParams(window.location.search);
        if (urlParams.get('autoSelect') === '1') {
            hasAutoOpenedRef.current = true;
            const requestedCode = (urlParams.get('code') || '').trim().toUpperCase();
            const requestedOperator = (urlParams.get('operator') || '').trim().toLowerCase();

            const matched =
                schedules.find(
                    (s) =>
                        (requestedCode && s.transportCode.toUpperCase() === requestedCode) ||
                        (requestedOperator && s.operatorName.toLowerCase().includes(requestedOperator))
                ) ?? schedules[0];

            setActiveSchedule(matched);
            setSeatModalOpen(true);
        }
    }, [schedules]);

    const originOptions = useMemo(() => {
        const map = new Map<string, string>();
        routes.forEach((r) => {
            if (!map.has(r.origin_code)) {
                map.set(r.origin_code, `${r.origin_city} (${r.origin_code})`);
            }
        });
        return Array.from(map.entries()).map(([code, label]) => ({ code, label }));
    }, [routes]);

    const destinationOptions = useMemo(() => {
        const map = new Map<string, string>();
        routes.forEach((r) => {
            if (!map.has(r.destination_code)) {
                map.set(r.destination_code, `${r.destination_city} (${r.destination_code})`);
            }
        });
        return Array.from(map.entries()).map(([code, label]) => ({ code, label }));
    }, [routes]);

    const formatCurrency = (val: number) =>
        new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            maximumFractionDigits: 0,
        }).format(val);

    const navigateWithFilters = (
        nextType: TransportMode,
        newDate: string,
        newOrig: string,
        newDest: string,
        newTime: string,
        newSort: string
    ) => {
        router.get(
            '/transports',
            {
                type: nextType,
                date: newDate,
                origin: newOrig === 'ALL' ? '' : newOrig,
                destination: newDest === 'ALL' ? '' : newDest,
                timeFilter: newTime === 'ALL' ? '' : newTime,
                sort: newSort,
            },
            { preserveState: false }
        );
    };

    const setQuickDateOffset = (offsetDays: number) => {
        const d = new Date();
        d.setDate(d.getDate() + offsetDays);
        const dateStr = d.toISOString().split('T')[0];
        setSelectedDate(dateStr);
        navigateWithFilters(activeMode, dateStr, selectedOrigin, selectedDestination, selectedTime, sortBy);
    };

    const handleOpenSeatModal = (schedule: TransportItem) => {
        setActiveSchedule(schedule);
        setSeatModalOpen(true);
    };

    const handleSeatConfirmed = (selectedSeat: { id: number; seatNumber: string; carriage: string }) => {
        if (!activeSchedule) return;

        const sType = encodeURIComponent(activeSchedule.transportType || activeMode);
        const sId = activeSchedule.id;
        const sNum = encodeURIComponent(selectedSeat.seatNumber || '1A');
        const sCar = encodeURIComponent(selectedSeat.carriage || 'Kabin 1');

        window.location.href = `/checkout?type=${sType}&scheduleId=${sId}&seatNumber=${sNum}&carriageNumber=${sCar}`;
    };

    return (
        <MainLayout>
            <Head title={`${meta.title} - LokaBook`} />

            {/* Top Transport Hero & Mode Switcher */}
            <div className="bg-[#0070BA] text-white border-b border-blue-700/40">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="space-y-1">
                            <Link
                                href="/"
                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-100 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white rounded-md py-1"
                            >
                                <ArrowLeft className="w-3.5 h-3.5" />
                                Kembali ke Beranda
                            </Link>
                            <div className="flex items-center gap-2.5">
                                <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                                    <ModeIcon className="w-5 h-5 text-white" />
                                </div>
                                <div>
                                    <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white">
                                        {meta.title}
                                    </h1>
                                    <p className="text-xs sm:text-sm text-sky-100 font-medium">
                                        {meta.subtitle}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center gap-1.5 bg-white/10 px-3 py-2 rounded-xl border border-white/15 text-xs font-semibold text-white">
                            <ShieldCheck className="w-4 h-4 text-emerald-300 shrink-0" />
                            <span>Integrasi Loka Partners & Pembayaran Midtrans</span>
                        </div>
                    </div>

                    {/* Quick Mode Switcher */}
                    <div className="mt-5 flex items-center gap-2 overflow-x-auto pb-1">
                        {(['FLIGHT', 'TRAIN', 'WHOOSH', 'BUS', 'SHUTTLE', 'CAR'] as TransportMode[]).map((mode) => {
                            const m = MODE_META[mode];
                            const IconComp = m.Icon;
                            const active = mode === activeMode;
                            return (
                                <button
                                    key={mode}
                                    type="button"
                                    onClick={() => navigateWithFilters(mode, selectedDate, 'ALL', 'ALL', 'ALL', sortBy)}
                                    className={`inline-flex items-center gap-2 px-4 h-11 rounded-xl text-xs font-bold whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                                        active
                                            ? 'bg-white text-[#0070BA] shadow-sm'
                                            : 'bg-white/10 text-white hover:bg-white/20 border border-white/15'
                                    }`}
                                >
                                    <IconComp className="w-4 h-4 shrink-0" />
                                    <span>{m.title}</span>
                                </button>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* Filter Toolbar */}
            <div className="bg-white border-b border-slate-200 shadow-2xs">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                        {/* Origin Filter */}
                        <div>
                            <label htmlFor="filter-origin" className="block text-[11px] font-bold text-slate-700 mb-1">
                                Asal / Pengambilan
                            </label>
                            <Select
                                value={selectedOrigin}
                                onValueChange={(val) => {
                                    setSelectedOrigin(val);
                                    navigateWithFilters(activeMode, selectedDate, val, selectedDestination, selectedTime, sortBy);
                                }}
                            >
                                <SelectTrigger id="filter-origin" className="h-11 text-xs font-semibold bg-slate-50 border-slate-200">
                                    <SelectValue placeholder="Semua Asal" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="ALL" className="text-xs font-semibold">Semua Kota Asal</SelectItem>
                                    {originOptions.map((opt) => (
                                        <SelectItem key={opt.code} value={opt.code} className="text-xs">
                                            {opt.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        {/* Destination Filter */}
                        <div>
                            <label htmlFor="filter-dest" className="block text-[11px] font-bold text-slate-700 mb-1">
                                Tujuan
                            </label>
                            <Select
                                value={selectedDestination}
                                onValueChange={(val) => {
                                    setSelectedDestination(val);
                                    navigateWithFilters(activeMode, selectedDate, selectedOrigin, val, selectedTime, sortBy);
                                }}
                            >
                                <SelectTrigger id="filter-dest" className="h-11 text-xs font-semibold bg-slate-50 border-slate-200">
                                    <SelectValue placeholder="Semua Tujuan" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="ALL" className="text-xs font-semibold">Semua Tujuan</SelectItem>
                                    {destinationOptions.map((opt) => (
                                        <SelectItem key={opt.code} value={opt.code} className="text-xs">
                                            {opt.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        {/* Date Filter */}
                        <div>
                            <label htmlFor="filter-date" className="block text-[11px] font-bold text-slate-700 mb-1">
                                Tanggal Berangkat
                            </label>
                            <div className="relative">
                                <Calendar className="w-4 h-4 text-slate-500 absolute left-3 top-3.5 pointer-events-none" />
                                <Input
                                    id="filter-date"
                                    type="date"
                                    value={selectedDate}
                                    onChange={(e) => {
                                        const v = e.target.value;
                                        setSelectedDate(v);
                                        navigateWithFilters(activeMode, v, selectedOrigin, selectedDestination, selectedTime, sortBy);
                                    }}
                                    className="pl-9 h-11 text-xs font-semibold bg-slate-50 border-slate-200"
                                />
                            </div>
                        </div>

                        {/* Time Window Filter */}
                        <div>
                            <label htmlFor="filter-time" className="block text-[11px] font-bold text-slate-700 mb-1">
                                Jam Keberangkatan
                            </label>
                            <Select
                                value={selectedTime}
                                onValueChange={(val) => {
                                    setSelectedTime(val);
                                    navigateWithFilters(activeMode, selectedDate, selectedOrigin, selectedDestination, val, sortBy);
                                }}
                            >
                                <SelectTrigger id="filter-time" className="h-11 text-xs font-semibold bg-slate-50 border-slate-200">
                                    <SelectValue placeholder="Semua Waktu" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="ALL" className="text-xs font-semibold">Semua Jam</SelectItem>
                                    <SelectItem value="PAGI" className="text-xs">Pagi (04:00 - 11:00)</SelectItem>
                                    <SelectItem value="SIANG" className="text-xs">Siang (11:00 - 15:00)</SelectItem>
                                    <SelectItem value="SORE" className="text-xs">Sore (15:00 - 18:30)</SelectItem>
                                    <SelectItem value="MALAM" className="text-xs">Malam (18:30+)</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        {/* Sort Order */}
                        <div>
                            <label htmlFor="filter-sort" className="block text-[11px] font-bold text-slate-700 mb-1">
                                Urutkan
                            </label>
                            <Select
                                value={sortBy}
                                onValueChange={(val) => {
                                    setSortBy(val);
                                    navigateWithFilters(activeMode, selectedDate, selectedOrigin, selectedDestination, selectedTime, val);
                                }}
                            >
                                <SelectTrigger id="filter-sort" className="h-11 text-xs font-semibold bg-slate-50 border-slate-200">
                                    <SelectValue placeholder="Urutkan" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="PRICE" className="text-xs font-semibold">Harga Termurah</SelectItem>
                                    <SelectItem value="DEPARTURE_TIME" className="text-xs">Berangkat Terawal</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    {/* Quick Date Pills + Count */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                        <div className="flex flex-wrap items-center gap-2">
                            {[
                                { label: 'Hari Ini', offset: 0 },
                                { label: 'Besok', offset: 1 },
                                { label: 'Lusa', offset: 2 },
                                { label: '+1 Minggu', offset: 7 },
                            ].map((pill) => {
                                const d = new Date();
                                d.setDate(d.getDate() + pill.offset);
                                const target = d.toISOString().split('T')[0];
                                const active = selectedDate === target;
                                return (
                                    <button
                                        key={pill.label}
                                        type="button"
                                        onClick={() => setQuickDateOffset(pill.offset)}
                                        className={`px-3.5 min-h-[44px] rounded-xl text-xs font-bold border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070BA] ${
                                            active
                                                ? 'bg-[#0070BA] text-white border-[#0070BA]'
                                                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                                        }`}
                                    >
                                        {pill.label}
                                    </button>
                                );
                            })}
                        </div>

                        <div className="flex items-center gap-2 text-xs text-slate-600 font-semibold">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                            <span>Menampilkan {schedules.length} jadwal & armada tersedia</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Promo Carousel Above Schedules List */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
                <PromoCarousel activeCategory={activeMode.toLowerCase() as PromoCategory} />
            </section>

            {/* Results List */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {schedules.length === 0 ? (
                    <Card className="bg-white border-slate-200 rounded-2xl text-center py-14 px-6">
                        <CardContent className="space-y-4">
                            <div className="w-14 h-14 rounded-2xl bg-[#E8F6FF] text-[#0194F3] flex items-center justify-center mx-auto">
                                <ModeIcon className="w-7 h-7" />
                            </div>
                            <h2 className="text-lg font-extrabold text-slate-900">
                                Tidak ada jadwal {meta.title} untuk filter rute tersebut
                            </h2>
                            <p className="text-xs text-slate-600 max-w-md mx-auto leading-relaxed">
                                Rute atau jam keberangkatan yang Anda pilih belum tersedia pada tanggal ini. Tampilkan seluruh jadwal {meta.title} agar Anda dapat memilih rute alternatif.
                            </p>
                            <Button
                                type="button"
                                onClick={() => {
                                    setSelectedOrigin('ALL');
                                    setSelectedDestination('ALL');
                                    setSelectedTime('ALL');
                                    navigateWithFilters(activeMode, selectedDate, 'ALL', 'ALL', 'ALL', sortBy);
                                }}
                                className="bg-[#0070BA] hover:bg-[#005B99] text-white font-bold h-11 px-6 rounded-xl text-xs inline-flex items-center gap-2"
                            >
                                <RotateCcw className="w-4 h-4" />
                                Tampilkan Semua Rute {meta.title}
                            </Button>
                        </CardContent>
                    </Card>
                ) : (
                    <div className="space-y-4">
                        {schedules.map((schedule) => (
                            <Card
                                key={schedule.id}
                                className="bg-white border-slate-200 hover:border-[#0194F3]/50 hover:shadow-md transition-all rounded-2xl overflow-hidden"
                            >
                                <CardContent className="p-5 sm:p-6">
                                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
                                        {/* Operator Info */}
                                        <div className="lg:col-span-4 space-y-2">
                                            <div className="flex items-start gap-3">
                                                <div className="w-10 h-10 rounded-xl bg-[#E8F6FF] text-[#0194F3] flex items-center justify-center shrink-0">
                                                    <ModeIcon className="w-5 h-5" />
                                                </div>
                                                <div className="min-w-0">
                                                    <h3 className="text-base font-extrabold text-slate-900 leading-snug">
                                                        {schedule.operatorName}
                                                    </h3>
                                                    <div className="flex flex-wrap items-center gap-1.5 mt-1">
                                                        <span className="text-[11px] font-mono font-bold text-slate-600">
                                                            {schedule.transportCode}
                                                        </span>
                                                        <Badge variant="outline" className="text-[10px] font-bold text-[#0070BA] border-[#0194F3]/30 bg-[#E8F6FF]">
                                                            {schedule.class}
                                                        </Badge>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-1.5 text-[11px] text-emerald-700 font-semibold">
                                                <MapPin className="w-3.5 h-3.5 shrink-0" />
                                                <span>Sisa {schedule.availableSeats} {activeMode === 'CAR' ? 'unit' : 'kursi'} tersedia</span>
                                            </div>
                                        </div>

                                        {/* Route & Schedule Timeline */}
                                        <div className="lg:col-span-4 flex items-center justify-between gap-3 py-2 border-y lg:border-y-0 border-slate-100">
                                            <div>
                                                <p className="text-xl font-black text-slate-900 leading-none">
                                                    {schedule.departureTime}
                                                </p>
                                                <p className="text-xs font-bold text-slate-700 mt-1">
                                                    {schedule.route.originCode}
                                                </p>
                                                <p className="text-[11px] text-slate-500 truncate max-w-[115px]">
                                                    {schedule.route.originCity}
                                                </p>
                                            </div>

                                            <div className="flex-1 flex flex-col items-center px-2">
                                                <span className="text-[11px] text-slate-600 font-semibold flex items-center gap-1 mb-1">
                                                    <Clock className="w-3 h-3" />
                                                    {activeMode === 'CAR' ? '12 Jam' : schedule.duration}
                                                </span>
                                                <div className="w-full flex items-center gap-1">
                                                    <div className="w-2 h-2 rounded-full bg-slate-300 shrink-0" />
                                                    <div className="flex-1 border-t-2 border-dashed border-slate-300" />
                                                    <ModeIcon className="w-4 h-4 text-[#0194F3] shrink-0" />
                                                    <div className="flex-1 border-t-2 border-dashed border-slate-300" />
                                                    <div className="w-2 h-2 rounded-full bg-[#0194F3] shrink-0" />
                                                </div>
                                                <span className="text-[10px] text-emerald-700 font-semibold mt-1 text-center">
                                                    {meta.transitLabel}
                                                </span>
                                            </div>

                                            <div className="text-right">
                                                <p className="text-xl font-black text-slate-900 leading-none">
                                                    {schedule.arrivalTime}
                                                </p>
                                                <p className="text-xs font-bold text-slate-700 mt-1">
                                                    {schedule.route.destinationCode}
                                                </p>
                                                <p className="text-[11px] text-slate-500 truncate max-w-[115px]">
                                                    {schedule.route.destinationCity}
                                                </p>
                                            </div>
                                        </div>

                                        {/* Price & Primary CTA */}
                                        <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end justify-between gap-3 lg:border-l lg:pl-6 border-slate-100">
                                            <div className="sm:text-left lg:text-right">
                                                <p className="text-[11px] text-slate-600 font-semibold">
                                                    Tarif {meta.badge}
                                                </p>
                                                <p className="text-xl font-black text-[#0070BA] leading-tight">
                                                    {formatCurrency(schedule.price)}
                                                    <span className="text-xs font-semibold text-slate-600">
                                                        {meta.priceUnit}
                                                    </span>
                                                </p>
                                                <p className="text-[11px] text-slate-600">
                                                    Termasuk Pajak & Biaya Layanan
                                                </p>
                                            </div>

                                            <Button
                                                type="button"
                                                onClick={() => handleOpenSeatModal(schedule)}
                                                className={`font-bold h-11 px-6 rounded-xl shadow-md text-xs transition-transform active:scale-95 w-full sm:w-auto lg:w-full flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${
                                                    isAdmin
                                                        ? 'bg-[#0070BA] hover:bg-[#005B99] text-white shadow-[#0070BA]/20 focus-visible:ring-[#0070BA]'
                                                        : 'bg-[#C83E06] hover:bg-[#A63203] text-white shadow-[#C83E06]/20 focus-visible:ring-[#C83E06]'
                                                }`}
                                            >
                                                <Armchair className="w-4 h-4" />
                                                <span>{isAdmin ? 'Lihat Denah Kursi (Pratinjau)' : meta.ctaLabel}</span>
                                            </Button>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )}
            </div>

            {activeSchedule && (
                <SeatMapModal
                    isOpen={seatModalOpen}
                    onClose={() => setSeatModalOpen(false)}
                    scheduleId={activeSchedule.id}
                    transportType={activeSchedule.transportType || activeMode}
                    operatorName={activeSchedule.operatorName}
                    transportCode={activeSchedule.transportCode}
                    transportClass={activeSchedule.class}
                    price={activeSchedule.price}
                    onConfirmSeat={handleSeatConfirmed}
                />
            )}
        </MainLayout>
    );
}
