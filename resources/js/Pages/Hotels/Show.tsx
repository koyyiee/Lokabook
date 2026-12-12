import React, { useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';
import { PageProps } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
    Carousel,
    CarouselContent,
    CarouselItem,
    CarouselNext,
    CarouselPrevious,
} from '@/components/ui/carousel';
import {
    Star,
    MapPin,
    Calendar,
    Users,
    Maximize2,
    Bed,
    CheckCircle2,
    ShieldCheck,
    Utensils,
    Info,
    ArrowLeft,
    CreditCard,
    Check,
} from 'lucide-react';

interface HotelDetail {
    propertyId: string;
    name: string;
    starRating: number;
    address: string;
    city: string;
    reviewScore: number;
    reviewCount: number;
    description: string;
    images: string[];
    facilities: string[];
    checkInInstruction?: string;
    cancellationPolicy?: string;
}

interface RoomRate {
    rateKey: string;
    name: string;
    mealType: string;
    isRefundable: boolean;
    pricePerNight: number;
    totalPrice: number;
    currency: string;
    status: string;
    cancellationPolicy: string;
}

interface RoomItem {
    roomId: string;
    name: string;
    roomSize: string;
    bedArrangement: string;
    maxOccupancy: number;
    facilities: string[];
    image?: string;
    rates?: RoomRate[];
}

interface ShowProps {
    propertyId: string;
    hotel: HotelDetail;
    rooms: RoomItem[];
    propertyRates: {
        rooms: RoomItem[];
    };
    searchParams: {
        checkIn: string;
        checkOut: string;
        guests: number;
        rooms: number;
    };
}

export default function Show({
    propertyId,
    hotel,
    rooms,
    propertyRates,
    searchParams,
}: ShowProps) {
    const { auth } = usePage<PageProps>().props;
    const isAdmin = auth?.user?.role === 'ADMIN';
    const rateRooms = propertyRates.rooms && propertyRates.rooms.length > 0 ? propertyRates.rooms : rooms;

    const formatCurrency = (val: number) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            maximumFractionDigits: 0,
        }).format(val);
    };

    const handleSelectRate = (room: RoomItem, rate: RoomRate) => {
        router.get('/checkout', {
            type: 'HOTEL',
            propertyId: hotel.propertyId,
            propertyName: hotel.name,
            roomId: room.roomId,
            roomName: room.name,
            rateKey: rate.rateKey,
            checkIn: searchParams.checkIn,
            checkOut: searchParams.checkOut,
            guests: searchParams.guests,
            rooms: searchParams.rooms,
            price: rate.totalPrice,
            mealType: rate.mealType,
            isRefundable: rate.isRefundable ? '1' : '0',
        });
    };

    return (
        <MainLayout activeNav="hotel">
            <Head title={`${hotel.name} - Loka`} />

            {/* Breadcrumb Navigation */}
            <div className="bg-white border-b border-slate-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                        <Link href="/" className="hover:text-[#0194F3]">Beranda</Link>
                        <span>/</span>
                        <Link href={`/hotels?location=${hotel.city}`} className="hover:text-[#0194F3]">Hotel di {hotel.city}</Link>
                        <span>/</span>
                        <span className="text-slate-800 font-semibold truncate max-w-[200px] sm:max-w-none">{hotel.name}</span>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8">
                {/* Header Information */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                    <div className="space-y-2">
                        <div className="flex items-center gap-1.5">
                            <div className="flex text-amber-400">
                                {Array.from({ length: hotel.starRating }).map((_, i) => (
                                    <Star key={i} className="w-4 h-4 fill-amber-400" />
                                ))}
                            </div>
                            <Badge variant="outline" className="text-xs font-semibold border-slate-200 text-slate-600 ml-1">
                                Hotel Bintang {hotel.starRating}
                            </Badge>
                        </div>

                        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                            {hotel.name}
                        </h1>

                        <p className="text-xs sm:text-sm text-slate-500 flex items-center gap-1.5">
                            <MapPin className="w-4 h-4 text-[#0194F3] shrink-0" />
                            <span>{hotel.address}</span>
                        </p>
                    </div>

                    {/* Review Score Badge */}
                    <div className="flex items-center gap-3 bg-[#E8F6FF] px-4 py-2.5 rounded-2xl border border-sky-100 w-fit">
                        <div className="text-right">
                            <p className="text-xs font-bold text-slate-900">
                                {hotel.reviewScore >= 9.0 ? 'Luar Biasa' : 'Sangat Bagus'}
                            </p>
                            <p className="text-[11px] text-[#0194F3] font-semibold">{hotel.reviewCount} ulasan tamu terverifikasi</p>
                        </div>
                        <div className="w-10 h-10 rounded-xl bg-[#0194F3] text-white font-black text-sm flex items-center justify-center shadow-xs">
                            {hotel.reviewScore}
                        </div>
                    </div>
                </div>

                {/* Photo Gallery Carousel */}
                <div className="w-full">
                    <Carousel className="w-full">
                        <CarouselContent className="-ml-2 md:-ml-4">
                            {hotel.images.map((img, index) => (
                                <CarouselItem key={index} className="pl-2 md:pl-4 basis-full md:basis-1/2 lg:basis-1/3">
                                    <div className="h-64 sm:h-80 rounded-2xl overflow-hidden bg-slate-100 border border-slate-200">
                                        <img
                                            src={img}
                                            alt={`${hotel.name} view ${index + 1}`}
                                            className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                                        />
                                    </div>
                                </CarouselItem>
                            ))}
                        </CarouselContent>
                        <div className="hidden sm:block">
                            <CarouselPrevious className="left-4 bg-white/90 hover:bg-white text-slate-900" />
                            <CarouselNext className="right-4 bg-white/90 hover:bg-white text-slate-900" />
                        </div>
                    </Carousel>
                </div>

                {/* Description & Popular Facilities */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2 space-y-6">
                        <Card className="bg-white border-slate-200 rounded-2xl">
                            <CardContent className="p-6 space-y-4">
                                <h3 className="text-base font-extrabold text-slate-900">Tentang Akomodasi</h3>
                                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                                    {hotel.description}
                                </p>
                            </CardContent>
                        </Card>

                        {/* Facilities Grid */}
                        <Card className="bg-white border-slate-200 rounded-2xl">
                            <CardContent className="p-6 space-y-4">
                                <h3 className="text-base font-extrabold text-slate-900">Fasilitas Utama Populer</h3>
                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                                    {hotel.facilities.map((fac, idx) => (
                                        <div key={idx} className="flex items-center gap-2 text-xs text-slate-700 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                                            <CheckCircle2 className="w-4 h-4 text-[#0194F3] shrink-0" />
                                            <span className="font-medium">{fac}</span>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Check-in Info Box */}
                    <div className="space-y-6">
                        <Card className="bg-white border-slate-200 rounded-2xl">
                            <CardContent className="p-6 space-y-4">
                                <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                                    <Info className="w-4 h-4 text-[#0194F3]" />
                                    Informasi Check-in
                                </h3>
                                <div className="text-xs text-slate-600 space-y-2">
                                    <p className="leading-relaxed">
                                        {hotel.checkInInstruction ?? 'Waktu check-in mulai pukul 14:00 WIB. Wajib membawa kartu identitas berfoto resmi.'}
                                    </p>
                                    <div className="p-3 bg-amber-50 rounded-xl border border-amber-200/60 text-amber-900">
                                        <p className="font-semibold">Kebijakan Pembatalan</p>
                                        <p className="mt-1 text-[11px] leading-relaxed">
                                            {hotel.cancellationPolicy ?? 'Pembatalan gratis berlaku sesuai tipe kamar yang dipilih dengan label "Bisa Refund".'}
                                        </p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>

                {/* Available Rooms Section */}
                <div className="space-y-6 pt-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                                Pilihan Kamar Tersedia
                            </h2>
                            <p className="text-xs text-slate-500 mt-1">
                                Jaminan harga resmi & reservasi langsung terkonfirmasi di jaringan Loka Partners
                            </p>
                        </div>
                        <div className="flex items-center gap-3 text-xs text-slate-600 bg-slate-100 px-3 py-1.5 rounded-xl font-semibold">
                            <span>{searchParams.checkIn} - {searchParams.checkOut}</span>
                            <span>•</span>
                            <span>{searchParams.guests} Tamu</span>
                        </div>
                    </div>

                    <div className="space-y-6">
                        {rateRooms.map((room) => (
                            <Card key={room.roomId} className="bg-white border-slate-200 rounded-2xl overflow-hidden shadow-xs">
                                <div className="grid grid-cols-1 lg:grid-cols-12 gap-0">
                                    {/* Room Specs & Image */}
                                    <div className="lg:col-span-4 p-5 border-b lg:border-b-0 lg:border-r border-slate-100 space-y-4 bg-slate-50/50">
                                        <div className="h-44 rounded-xl overflow-hidden bg-slate-200">
                                            <img
                                                src={room.image ?? hotel.images[0]}
                                                alt={room.name}
                                                className="w-full h-full object-cover"
                                            />
                                        </div>

                                        <div>
                                            <h3 className="font-extrabold text-slate-900 text-base">{room.name}</h3>
                                            <div className="flex flex-wrap gap-3 text-xs text-slate-600 mt-2 font-medium">
                                                <span className="flex items-center gap-1">
                                                    <Maximize2 className="w-3.5 h-3.5 text-[#0194F3]" />
                                                    {room.roomSize}
                                                </span>
                                                <span className="flex items-center gap-1">
                                                    <Bed className="w-3.5 h-3.5 text-[#0194F3]" />
                                                    {room.bedArrangement}
                                                </span>
                                                <span className="flex items-center gap-1">
                                                    <Users className="w-3.5 h-3.5 text-[#0194F3]" />
                                                    Maks. {room.maxOccupancy} Tamu
                                                </span>
                                            </div>
                                        </div>

                                        <div className="space-y-1.5 pt-2 border-t border-slate-200/60">
                                            <p className="text-[11px] font-bold text-slate-400 uppercase">Fasilitas Kamar</p>
                                            <div className="flex flex-wrap gap-1.5">
                                                {room.facilities.map((f, i) => (
                                                    <span key={i} className="text-[10px] bg-white px-2 py-0.5 rounded border border-slate-200 text-slate-600">
                                                        {f}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Rates Available for this Room */}
                                    <div className="lg:col-span-8 p-5 space-y-4">
                                        <div className="space-y-3">
                                            {(room.rates ?? []).map((rate) => (
                                                <div
                                                    key={rate.rateKey}
                                                    className="p-4 rounded-xl border border-slate-200 bg-white hover:border-[#0194F3] transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                                                >
                                                    <div className="space-y-2 max-w-md">
                                                        <div className="flex items-center gap-2">
                                                            <span className="font-bold text-slate-900 text-sm">{rate.name}</span>
                                                            {rate.isRefundable ? (
                                                                <Badge className="bg-emerald-600 text-white font-bold text-[10px]">
                                                                    Bisa Refund
                                                                </Badge>
                                                            ) : (
                                                                <Badge variant="outline" className="text-slate-500 text-[10px]">
                                                                    Non-Refundable
                                                                </Badge>
                                                            )}
                                                        </div>

                                                        <div className="space-y-1 text-xs text-slate-500">
                                                            <div className="flex items-center gap-1.5">
                                                                <Utensils className="w-3.5 h-3.5 text-slate-400" />
                                                                <span>
                                                                    {rate.mealType === 'BF'
                                                                        ? 'Sarapan Gratis Termasuk'
                                                                        : 'Room Only (Tanpa Sarapan)'}
                                                                </span>
                                                            </div>
                                                            <p className="text-[11px] text-slate-400 leading-tight">
                                                                {rate.cancellationPolicy}
                                                            </p>
                                                        </div>
                                                    </div>

                                                    <div className="text-right sm:border-l sm:pl-6 border-slate-100 flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-2">
                                                        <div>
                                                            <p className="text-[10px] text-slate-400 font-semibold uppercase">Total Harga</p>
                                                            <p className="text-lg font-black text-[#0194F3] leading-none">
                                                                {formatCurrency(rate.totalPrice)}
                                                            </p>
                                                            <p className="text-[10px] text-slate-400 mt-0.5">Termasuk Pajak</p>
                                                        </div>

                                                        {isAdmin ? (
                                                            <Link
                                                                href="/admin/dashboard"
                                                                className="inline-flex items-center justify-center bg-[#0070BA] hover:bg-[#005B99] text-white font-bold h-11 px-5 rounded-xl text-xs transition-colors"
                                                            >
                                                                Kelola di Panel Admin
                                                            </Link>
                                                        ) : (
                                                            <Button
                                                                onClick={() => handleSelectRate(room, rate)}
                                                                className="bg-[#C83E06] hover:bg-[#A63203] text-white font-bold h-11 px-5 rounded-xl shadow-md shadow-[#C83E06]/20 text-xs transition-transform active:scale-95"
                                                            >
                                                                Pilih Kamar
                                                            </Button>
                                                        )}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </Card>
                        ))}
                    </div>
                </div>
            </div>
        </MainLayout>
    );
}
