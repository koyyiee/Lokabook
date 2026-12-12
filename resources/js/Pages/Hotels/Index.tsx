import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';
import PromoCarousel from '@/components/PromoCarousel';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Hotel,
    Star,
    MapPin,
    SlidersHorizontal,
    Utensils,
    ShieldCheck,
    ArrowRight,
    Search,
    RotateCcw,
    CheckCircle2,
    Calendar,
    Users,
} from 'lucide-react';

interface HotelItem {
    propertyId: string;
    name: string;
    starRating: number;
    address: string;
    city: string;
    reviewScore: number;
    reviewCount: number;
    heroImage: string;
    images?: string[];
    facilities: string[];
    lowestPrice: number;
    currency: string;
    mealType: string;
    isRefundable: boolean;
}

interface IndexProps {
    searchQuery: {
        geoId: string;
        location: string;
        checkIn: string;
        checkOut: string;
        guests: number;
        rooms: number;
        starRating?: string[];
        minPrice?: number;
        maxPrice?: number;
        mealType?: string;
        sort?: string;
    };
    ratesData: {
        totalHotels?: number;
        nextCursor?: string | null;
        hotels?: HotelItem[];
    };
}

export default function Index({ searchQuery, ratesData }: IndexProps) {
    const hotels = ratesData.hotels ?? [];

    // Filter states
    const [selectedStars, setSelectedStars] = useState<number[]>(
        searchQuery.starRating ? searchQuery.starRating.map(Number) : []
    );
    const [priceRange, setPriceRange] = useState<[number, number]>([
        Number(searchQuery.minPrice ?? 100000),
        Number(searchQuery.maxPrice ?? 15000000),
    ]);
    const [selectedMeal, setSelectedMeal] = useState<string>(searchQuery.mealType ?? '');
    const [sortBy, setSortBy] = useState<string>(searchQuery.sort ?? 'POPULARITY');
    const [editCheckIn, setEditCheckIn] = useState<string>(searchQuery.checkIn);
    const [editCheckOut, setEditCheckOut] = useState<string>(searchQuery.checkOut);

    const handleDateUpdate = () => {
        router.get('/hotels', {
            ...searchQuery,
            checkIn: editCheckIn,
            checkOut: editCheckOut,
        });
    };

    const formatCurrency = (val: number) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            maximumFractionDigits: 0,
        }).format(val);
    };

    const handleStarToggle = (star: number) => {
        setSelectedStars((prev) =>
            prev.includes(star) ? prev.filter((s) => s !== star) : [...prev, star]
        );
    };

    const applyFilters = (newSort?: string) => {
        router.get(
            '/hotels',
            {
                ...searchQuery,
                starRating: selectedStars,
                minPrice: priceRange[0],
                maxPrice: priceRange[1],
                mealType: selectedMeal,
                sort: newSort ?? sortBy,
            },
            {
                preserveState: true,
                preserveScroll: true,
            }
        );
    };

    const resetFilters = () => {
        setSelectedStars([]);
        setPriceRange([200000, 3000000]);
        setSelectedMeal('');
        setSortBy('POPULARITY');
        router.get('/hotels', {
            geoId: searchQuery.geoId,
            location: searchQuery.location,
            checkIn: searchQuery.checkIn,
            checkOut: searchQuery.checkOut,
            guests: searchQuery.guests,
            rooms: searchQuery.rooms,
        });
    };

    // Client-side filtering fallback for demonstration
    const filteredHotels = hotels.filter((hotel) => {
        if (selectedStars.length > 0 && !selectedStars.includes(hotel.starRating)) {
            return false;
        }
        if (hotel.lowestPrice < priceRange[0] || hotel.lowestPrice > priceRange[1]) {
            return false;
        }
        if (selectedMeal === 'BF' && hotel.mealType !== 'BF') {
            return false;
        }
        if (selectedMeal === 'RO' && hotel.mealType !== 'RO') {
            return false;
        }
        return true;
    }).sort((a, b) => {
        if (sortBy === 'PRICE') return a.lowestPrice - b.lowestPrice;
        if (sortBy === 'REVIEW') return b.reviewScore - a.reviewScore;
        return b.reviewCount - a.reviewCount;
    });

    return (
        <MainLayout activeNav="hotel">
            <Head title={`Hasil Pencarian Hotel di ${searchQuery.location} - Loka`} />

            {/* Breadcrumb & Search Summary Header */}
            <div className="bg-white border-b border-slate-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                            <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
                                <Link href="/" className="hover:text-[#0194F3]">Beranda</Link>
                                <span>/</span>
                                <span className="text-slate-800 font-medium">Pencarian Hotel</span>
                            </div>
                            <h1 className="text-xl sm:text-2xl font-black text-slate-900 flex items-center gap-2">
                                Hotel di {searchQuery.location}
                            </h1>
                            <div className="flex items-center gap-4 text-xs text-slate-500 mt-1">
                                <span className="flex items-center gap-1">
                                    <Calendar className="w-3.5 h-3.5 text-[#0194F3]" />
                                    {searchQuery.checkIn} s/d {searchQuery.checkOut}
                                </span>
                                <span>•</span>
                                <span className="flex items-center gap-1">
                                    <Users className="w-3.5 h-3.5 text-[#0194F3]" />
                                    {searchQuery.guests} Tamu, {searchQuery.rooms} Kamar
                                </span>
                            </div>
                        </div>

                        {/* Sorting Selector */}
                        <div className="flex items-center gap-3">
                            <span className="text-xs font-bold text-slate-500 whitespace-nowrap">Urutkan:</span>
                            <Select
                                value={sortBy}
                                onValueChange={(val) => {
                                    setSortBy(val);
                                    applyFilters(val);
                                }}
                            >
                                <SelectTrigger className="w-[180px] h-10 text-xs font-semibold bg-white border-slate-300">
                                    <SelectValue placeholder="Urutkan Hasil" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="POPULARITY">Paling Populer</SelectItem>
                                    <SelectItem value="PRICE">Harga Terendah</SelectItem>
                                    <SelectItem value="REVIEW">Nilai Ulasan Tertinggi</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                </div>
            </div>

            {/* Promo Carousel Above Hotel Listings */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
                <PromoCarousel activeCategory="hotel" />
            </section>

            {/* Main Content Layout with Sidebar */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                    {/* Filter Sidebar */}
                    <aside className="lg:col-span-1 space-y-6">
                        <Card className="bg-white border-slate-200 shadow-xs rounded-2xl overflow-hidden sticky top-20">
                            <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                                <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                                    <SlidersHorizontal className="w-4 h-4 text-[#0194F3]" />
                                    Filter Pencarian
                                </h3>
                                <button
                                    type="button"
                                    onClick={resetFilters}
                                    className="text-xs font-bold text-[#0194F3] hover:underline flex items-center gap-1"
                                >
                                    <RotateCcw className="w-3 h-3" />
                                    Reset
                                </button>
                            </div>

                            <div className="p-5 space-y-6">
                                {/* Price Range Slider */}
                                <div className="space-y-3">
                                    <div className="flex items-center justify-between text-xs font-bold">
                                        <span className="text-slate-800">Rentang Harga</span>
                                    </div>
                                    <Slider
                                        value={[priceRange[1]]}
                                        max={5000000}
                                        min={200000}
                                        step={50000}
                                        onValueChange={(val) => setPriceRange([priceRange[0], val[0]])}
                                        className="py-2"
                                    />
                                    <div className="flex items-center justify-between text-[11px] text-slate-600 font-semibold bg-slate-50 p-2 rounded-lg border border-slate-100">
                                        <span>{formatCurrency(priceRange[0])}</span>
                                        <span>s/d</span>
                                        <span className="text-[#0194F3]">{formatCurrency(priceRange[1])}</span>
                                    </div>
                                </div>

                                <div className="h-px bg-slate-100" />

                                {/* Star Rating Checkboxes */}
                                <div className="space-y-3">
                                    <span className="text-xs font-bold text-slate-800 block">Bintang Hotel</span>
                                    <div className="space-y-2">
                                        {[5, 4, 3, 2, 1].map((star) => (
                                            <label
                                                key={star}
                                                className="flex items-center justify-between text-xs cursor-pointer hover:bg-slate-50 p-1.5 rounded-lg transition-colors"
                                            >
                                                <div className="flex items-center space-x-2">
                                                    <Checkbox
                                                        checked={selectedStars.includes(star)}
                                                        onCheckedChange={() => handleStarToggle(star)}
                                                    />
                                                    <div className="flex items-center gap-1 text-amber-500">
                                                        {Array.from({ length: star }).map((_, idx) => (
                                                            <Star key={idx} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                                                        ))}
                                                    </div>
                                                </div>
                                                <span className="text-[11px] text-slate-400">Bintang {star}</span>
                                            </label>
                                        ))}
                                    </div>
                                </div>

                                <div className="h-px bg-slate-100" />

                                {/* Meal Type Filter */}
                                <div className="space-y-3">
                                    <span className="text-xs font-bold text-slate-800 block">Tipe Sarapan</span>
                                    <div className="space-y-2">
                                        <label className="flex items-center space-x-2 text-xs cursor-pointer">
                                            <input
                                                type="radio"
                                                name="mealType"
                                                checked={selectedMeal === ''}
                                                onChange={() => setSelectedMeal('')}
                                                className="text-[#0194F3] focus:ring-[#0194F3]"
                                            />
                                            <span>Semua Pilihan</span>
                                        </label>
                                        <label className="flex items-center space-x-2 text-xs cursor-pointer">
                                            <input
                                                type="radio"
                                                name="mealType"
                                                checked={selectedMeal === 'BF'}
                                                onChange={() => setSelectedMeal('BF')}
                                                className="text-[#0194F3] focus:ring-[#0194F3]"
                                            />
                                            <span>Termasuk Sarapan (BF)</span>
                                        </label>
                                        <label className="flex items-center space-x-2 text-xs cursor-pointer">
                                            <input
                                                type="radio"
                                                name="mealType"
                                                checked={selectedMeal === 'RO'}
                                                onChange={() => setSelectedMeal('RO')}
                                                className="text-[#0194F3] focus:ring-[#0194F3]"
                                            />
                                            <span>Tanpa Sarapan (Room Only)</span>
                                        </label>
                                    </div>
                                </div>

                                <Button
                                    onClick={() => applyFilters()}
                                    className="w-full bg-[#0194F3] hover:bg-[#007ecc] text-white font-bold h-10 rounded-xl text-xs shadow-md shadow-[#0194F3]/20"
                                >
                                    Terapkan Filter
                                </Button>
                            </div>
                        </Card>


                        {/* Destination Quick Filter Chips */}
                        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-2xs space-y-2">
                            <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                                <MapPin className="w-3.5 h-3.5 text-[#0194F3]" />
                                Pilih Kota Destinasi Hotel:
                            </span>
                            <div className="flex flex-wrap items-center gap-1.5">
                                {[
                                    { label: 'Semua Hotel (24+)', loc: 'Semua Hotel Indonesia' },
                                    { label: 'Jakarta', loc: 'Jakarta' },
                                    { label: 'Bali', loc: 'Bali' },
                                    { label: 'Bandung', loc: 'Bandung' },
                                    { label: 'Yogyakarta', loc: 'Yogyakarta' },
                                    { label: 'Surabaya', loc: 'Surabaya' },
                                    { label: 'Labuan Bajo', loc: 'Labuan Bajo' },
                                    { label: 'Lombok', loc: 'Lombok' },
                                    { label: 'Malang', loc: 'Malang' },
                                    { label: 'Medan', loc: 'Medan' },
                                    { label: 'Semarang', loc: 'Semarang' },
                                    { label: 'Solo', loc: 'Solo' },
                                    { label: 'Bogor', loc: 'Bogor' },
                                ].map((c) => (
                                    <button
                                        key={c.loc}
                                        type="button"
                                        onClick={() => {
                                            router.get('/hotels', {
                                                ...searchQuery,
                                                location: c.loc,
                                            });
                                        }}
                                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                                            (searchQuery.location === c.loc || (!searchQuery.location && c.loc === 'Semua Hotel Indonesia'))
                                                ? 'bg-[#0194F3] text-white shadow-xs'
                                                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                                        }`}
                                    >
                                        {c.label}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </aside>

                    {/* Hotel Results List */}
                    <main className="lg:col-span-3 space-y-4">
                        {/* Quick Date Modifier Bar */}
                        <Card className="bg-white border-slate-200 rounded-2xl shadow-xs overflow-hidden">
                            <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="font-bold text-slate-700 flex items-center gap-1.5">
                                        <Calendar className="w-4 h-4 text-[#0194F3]" />
                                        Tanggal Inap:
                                    </span>
                                    <input
                                        type="date"
                                        value={editCheckIn}
                                        onChange={(e) => setEditCheckIn(e.target.value)}
                                        className="h-9 px-2 border rounded-lg border-slate-300 font-semibold text-xs bg-white"
                                    />
                                    <span className="text-slate-400 font-bold">s/d</span>
                                    <input
                                        type="date"
                                        value={editCheckOut}
                                        onChange={(e) => setEditCheckOut(e.target.value)}
                                        className="h-9 px-2 border rounded-lg border-slate-300 font-semibold text-xs bg-white"
                                    />
                                </div>
                                <Button
                                    type="button"
                                    onClick={handleDateUpdate}
                                    className="h-9 px-4 bg-[#FF5E1F] hover:bg-[#e04f16] text-white font-bold rounded-lg text-xs shrink-0"
                                >
                                    Perbarui Tanggal
                                </Button>
                            </CardContent>
                        </Card>

                        {/* Destination Quick Filter Chips */}
                        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-2xs space-y-2">
                            <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                                <MapPin className="w-3.5 h-3.5 text-[#0194F3]" />
                                Pilih Kota Destinasi Hotel:
                            </span>
                            <div className="flex flex-wrap items-center gap-1.5">
                                {[
                                    { label: 'Semua Hotel (24+)', loc: 'Semua Hotel Indonesia' },
                                    { label: 'Jakarta', loc: 'Jakarta' },
                                    { label: 'Bali', loc: 'Bali' },
                                    { label: 'Bandung', loc: 'Bandung' },
                                    { label: 'Yogyakarta', loc: 'Yogyakarta' },
                                    { label: 'Surabaya', loc: 'Surabaya' },
                                    { label: 'Labuan Bajo', loc: 'Labuan Bajo' },
                                    { label: 'Lombok', loc: 'Lombok' },
                                    { label: 'Malang', loc: 'Malang' },
                                    { label: 'Medan', loc: 'Medan' },
                                    { label: 'Semarang', loc: 'Semarang' },
                                    { label: 'Solo', loc: 'Solo' },
                                    { label: 'Bogor', loc: 'Bogor' },
                                ].map((c) => (
                                    <button
                                        key={c.loc}
                                        type="button"
                                        onClick={() => {
                                            router.get('/hotels', {
                                                ...searchQuery,
                                                location: c.loc,
                                            });
                                        }}
                                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                                            (searchQuery.location === c.loc || (!searchQuery.location && c.loc === 'Semua Hotel Indonesia'))
                                                ? 'bg-[#0194F3] text-white shadow-xs'
                                                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                                        }`}
                                    >
                                        {c.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="flex items-center justify-between text-xs text-slate-500 font-semibold px-1">
                            <span>Menampilkan {filteredHotels.length} akomodasi terbaik</span>
                            <span className="text-emerald-600 flex items-center gap-1">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                Jaringan Resmi Loka Partners
                            </span>
                        </div>

                        {filteredHotels.length === 0 ? (
                            <Card className="bg-white border-slate-200 text-center py-16 px-4 rounded-2xl">
                                <CardContent className="space-y-4">
                                    <div className="w-16 h-16 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                                        <Hotel className="w-8 h-8" />
                                    </div>
                                    <h3 className="text-base font-bold text-slate-900">
                                        Tidak ada hotel yang sesuai kriteria filter
                                    </h3>
                                    <p className="text-xs text-slate-500 max-w-sm mx-auto">
                                        Coba ubah rentang harga atau kurangi filter bintang untuk menemukan pilihan hotel lainnya.
                                    </p>
                                    <Button
                                        onClick={resetFilters}
                                        variant="outline"
                                        size="sm"
                                        className="text-xs font-bold text-[#0194F3] border-[#0194F3]"
                                    >
                                        Reset Semua Filter
                                    </Button>
                                </CardContent>
                            </Card>
                        ) : (
                            filteredHotels.map((hotel) => (
                                <Card
                                    key={hotel.propertyId}
                                    className="bg-white border-slate-200 hover:shadow-lg transition-all rounded-2xl overflow-hidden group"
                                >
                                    <div className="grid grid-cols-1 md:grid-cols-12 gap-0">
                                        {/* Image Gallery Column */}
                                        <div className="md:col-span-4 relative overflow-hidden bg-slate-100 min-h-[220px]">
                                            <img
                                                src={hotel.heroImage}
                                                alt={hotel.name}
                                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                            />
                                            {hotel.isRefundable && (
                                                <Badge className="absolute top-3 left-3 bg-emerald-600 text-white font-bold text-[10px] shadow-sm">
                                                    Bisa Refund
                                                </Badge>
                                            )}
                                        </div>

                                        {/* Hotel Info Column */}
                                        <div className="md:col-span-5 p-5 flex flex-col justify-between border-b md:border-b-0 md:border-r border-slate-100">
                                            <div className="space-y-2">
                                                <div className="flex items-center gap-1 text-amber-400">
                                                    {Array.from({ length: hotel.starRating }).map((_, i) => (
                                                        <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                                                    ))}
                                                    <span className="text-[11px] font-bold text-slate-400 ml-1">Hotel Bintang {hotel.starRating}</span>
                                                </div>

                                                <Link
                                                    href={`/hotels/${hotel.propertyId}?checkIn=${searchQuery.checkIn}&checkOut=${searchQuery.checkOut}&guests=${searchQuery.guests}&rooms=${searchQuery.rooms}`}
                                                    className="block font-black text-slate-900 text-base group-hover:text-[#0194F3] transition-colors leading-snug"
                                                >
                                                    {hotel.name}
                                                </Link>

                                                <p className="text-xs text-slate-500 flex items-center gap-1">
                                                    <MapPin className="w-3.5 h-3.5 text-[#0194F3] shrink-0" />
                                                    <span className="truncate">{hotel.address}</span>
                                                </p>

                                                {/* Facilities Badges */}
                                                <div className="flex flex-wrap gap-1.5 pt-2">
                                                    {hotel.facilities.slice(0, 3).map((fac, idx) => (
                                                        <span
                                                            key={idx}
                                                            className="text-[10px] font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md"
                                                        >
                                                            {fac}
                                                        </span>
                                                    ))}
                                                </div>
                                            </div>

                                            {/* Meal & Refund Note */}
                                            <div className="pt-3 text-[11px] text-slate-500 flex items-center gap-2">
                                                <Utensils className="w-3.5 h-3.5 text-slate-400" />
                                                <span>
                                                    {hotel.mealType === 'BF'
                                                        ? 'Termasuk Sarapan Gratis'
                                                        : 'Room Only (Tanpa Sarapan)'}
                                                </span>
                                            </div>
                                        </div>

                                        {/* Price & CTA Action Column */}
                                        <div className="md:col-span-3 p-5 bg-slate-50/50 flex flex-col justify-between items-end text-right">
                                            {/* Review Score Badge */}
                                            <div className="flex items-center gap-2">
                                                <div className="text-right">
                                                    <p className="text-xs font-bold text-slate-900">
                                                        {hotel.reviewScore >= 9.0 ? 'Luar Biasa' : 'Sangat Bagus'}
                                                    </p>
                                                    <p className="text-[10px] text-slate-400">{hotel.reviewCount} ulasan</p>
                                                </div>
                                                <div className="w-9 h-9 rounded-xl bg-[#0194F3] text-white font-extrabold text-xs flex items-center justify-center shadow-xs">
                                                    {hotel.reviewScore}
                                                </div>
                                            </div>

                                            {/* Price details */}
                                            <div className="space-y-2 w-full pt-4">
                                                <div>
                                                    <p className="text-[10px] text-slate-400 font-semibold uppercase">Mulai Dari</p>
                                                    <p className="text-lg font-black text-[#0194F3] leading-none">
                                                        {formatCurrency(hotel.lowestPrice)}
                                                    </p>
                                                    <p className="text-[10px] text-slate-400 mt-1">per kamar / malam (termasuk pajak)</p>
                                                </div>

                                                {/* Action Orange CTA */}
                                                <Button
                                                    asChild
                                                    className="w-full bg-[#FF5E1F] hover:bg-[#e04f16] text-white font-bold h-10 rounded-xl shadow-md shadow-[#FF5E1F]/20 text-xs transition-transform active:scale-95"
                                                >
                                                    <Link
                                                        href={`/hotels/${hotel.propertyId}?checkIn=${searchQuery.checkIn}&checkOut=${searchQuery.checkOut}&guests=${searchQuery.guests}&rooms=${searchQuery.rooms}`}
                                                    >
                                                        Pilih Kamar
                                                        <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
                                                    </Link>
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                </Card>
                            ))
                        )}
                    </main>
                </div>
            </div>
        </MainLayout>
    );
}
