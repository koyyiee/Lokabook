import React, { useEffect, useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';
import PromoCarousel from '@/components/PromoCarousel';
import SplashIntro from '@/components/SplashIntro';
import { PageProps } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Armchair,
    ArrowLeftRight,
    Calendar,
    CalendarCheck,
    CheckCircle2,
    Coins,
    FileCheck2,
    Loader2,
    MapPin,
    Search,
    ShieldCheck,
    Star,
    Tag,
    Users,
} from 'lucide-react';
import {
    BusIcon,
    CarIcon,
    FlightIcon,
    HotelIcon,
    ShuttleIcon,
    TrainIcon,
    WhooshIcon,
} from '@/components/Icons/TransitIcons';
import axios from 'axios';

type ProductTab = 'hotel' | 'flight' | 'train' | 'whoosh' | 'bus' | 'shuttle' | 'car';

interface FeaturedHotelItem {
    propertyId: string;
    name: string;
    starRating: number;
    address: string;
    city: string;
    reviewScore: number;
    reviewCount: number;
    heroImage: string;
    lowestPrice: number;
    mealType: string;
    isRefundable: boolean;
}

interface WelcomeProps {
    featuredHotels?: FeaturedHotelItem[];
}

interface GeoSuggestion {
    geoId: string;
    name: string;
    type?: string;
}

interface DirectTicketCard {
    operator: string;
    code: string;
    classLabel: string;
    origCode: string;
    origCity: string;
    origFull: string;
    destCode: string;
    destCity: string;
    destFull: string;
    dep: string;
    arr: string;
    duration: string;
    price: number;
    badgeText: string;
}

const PRODUCT_TABS: Array<{
    id: ProductTab;
    label: string;
    Icon: React.ComponentType<{ className?: string }>;
}> = [
    { id: 'hotel', label: 'Hotel', Icon: HotelIcon },
    { id: 'flight', label: 'Tiket Pesawat', Icon: FlightIcon },
    { id: 'train', label: 'Tiket Kereta Api', Icon: TrainIcon },
    { id: 'whoosh', label: 'Tiket Whoosh', Icon: WhooshIcon },
    { id: 'bus', label: 'Tiket Bus & Travel', Icon: BusIcon },
    { id: 'shuttle', label: 'Antar Jemput Bandara', Icon: ShuttleIcon },
    { id: 'car', label: 'Rental Mobil', Icon: CarIcon },
];

const HERO_BANNERS: Record<
    ProductTab,
    {
        image: string;
        alt: string;
        eyebrow: string;
        title: string;
        subtitle: string;
    }
> = {
    hotel: {
        image: '/images/banners/hotel.jpg',
        alt: 'Pemandangan infinity pool resor pantai tepi laut saat matahari terbenam',
        eyebrow: 'AKOMODASI LOKA STAY',
        title: 'Hotel & Penginapan Nyaman Seluruh Indonesia',
        subtitle: 'Harga transparan dengan konfirmasi instan dan pembayaran aman melalui Midtrans.',
    },
    flight: {
        image: '/images/banners/flight.jpg',
        alt: 'Sayap pesawat terbang di atas awan dengan latar gunung berapi di kejauhan',
        eyebrow: 'PENERBANGAN DOMESTIK',
        title: 'Tiket Pesawat Domestik & Pemilihan Kursi Langsung',
        subtitle: 'Bandingkan jadwal Garuda Indonesia, Citilink, Batik Air, dan Super Air Jet.',
    },
    train: {
        image: '/images/banners/train.jpg',
        alt: 'Kereta api penumpang biru putih melintasi jembatan di tengah perkebunan teh hijau',
        eyebrow: 'KERETA API INDONESIA',
        title: 'Tiket Kereta Api Resmi KAI Antar Kota',
        subtitle: 'Pilih gerbong dan kursi favorit rute Gambir, Pasar Senen, Bandung, Yogyakarta, hingga Surabaya.',
    },
    whoosh: {
        image: '/images/banners/whoosh.jpg',
        alt: 'Kereta Cepat Whoosh putih merah melaju di jalur layang dengan pemandangan bukit hijau',
        eyebrow: 'KERETA CEPAT KCIC',
        title: 'Kereta Cepat Whoosh Jakarta - Bandung',
        subtitle: 'Perjalanan 30 menit Halim ke Padalarang dan Tegalluar dengan denah kursi real-time.',
    },
    bus: {
        image: '/images/banners/bus.jpg',
        alt: 'Bus eksekutif biru putih melaju di jalan tol layang berlatar pegunungan berkabut',
        eyebrow: 'BUS & TRAVEL PARTNER',
        title: 'Tiket Bus AKAP & Travel Pool Terpercaya',
        subtitle: 'Beragam rute pulau Jawa dan Bali dari Cititrans, Sinar Jaya, PO Haryanto, dan Rosalia Indah.',
    },
    shuttle: {
        image: '/images/banners/shuttle.jpg',
        alt: 'Armada shuttle MPV dan sedan hitam menunggu di area terminal keberangkatan bandara saat senja',
        eyebrow: 'ANTAR JEMPUT BANDARA',
        title: 'Transportasi Bandara Tepat Waktu Tanpa Antre',
        subtitle: 'Layanan penjemputan dari Bandara Soekarno-Hatta, Ngurah Rai, Juanda, dan YIA ke pusat kota.',
    },
    car: {
        image: '/images/banners/car.jpg',
        alt: 'Mobil SUV putih melaju di jalan tebing pantai dengan pemandangan laut biru Bali',
        eyebrow: 'RENTAL MOBIL LOKABOOK',
        title: 'Sewa Mobil Harian Lepas Kunci atau Dengan Supir',
        subtitle: 'Armada bersih dan terawat di Jakarta, Bali, Bandung, Yogyakarta, dan Surabaya.',
    },
};

const POPULAR_CITIES = [
    'Semua Hotel Indonesia',
    'Jakarta',
    'Bali',
    'Bandung',
    'Yogyakarta',
    'Surabaya',
    'Labuan Bajo',
    'Lombok',
];

const FLIGHT_LOCATIONS = [
    { value: 'CGK - Jakarta', label: 'Jakarta (CGK - Soekarno-Hatta)' },
    { value: 'DPS - Bali', label: 'Denpasar, Bali (DPS)' },
    { value: 'SUB - Surabaya', label: 'Surabaya (SUB - Juanda)' },
    { value: 'YIA - Yogyakarta', label: 'Yogyakarta (YIA)' },
    { value: 'KNO - Medan', label: 'Medan (KNO - Kualanamu)' },
    { value: 'UPG - Makassar', label: 'Makassar (UPG)' },
    { value: 'LBJ - Labuan Bajo', label: 'Labuan Bajo (LBJ)' },
    { value: 'LOP - Lombok', label: 'Lombok (LOP)' },
    { value: 'SRG - Semarang', label: 'Semarang (SRG)' },
];

const TRAIN_LOCATIONS = [
    { value: 'GMR - Jakarta Gambir', label: 'Jakarta Gambir (GMR)' },
    { value: 'PSE - Pasar Senen', label: 'Jakarta Pasar Senen (PSE)' },
    { value: 'BDG - Bandung', label: 'Bandung (BDG)' },
    { value: 'YK - Yogyakarta', label: 'Yogyakarta Tugu (YK)' },
    { value: 'SBI - Surabaya', label: 'Surabaya Pasarturi (SBI)' },
    { value: 'SMT - Semarang Tawang', label: 'Semarang Tawang (SMT)' },
    { value: 'SLO - Solo Balapan', label: 'Solo Balapan (SLO)' },
    { value: 'ML - Malang', label: 'Malang (ML)' },
];

const WHOOSH_LOCATIONS = [
    { value: 'HLM - Halim (Jakarta)', label: 'Halim - Jakarta Timur (HLM)' },
    { value: 'KWG - Karawang', label: 'Karawang (KWG)' },
    { value: 'PDL - Padalarang (Bandung)', label: 'Padalarang - Bandung (PDL)' },
    { value: 'TGL - Tegalluar', label: 'Tegalluar Summarecon (TGL)' },
];

const BUS_LOCATIONS = [
    { value: 'JKTB - Jakarta', label: 'Jakarta (Pulo Gebang / Pool)' },
    { value: 'BDGT - Bandung', label: 'Bandung (Pasteur / Pool)' },
    { value: 'SMGT - Semarang', label: 'Semarang (Krapyak / Pool)' },
    { value: 'YOGT - Yogyakarta', label: 'Yogyakarta (Giwangan)' },
    { value: 'SBYB - Surabaya', label: 'Surabaya (Bungurasih)' },
    { value: 'DPSB - Bali', label: 'Denpasar Bali (Mengwi)' },
    { value: 'MLGB - Malang', label: 'Malang (Arjosari)' },
];

const SHUTTLE_ORIGINS = [
    { value: 'CGKS - Jakarta', label: 'Bandara Soekarno-Hatta (CGK)' },
    { value: 'DPSS - Bali', label: 'Bandara I Gusti Ngurah Rai (DPS)' },
    { value: 'SUBS - Surabaya', label: 'Bandara Juanda (SUB)' },
    { value: 'YIAS - Yogyakarta', label: 'Bandara Internasional Yogyakarta (YIA)' },
    { value: 'JKTC - Jakarta Pusat', label: 'Pusat Kota Jakarta (Sudirman)' },
    { value: 'KTAS - Bali Resort', label: 'Kuta / Seminyak / Ubud Bali' },
];

const SHUTTLE_DESTINATIONS = [
    { value: 'JKTC - Jakarta Pusat', label: 'Pusat Kota Jakarta (Sudirman)' },
    { value: 'BDGC - Bandung', label: 'Bandung (Pasteur & Dipatiukur)' },
    { value: 'KTAS - Bali Resort', label: 'Kuta / Seminyak / Ubud Bali' },
    { value: 'SBYC - Surabaya Kota', label: 'Pusat Kota Surabaya (Tunjungan)' },
    { value: 'YOGC - Yogyakarta Kota', label: 'Malioboro & Pusat Yogyakarta' },
    { value: 'CGKS - Jakarta', label: 'Bandara Soekarno-Hatta (CGK)' },
    { value: 'DPSS - Bali', label: 'Bandara I Gusti Ngurah Rai (DPS)' },
];

const CAR_LOCATIONS = [
    { value: 'JKT - Jakarta', label: 'Jakarta & Jabodetabek' },
    { value: 'DPS - Bali', label: 'Bali (Kuta, Seminyak, Ubud)' },
    { value: 'BDG - Bandung', label: 'Bandung & Lembang' },
    { value: 'YOG - Yogyakarta', label: 'Yogyakarta & Sleman' },
    { value: 'SBY - Surabaya', label: 'Surabaya & Malang' },
];

const DIRECT_TICKETS: Record<Exclude<ProductTab, 'hotel'>, DirectTicketCard[]> = {
    flight: [
        {
            operator: 'Garuda Indonesia',
            code: 'GA-404',
            classLabel: 'Ekonomi',
            origCode: 'CGK',
            origCity: 'Jakarta',
            origFull: 'CGK - Jakarta',
            destCode: 'DPS',
            destCity: 'Denpasar (Bali)',
            destFull: 'DPS - Bali',
            dep: '07:15',
            arr: '10:05',
            duration: '1j 50m',
            price: 1450000,
            badgeText: 'Maskapai Resmi',
        },
        {
            operator: 'Citilink',
            code: 'QG-682',
            classLabel: 'Ekonomi',
            origCode: 'CGK',
            origCity: 'Jakarta',
            origFull: 'CGK - Jakarta',
            destCode: 'SUB',
            destCity: 'Surabaya',
            destFull: 'SUB - Surabaya',
            dep: '09:30',
            arr: '11:00',
            duration: '1j 30m',
            price: 920000,
            badgeText: 'Maskapai Resmi',
        },
        {
            operator: 'Garuda Indonesia',
            code: 'GA-412',
            classLabel: 'Bisnis',
            origCode: 'CGK',
            origCity: 'Jakarta',
            origFull: 'CGK - Jakarta',
            destCode: 'DPS',
            destCity: 'Denpasar (Bali)',
            destFull: 'DPS - Bali',
            dep: '14:00',
            arr: '16:50',
            duration: '1j 50m',
            price: 2850000,
            badgeText: 'Maskapai Resmi',
        },
        {
            operator: 'Batik Air',
            code: 'ID-6508',
            classLabel: 'Ekonomi',
            origCode: 'CGK',
            origCity: 'Jakarta',
            origFull: 'CGK - Jakarta',
            destCode: 'YIA',
            destCity: 'Yogyakarta',
            destFull: 'YIA - Yogyakarta',
            dep: '17:45',
            arr: '18:55',
            duration: '1j 10m',
            price: 1150000,
            badgeText: 'Maskapai Resmi',
        },
        {
            operator: 'Super Air Jet',
            code: 'IU-772',
            classLabel: 'Ekonomi',
            origCode: 'SUB',
            origCity: 'Surabaya',
            origFull: 'SUB - Surabaya',
            destCode: 'DPS',
            destCity: 'Denpasar (Bali)',
            destFull: 'DPS - Bali',
            dep: '19:20',
            arr: '21:15',
            duration: '55m',
            price: 880000,
            badgeText: 'Maskapai Resmi',
        },
        {
            operator: 'Garuda Indonesia',
            code: 'GA-404',
            classLabel: 'Ekonomi',
            origCode: 'CGK',
            origCity: 'Jakarta',
            origFull: 'CGK - Jakarta',
            destCode: 'LBJ',
            destCity: 'Labuan Bajo',
            destFull: 'LBJ - Labuan Bajo',
            dep: '07:15',
            arr: '10:35',
            duration: '2j 20m',
            price: 1450000,
            badgeText: 'Maskapai Resmi',
        },
    ],
    train: [
        {
            operator: 'KAI Argo Parahyangan',
            code: 'KA-34',
            classLabel: 'Eksekutif',
            origCode: 'GMR',
            origCity: 'Gambir (Jakarta)',
            origFull: 'GMR - Jakarta Gambir',
            destCode: 'BDG',
            destCity: 'Bandung',
            destFull: 'BDG - Bandung',
            dep: '06:30',
            arr: '09:15',
            duration: '2j 45m',
            price: 150000,
            badgeText: 'KAI Resmi',
        },
        {
            operator: 'KAI Taksaka',
            code: 'KA-68',
            classLabel: 'Eksekutif',
            origCode: 'GMR',
            origCity: 'Gambir (Jakarta)',
            origFull: 'GMR - Jakarta Gambir',
            destCode: 'YK',
            destCity: 'Yogyakarta',
            destFull: 'YK - Yogyakarta',
            dep: '09:20',
            arr: '15:30',
            duration: '6j 10m',
            price: 320000,
            badgeText: 'KAI Resmi',
        },
        {
            operator: 'KAI Argo Bromo Anggrek',
            code: 'KA-02',
            classLabel: 'Eksekutif',
            origCode: 'GMR',
            origCity: 'Gambir (Jakarta)',
            origFull: 'GMR - Jakarta Gambir',
            destCode: 'SBI',
            destCity: 'Surabaya',
            destFull: 'SBI - Surabaya',
            dep: '08:20',
            arr: '16:25',
            duration: '8j 05m',
            price: 550000,
            badgeText: 'KAI Resmi',
        },
        {
            operator: 'KAI Tawang Jaya Premium',
            code: 'KA-162',
            classLabel: 'Ekonomi',
            origCode: 'PSE',
            origCity: 'Pasar Senen (Jakarta)',
            origFull: 'PSE - Pasar Senen',
            destCode: 'SMT',
            destCity: 'Semarang',
            destFull: 'SMT - Semarang Tawang',
            dep: '07:15',
            arr: '12:45',
            duration: '5j 30m',
            price: 180000,
            badgeText: 'KAI Resmi',
        },
        {
            operator: 'KAI Lodaya',
            code: 'KA-92',
            classLabel: 'Eksekutif',
            origCode: 'BDG',
            origCity: 'Bandung',
            origFull: 'BDG - Bandung',
            destCode: 'SLO',
            destCity: 'Solo Balapan',
            destFull: 'SLO - Solo Balapan',
            dep: '07:05',
            arr: '15:10',
            duration: '8j 05m',
            price: 240000,
            badgeText: 'KAI Resmi',
        },
        {
            operator: 'KAI Gajayana',
            code: 'KA-56',
            classLabel: 'Eksekutif',
            origCode: 'GMR',
            origCity: 'Gambir (Jakarta)',
            origFull: 'GMR - Jakarta Gambir',
            destCode: 'ML',
            destCity: 'Malang',
            destFull: 'ML - Malang',
            dep: '18:40',
            arr: '06:16',
            duration: '11j 36m',
            price: 580000,
            badgeText: 'KAI Resmi',
        },
    ],
    whoosh: [
        {
            operator: 'KCIC Whoosh',
            code: 'G1202',
            classLabel: 'Premium Ekonomi',
            origCode: 'HLM',
            origCity: 'Halim (Jakarta)',
            origFull: 'HLM - Halim (Jakarta)',
            destCode: 'PDL',
            destCity: 'Padalarang',
            destFull: 'PDL - Padalarang (Bandung)',
            dep: '06:40',
            arr: '07:10',
            duration: '30m',
            price: 225000,
            badgeText: 'KCIC Resmi',
        },
        {
            operator: 'KCIC Whoosh',
            code: 'G1206',
            classLabel: 'Premium Ekonomi',
            origCode: 'HLM',
            origCity: 'Halim (Jakarta)',
            origFull: 'HLM - Halim (Jakarta)',
            destCode: 'TGL',
            destCity: 'Tegalluar',
            destFull: 'TGL - Tegalluar',
            dep: '08:45',
            arr: '09:17',
            duration: '32m',
            price: 225000,
            badgeText: 'KCIC Resmi',
        },
        {
            operator: 'KCIC Whoosh',
            code: 'G1210',
            classLabel: 'Bisnis',
            origCode: 'HLM',
            origCity: 'Halim (Jakarta)',
            origFull: 'HLM - Halim (Jakarta)',
            destCode: 'PDL',
            destCity: 'Padalarang',
            destFull: 'PDL - Padalarang (Bandung)',
            dep: '10:20',
            arr: '11:05',
            duration: '45m',
            price: 450000,
            badgeText: 'KCIC Resmi',
        },
        {
            operator: 'KCIC Whoosh',
            code: 'G1214',
            classLabel: 'Premium Ekonomi',
            origCode: 'PDL',
            origCity: 'Padalarang',
            origFull: 'PDL - Padalarang (Bandung)',
            destCode: 'HLM',
            destCity: 'Halim (Jakarta)',
            destFull: 'HLM - Halim (Jakarta)',
            dep: '13:00',
            arr: '13:30',
            duration: '30m',
            price: 225000,
            badgeText: 'KCIC Resmi',
        },
        {
            operator: 'KCIC Whoosh',
            code: 'G1218',
            classLabel: 'First Class',
            origCode: 'HLM',
            origCity: 'Halim (Jakarta)',
            origFull: 'HLM - Halim (Jakarta)',
            destCode: 'TGL',
            destCity: 'Tegalluar',
            destFull: 'TGL - Tegalluar',
            dep: '15:35',
            arr: '16:07',
            duration: '32m',
            price: 600000,
            badgeText: 'KCIC Resmi',
        },
        {
            operator: 'KCIC Whoosh',
            code: 'G1222',
            classLabel: 'Premium Ekonomi',
            origCode: 'TGL',
            origCity: 'Tegalluar',
            origFull: 'TGL - Tegalluar',
            destCode: 'HLM',
            destCity: 'Halim (Jakarta)',
            destFull: 'HLM - Halim (Jakarta)',
            dep: '17:00',
            arr: '17:30',
            duration: '30m',
            price: 225000,
            badgeText: 'KCIC Resmi',
        },
    ],
    bus: [
        {
            operator: 'Cititrans Executive Shuttle',
            code: 'CT-101',
            classLabel: 'Eksekutif',
            origCode: 'JKTB',
            origCity: 'Jakarta Pool',
            origFull: 'JKTB - Jakarta',
            destCode: 'BDGT',
            destCity: 'Bandung Pasteur',
            destFull: 'BDGT - Bandung',
            dep: '07:00',
            arr: '10:00',
            duration: '3j 00m',
            price: 175000,
            badgeText: 'Bus Partner',
        },
        {
            operator: 'Sinar Jaya Suite Class',
            code: 'SJ-204',
            classLabel: 'Sleeper',
            origCode: 'JKTB',
            origCity: 'Pulo Gebang',
            origFull: 'JKTB - Jakarta',
            destCode: 'SMGT',
            destCity: 'Semarang',
            destFull: 'SMGT - Semarang',
            dep: '09:30',
            arr: '15:30',
            duration: '6j 00m',
            price: 320000,
            badgeText: 'Bus Partner',
        },
        {
            operator: 'PO Haryanto Executive',
            code: 'HR-088',
            classLabel: 'Eksekutif',
            origCode: 'JKTB',
            origCity: 'Kp. Rambutan',
            origFull: 'JKTB - Jakarta',
            destCode: 'YOGT',
            destCity: 'Yogyakarta',
            destFull: 'YOGT - Yogyakarta',
            dep: '14:00',
            arr: '21:30',
            duration: '7j 30m',
            price: 295000,
            badgeText: 'Bus Partner',
        },
        {
            operator: 'Rosalia Indah Double Decker',
            code: 'RI-412',
            classLabel: 'Bisnis',
            origCode: 'JKTB',
            origCity: 'Pulo Gebang',
            origFull: 'JKTB - Jakarta',
            destCode: 'SBYB',
            destCity: 'Surabaya',
            destFull: 'SBYB - Surabaya',
            dep: '18:30',
            arr: '02:30',
            duration: '8j 00m',
            price: 265000,
            badgeText: 'Bus Partner',
        },
        {
            operator: 'Jackal Holidays Luxury',
            code: 'JH-505',
            classLabel: 'Eksekutif',
            origCode: 'BDGT',
            origCity: 'Bandung Pasteur',
            origFull: 'BDGT - Bandung',
            destCode: 'JKTB',
            destCity: 'Jakarta Pusat',
            destFull: 'JKTB - Jakarta',
            dep: '20:00',
            arr: '22:45',
            duration: '2j 45m',
            price: 165000,
            badgeText: 'Bus Partner',
        },
        {
            operator: 'Sinar Jaya Suite Class',
            code: 'SJ-204',
            classLabel: 'Sleeper',
            origCode: 'SBYB',
            origCity: 'Surabaya',
            origFull: 'SBYB - Surabaya',
            destCode: 'DPSB',
            destCity: 'Denpasar (Bali)',
            destFull: 'DPSB - Bali',
            dep: '09:30',
            arr: '15:30',
            duration: '6j 00m',
            price: 320000,
            badgeText: 'Bus Partner',
        },
    ],
    shuttle: [
        {
            operator: 'Golden Bird Airport MPV',
            code: 'GB-01',
            classLabel: 'Private MPV',
            origCode: 'CGKS',
            origCity: 'Bandara CGK',
            origFull: 'CGKS - Jakarta',
            destCode: 'JKTC',
            destCity: 'Pusat Jakarta',
            destFull: 'JKTC - Jakarta Pusat',
            dep: '06:00',
            arr: '06:45',
            duration: '45m',
            price: 240000,
            badgeText: 'Resmi Bandara',
        },
        {
            operator: 'DAMRI Express Bandara',
            code: 'DM-12',
            classLabel: 'Ekonomi',
            origCode: 'CGKS',
            origCity: 'Bandara CGK',
            origFull: 'CGKS - Jakarta',
            destCode: 'JKTC',
            destCity: 'Sudirman / Gambir',
            destFull: 'JKTC - Jakarta Pusat',
            dep: '08:30',
            arr: '09:30',
            duration: '1j 00m',
            price: 85000,
            badgeText: 'Resmi Bandara',
        },
        {
            operator: 'Bluebird Executive Sedan',
            code: 'BB-09',
            classLabel: 'Eksekutif',
            origCode: 'DPSS',
            origCity: 'Bandara Ngurah Rai',
            origFull: 'DPSS - Bali',
            destCode: 'KTAS',
            destCity: 'Kuta / Ubud Bali',
            destFull: 'KTAS - Bali Resort',
            dep: '12:00',
            arr: '12:40',
            duration: '40m',
            price: 280000,
            badgeText: 'Resmi Bandara',
        },
        {
            operator: 'Cititrans Airport Shuttle',
            code: 'CA-22',
            classLabel: 'Eksekutif',
            origCode: 'CGKS',
            origCity: 'Bandara CGK',
            origFull: 'CGKS - Jakarta',
            destCode: 'BDGC',
            destCity: 'Bandung Pasteur',
            destFull: 'BDGC - Bandung',
            dep: '15:30',
            arr: '17:45',
            duration: '2j 15m',
            price: 195000,
            badgeText: 'Resmi Bandara',
        },
        {
            operator: 'Big Bird VIP Shuttle',
            code: 'BG-30',
            classLabel: 'Bisnis',
            origCode: 'YIAS',
            origCity: 'Bandara YIA',
            origFull: 'YIAS - Yogyakarta',
            destCode: 'YOGC',
            destCity: 'Malioboro',
            destFull: 'YOGC - Yogyakarta Kota',
            dep: '20:00',
            arr: '20:45',
            duration: '45m',
            price: 210000,
            badgeText: 'Resmi Bandara',
        },
        {
            operator: 'Golden Bird Airport MPV',
            code: 'GB-01',
            classLabel: 'Private MPV',
            origCode: 'SUBS',
            origCity: 'Bandara Juanda',
            origFull: 'SUBS - Surabaya',
            destCode: 'SBYC',
            destCity: 'Surabaya Kota',
            destFull: 'SBYC - Surabaya Kota',
            dep: '06:00',
            arr: '06:45',
            duration: '45m',
            price: 240000,
            badgeText: 'Resmi Bandara',
        },
    ],
    car: [
        {
            operator: 'Toyota Avanza Veloz 1.5',
            code: 'CAR-AVZ',
            classLabel: 'Lepas Kunci',
            origCode: 'JKT',
            origCity: 'Jakarta Pool',
            origFull: 'JKT - Jakarta',
            destCode: 'JKTR',
            destCity: 'Jabodetabek',
            destFull: 'JKTR',
            dep: '08:00',
            arr: '20:00',
            duration: '12 Jam',
            price: 375000,
            badgeText: 'Armada Terverifikasi',
        },
        {
            operator: 'Toyota Innova Zenix Hybrid',
            code: 'CAR-ZNX',
            classLabel: 'Dengan Supir',
            origCode: 'DPS',
            origCity: 'Bali Pool',
            origFull: 'DPS - Bali',
            destCode: 'DPSR',
            destCity: 'All-Area Bali',
            destFull: 'DPSR',
            dep: '09:00',
            arr: '21:00',
            duration: '12 Jam',
            price: 720000,
            badgeText: 'Armada Terverifikasi',
        },
        {
            operator: 'Honda Brio Satya RS',
            code: 'CAR-BRO',
            classLabel: 'Lepas Kunci',
            origCode: 'BDG',
            origCity: 'Bandung Pool',
            origFull: 'BDG - Bandung',
            destCode: 'BDGR',
            destCity: 'Bandung & Lembang',
            destFull: 'BDGR',
            dep: '10:00',
            arr: '22:00',
            duration: '12 Jam',
            price: 310000,
            badgeText: 'Armada Terverifikasi',
        },
        {
            operator: 'Toyota HiAce Commuter 14-Seat',
            code: 'CAR-HCE',
            classLabel: 'Dengan Supir',
            origCode: 'YOG',
            origCity: 'Yogyakarta Pool',
            origFull: 'YOG - Yogyakarta',
            destCode: 'YOGR',
            destCity: 'Jogja & Magelang',
            destFull: 'YOGR',
            dep: '07:30',
            arr: '19:30',
            duration: '12 Jam',
            price: 1250000,
            badgeText: 'Armada Terverifikasi',
        },
        {
            operator: 'Mitsubishi Xpander Ultimate',
            code: 'CAR-XPN',
            classLabel: 'Dengan Supir',
            origCode: 'SBY',
            origCity: 'Surabaya Pool',
            origFull: 'SBY - Surabaya',
            destCode: 'SBYR',
            destCity: 'Surabaya & Batu',
            destFull: 'SBYR',
            dep: '13:00',
            arr: '01:00',
            duration: '12 Jam',
            price: 550000,
            badgeText: 'Armada Terverifikasi',
        },
        {
            operator: 'Toyota Innova Zenix Hybrid',
            code: 'CAR-ZNX',
            classLabel: 'Dengan Supir',
            origCode: 'JKT',
            origCity: 'Jakarta Pool',
            origFull: 'JKT - Jakarta',
            destCode: 'JKTR',
            destCity: 'Jabodetabek',
            destFull: 'JKTR',
            dep: '09:00',
            arr: '21:00',
            duration: '12 Jam',
            price: 720000,
            badgeText: 'Armada Terverifikasi',
        },
    ],
};

function formatCurrency(amount: number): string {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(amount);
}

export default function Welcome({ featuredHotels = [] }: WelcomeProps) {
    const { auth } = usePage<PageProps>().props;
    const isAdmin = auth?.user?.role === 'ADMIN';
    const todayStr = new Date().toISOString().split('T')[0];
    const tomorrowObj = new Date();
    tomorrowObj.setDate(tomorrowObj.getDate() + 1);
    const tomorrowStr = tomorrowObj.toISOString().split('T')[0];

    const [activeTab, setActiveTab] = useState<ProductTab>('hotel');

    // Hotel Search State
    const [hotelLocation, setHotelLocation] = useState('Jakarta');
    const [geoSuggestions, setGeoSuggestions] = useState<GeoSuggestion[]>([]);
    const [showGeoDropdown, setShowGeoDropdown] = useState(false);
    const [geoLoading, setGeoLoading] = useState(false);
    const [checkInDate, setCheckInDate] = useState(todayStr);
    const [checkOutDate, setCheckOutDate] = useState(tomorrowStr);
    const [guestsCount, setGuestsCount] = useState('2');
    const [roomsCount, setRoomsCount] = useState('1');

    // Unified Transport Search State per mode defaults
    const [flightTripMode, setFlightTripMode] = useState<'oneway' | 'roundtrip'>('oneway');
    const [origin, setOrigin] = useState('CGK - Jakarta');
    const [destination, setDestination] = useState('DPS - Bali');
    const [travelDate, setTravelDate] = useState(todayStr);
    const [returnDate, setReturnDate] = useState(tomorrowStr);
    const [transportClass, setTransportClass] = useState('ALL');

    const handleSwitchTab = (tab: ProductTab) => {
        setActiveTab(tab);
        setTransportClass('ALL');

        if (tab === 'flight') {
            setOrigin('CGK - Jakarta');
            setDestination('DPS - Bali');
        } else if (tab === 'train') {
            setOrigin('GMR - Jakarta Gambir');
            setDestination('BDG - Bandung');
        } else if (tab === 'whoosh') {
            setOrigin('HLM - Halim (Jakarta)');
            setDestination('PDL - Padalarang (Bandung)');
        } else if (tab === 'bus') {
            setOrigin('JKTB - Jakarta');
            setDestination('BDGT - Bandung');
        } else if (tab === 'shuttle') {
            setOrigin('CGKS - Jakarta');
            setDestination('JKTC - Jakarta Pusat');
        } else if (tab === 'car') {
            setOrigin('JKT - Jakarta');
            setDestination('ALL');
        }
    };

    // Debounced Traveloka Geo API autocomplete
    useEffect(() => {
        if (activeTab !== 'hotel' || hotelLocation.trim().length < 2) {
            setGeoSuggestions([]);
            return;
        }

        const timer = window.setTimeout(async () => {
            setGeoLoading(true);
            try {
                const res = await axios.get('/api/hotels/geo', {
                    params: { query: hotelLocation.trim() },
                });
                const raw = res.data;
                const items = (
                    Array.isArray(raw) ? raw : (raw?.geos ?? raw?.data ?? [])
                ) as GeoSuggestion[];
                setGeoSuggestions(Array.isArray(items) ? items.slice(0, 6) : []);
            } catch {
                setGeoSuggestions([]);
            } finally {
                setGeoLoading(false);
            }
        }, 280);

        return () => window.clearTimeout(timer);
    }, [hotelLocation, activeTab]);

    const applyQuickDate = (offsetDays: number) => {
        const start = new Date();
        start.setDate(start.getDate() + offsetDays);
        const startStr = start.toISOString().split('T')[0];

        if (activeTab === 'hotel') {
            const end = new Date(start);
            end.setDate(end.getDate() + 1);
            setCheckInDate(startStr);
            setCheckOutDate(end.toISOString().split('T')[0]);
        } else {
            setTravelDate(startStr);
        }
    };

    const handleSwapRoutes = () => {
        if (activeTab === 'car') return;
        const prevOrig = origin;
        setOrigin(destination);
        setDestination(prevOrig);
    };

    const handleHotelSearch = (e: React.FormEvent) => {
        e.preventDefault();
        setShowGeoDropdown(false);
        router.get('/hotels', {
            location: hotelLocation || 'Semua Hotel Indonesia',
            checkIn: checkInDate,
            checkOut: checkOutDate,
            guests: guestsCount,
            rooms: roomsCount,
        });
    };

    const handleTransportSearch = (e: React.FormEvent) => {
        e.preventDefault();
        if (activeTab === 'hotel') return;
        const backendType = activeTab.toUpperCase();
        router.get('/transports', {
            type: backendType,
            origin: origin,
            destination: activeTab === 'car' ? '' : destination,
            date: travelDate,
            class: transportClass === 'ALL' ? '' : transportClass,
        });
    };

    const handleDirectPickTicket = (item: DirectTicketCard) => {
        if (activeTab === 'hotel') return;
        router.get('/transports', {
            type: activeTab.toUpperCase(),
            origin: item.origFull,
            destination: activeTab === 'car' ? '' : item.destFull,
            date: travelDate,
            code: item.code,
            operator: item.operator,
            autoSelect: '1',
        });
    };

    const banner = HERO_BANNERS[activeTab];
    const currentLocations =
        activeTab === 'flight'
            ? FLIGHT_LOCATIONS
            : activeTab === 'train'
                ? TRAIN_LOCATIONS
                : activeTab === 'whoosh'
                    ? WHOOSH_LOCATIONS
                    : activeTab === 'bus'
                        ? BUS_LOCATIONS
                        : activeTab === 'shuttle'
                            ? SHUTTLE_ORIGINS
                            : CAR_LOCATIONS;

    const currentDestinations =
        activeTab === 'shuttle' ? SHUTTLE_DESTINATIONS : currentLocations;

    const classOptions =
        activeTab === 'flight'
            ? [
                  { value: 'ALL', label: 'Semua Kelas' },
                  { value: 'EKONOMI', label: 'Ekonomi' },
                  { value: 'BISNIS', label: 'Bisnis' },
              ]
            : activeTab === 'train'
                ? [
                      { value: 'ALL', label: 'Semua Kelas' },
                      { value: 'EKSEKUTIF', label: 'Eksekutif' },
                      { value: 'EKONOMI', label: 'Ekonomi' },
                  ]
                : activeTab === 'whoosh'
                    ? [
                          { value: 'ALL', label: 'Semua Kelas' },
                          { value: 'PREMIUM EKONOMI', label: 'Premium Ekonomi' },
                          { value: 'BISNIS', label: 'Bisnis' },
                          { value: 'FIRST CLASS', label: 'First Class' },
                      ]
                    : activeTab === 'bus'
                        ? [
                              { value: 'ALL', label: 'Semua Kelas' },
                              { value: 'EKSEKUTIF', label: 'Eksekutif' },
                              { value: 'SLEEPER', label: 'Suite Sleeper' },
                              { value: 'BISNIS', label: 'Bisnis' },
                          ]
                        : activeTab === 'shuttle'
                            ? [
                                  { value: 'ALL', label: 'Semua Armada' },
                                  { value: 'PRIVATE MPV', label: 'Private MPV' },
                                  { value: 'EKSEKUTIF', label: 'Eksekutif Sedan / Shuttle' },
                                  { value: 'EKONOMI', label: 'Bus Bandara DAMRI' },
                              ]
                            : [
                                  { value: 'ALL', label: 'Semua Paket' },
                                  { value: 'LEPAS KUNCI', label: 'Lepas Kunci (Self Drive)' },
                                  { value: 'DENGAN SUPIR', label: 'Dengan Pengemudi (Supir)' },
                              ];

    const activeDateForQuickPills = activeTab === 'hotel' ? checkInDate : travelDate;

    return (
        <MainLayout>
            <SplashIntro />
            <Head title="LokaBook - Pemesanan Hotel, Pesawat, Kereta, Bus & Rental Mobil" />

            {/* Top Product Navigation Bar */}
            <nav aria-label="Kategori Layanan LokaBook" className="bg-white border-b border-slate-200 sticky top-16 z-30">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto py-2.5">
                        {PRODUCT_TABS.map((tab) => {
                            const IconComp = tab.Icon;
                            const isActive = activeTab === tab.id;
                            return (
                                <button
                                    key={tab.id}
                                    type="button"
                                    onClick={() => handleSwitchTab(tab.id)}
                                    aria-pressed={isActive}
                                    className={`inline-flex items-center gap-2 px-3.5 sm:px-4 min-h-[44px] rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0194F3] cursor-pointer ${
                                        isActive
                                            ? 'bg-[#E8F6FF] text-[#0070BA] border border-[#0194F3]/30 shadow-2xs'
                                            : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900 border border-transparent'
                                    }`}
                                >
                                    <IconComp
                                        className={`w-4 h-4 shrink-0 ${
                                            isActive ? 'text-[#0194F3]' : 'text-slate-500'
                                        }`}
                                    />
                                    <span>{tab.label}</span>
                                </button>
                            );
                        })}
                    </div>
                </div>
            </nav>

            {/* Panoramic Hero Banner (Real <img> tag with high-contrast scrim overlay) */}
            <section className="relative w-full h-[270px] sm:h-[320px] lg:h-[360px] bg-slate-900 overflow-hidden">
                <img
                    src={banner.image}
                    alt={banner.alt}
                    width={1920}
                    height={1080}
                    fetchPriority="high"
                    decoding="async"
                    className="w-full h-full object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-slate-950/15" />

                <div className="absolute inset-x-0 bottom-12 sm:bottom-14">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="max-w-2xl space-y-1.5">
                            <span className="inline-block px-2.5 py-1 rounded-md bg-[#0070BA] text-white text-[11px] font-bold tracking-wide">
                                {banner.eyebrow}
                            </span>
                            <h1 className="text-xl sm:text-3xl font-extrabold text-white tracking-tight leading-snug drop-shadow-xs">
                                {banner.title}
                            </h1>
                            <p className="text-xs sm:text-sm text-slate-100 font-medium leading-relaxed">
                                {banner.subtitle}
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Floating Search Widget */}
            <section aria-label="Formulir Pencarian LokaBook" className="relative z-20 -mt-8 sm:-mt-10 pb-6">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-lg p-5 sm:p-6">
                        {activeTab === 'hotel' ? (
                            <form onSubmit={handleHotelSearch} className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-end">
                                    {/* Destination + Geo Autocomplete */}
                                    <div className="md:col-span-5 relative">
                                        <label
                                            htmlFor="hotel-location"
                                            className="block text-xs font-bold text-slate-700 mb-1.5"
                                        >
                                            Kota atau Nama Hotel Tujuan
                                        </label>
                                        <div className="relative">
                                            <MapPin className="w-4 h-4 text-[#0194F3] absolute left-3.5 top-3.5 pointer-events-none" />
                                            <Input
                                                id="hotel-location"
                                                value={hotelLocation}
                                                onFocus={() => setShowGeoDropdown(true)}
                                                onBlur={() => window.setTimeout(() => setShowGeoDropdown(false), 180)}
                                                onChange={(e) => {
                                                    setHotelLocation(e.target.value);
                                                    setShowGeoDropdown(true);
                                                }}
                                                placeholder="Ketik kota, misal Jakarta, Bali, Bandung..."
                                                className="pl-10 h-11 text-sm font-semibold border-slate-300 bg-slate-50/70"
                                            />
                                        </div>

                                        {showGeoDropdown && (
                                            <div className="absolute left-0 right-0 top-full mt-1.5 bg-white border border-slate-200 rounded-xl shadow-xl z-40 p-2 space-y-1 max-h-64 overflow-y-auto">
                                                {geoLoading && (
                                                    <div className="flex items-center gap-2 px-3 py-2 text-xs text-slate-500">
                                                        <Loader2 className="w-3.5 h-3.5 animate-spin text-[#0194F3]" />
                                                        <span>Mencari lokasi melalui Traveloka Geo API...</span>
                                                    </div>
                                                )}
                                                {geoSuggestions.length > 0 && (
                                                    <div className="space-y-0.5 border-b border-slate-100 pb-1.5 mb-1">
                                                        <p className="px-2.5 py-1 text-[10px] font-bold text-[#0070BA] uppercase">
                                                            Hasil Pencarian Geo API
                                                        </p>
                                                        {geoSuggestions.map((g) => (
                                                            <button
                                                                key={g.geoId}
                                                                type="button"
                                                                onMouseDown={() => {
                                                                    setHotelLocation(g.name);
                                                                    setShowGeoDropdown(false);
                                                                }}
                                                                className="w-full text-left px-3 py-2 rounded-lg text-xs font-semibold text-slate-800 hover:bg-[#E8F6FF] hover:text-[#0070BA] flex items-center gap-2 cursor-pointer"
                                                            >
                                                                <MapPin className="w-3.5 h-3.5 text-[#0194F3] shrink-0" />
                                                                <span>{g.name}</span>
                                                            </button>
                                                        ))}
                                                    </div>
                                                )}
                                                <p className="px-2.5 py-1 text-[10px] font-bold text-slate-500 uppercase">
                                                    Destinasi Populer
                                                </p>
                                                <div className="flex flex-wrap gap-1.5 px-2 pb-1">
                                                    {POPULAR_CITIES.map((city) => (
                                                        <button
                                                            key={city}
                                                            type="button"
                                                            onMouseDown={() => {
                                                                setHotelLocation(city);
                                                                setShowGeoDropdown(false);
                                                            }}
                                                            className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-[#E8F6FF] text-slate-700 hover:text-[#0070BA] text-xs font-semibold cursor-pointer"
                                                        >
                                                            {city}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    {/* Check-In Date */}
                                    <div className="md:col-span-2">
                                        <label
                                            htmlFor="hotel-checkin"
                                            className="block text-xs font-bold text-slate-700 mb-1.5"
                                        >
                                            Check-in
                                        </label>
                                        <div className="relative">
                                            <Calendar className="w-4 h-4 text-slate-500 absolute left-3 top-3.5 pointer-events-none" />
                                            <Input
                                                id="hotel-checkin"
                                                type="date"
                                                value={checkInDate}
                                                onChange={(e) => setCheckInDate(e.target.value)}
                                                className="pl-9 h-11 text-xs font-semibold border-slate-300 bg-slate-50/70"
                                            />
                                        </div>
                                    </div>

                                    {/* Check-Out Date */}
                                    <div className="md:col-span-2">
                                        <label
                                            htmlFor="hotel-checkout"
                                            className="block text-xs font-bold text-slate-700 mb-1.5"
                                        >
                                            Check-out
                                        </label>
                                        <div className="relative">
                                            <Calendar className="w-4 h-4 text-slate-500 absolute left-3 top-3.5 pointer-events-none" />
                                            <Input
                                                id="hotel-checkout"
                                                type="date"
                                                value={checkOutDate}
                                                onChange={(e) => setCheckOutDate(e.target.value)}
                                                className="pl-9 h-11 text-xs font-semibold border-slate-300 bg-slate-50/70"
                                            />
                                        </div>
                                    </div>

                                    {/* Guests & Rooms */}
                                    <div className="md:col-span-1">
                                        <label
                                            htmlFor="hotel-guests"
                                            className="block text-xs font-bold text-slate-700 mb-1.5"
                                        >
                                            Tamu / Kmr
                                        </label>
                                        <Select
                                            value={`${guestsCount}-${roomsCount}`}
                                            onValueChange={(val) => {
                                                const [g, r] = val.split('-');
                                                setGuestsCount(g);
                                                setRoomsCount(r);
                                            }}
                                        >
                                            <SelectTrigger id="hotel-guests" className="h-11 text-xs font-semibold border-slate-300 bg-slate-50/70">
                                                <Users className="w-3.5 h-3.5 text-slate-500 mr-1 shrink-0" />
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="1-1" className="text-xs">1 Tamu, 1 Kmr</SelectItem>
                                                <SelectItem value="2-1" className="text-xs">2 Tamu, 1 Kmr</SelectItem>
                                                <SelectItem value="4-2" className="text-xs">4 Tamu, 2 Kmr</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    {/* Submit Button */}
                                    <div className="md:col-span-2">
                                        <Button
                                            type="submit"
                                            className="w-full h-11 bg-[#C83E06] hover:bg-[#A63203] text-white font-bold rounded-xl shadow-md shadow-[#C83E06]/20 text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
                                        >
                                            <Search className="w-4 h-4" />
                                            <span>Cari Hotel</span>
                                        </Button>
                                    </div>
                                </div>

                                {/* Preserved Quick Date Selector Pills */}
                                <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-slate-100">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="text-xs font-semibold text-slate-600">Pilih Tanggal Cepat:</span>
                                        {[
                                            { label: 'Hari Ini', offset: 0 },
                                            { label: 'Besok', offset: 1 },
                                            { label: 'Lusa', offset: 2 },
                                            { label: '+1 Minggu', offset: 7 },
                                        ].map((item) => {
                                            const d = new Date();
                                            d.setDate(d.getDate() + item.offset);
                                            const iso = d.toISOString().split('T')[0];
                                            const isSelected = activeDateForQuickPills === iso;
                                            return (
                                                <button
                                                    key={item.label}
                                                    type="button"
                                                    onClick={() => applyQuickDate(item.offset)}
                                                    className={`px-3.5 min-h-[44px] rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                                                        isSelected
                                                            ? 'bg-[#0070BA] text-white border-[#0070BA]'
                                                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                                                    }`}
                                                >
                                                    {item.label}
                                                </button>
                                            );
                                        })}
                                    </div>

                                    <div className="flex items-center gap-1.5 text-xs text-slate-600 font-medium">
                                        <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                                        <span>Terintegrasi Loka Partners & Traveloka Geo API</span>
                                    </div>
                                </div>
                            </form>
                        ) : (
                            <form onSubmit={handleTransportSearch} className="space-y-4">
                                {activeTab === 'flight' && (
                                    <div className="flex flex-wrap items-center gap-2">
                                        {[
                                            { id: 'oneway' as const, label: 'Sekali Jalan' },
                                            { id: 'roundtrip' as const, label: 'Pulang Pergi' },
                                        ].map((opt) => (
                                            <button
                                                key={opt.id}
                                                type="button"
                                                onClick={() => setFlightTripMode(opt.id)}
                                                className={`px-4 min-h-[44px] rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                                                    flightTripMode === opt.id
                                                        ? 'bg-[#E8F6FF] text-[#0070BA] border-[#0194F3]/40'
                                                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                                                }`}
                                            >
                                                {opt.label}
                                            </button>
                                        ))}
                                    </div>
                                )}

                                <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-end">
                                    {/* Origin Selector with mode-specific Icon */}
                                    <div className={activeTab === 'car' ? 'md:col-span-5' : 'md:col-span-3'}>
                                        <label
                                            htmlFor="transport-origin"
                                            className="block text-xs font-bold text-slate-700 mb-1.5"
                                        >
                                            {activeTab === 'car'
                                                ? 'Kota Pengambilan Mobil'
                                                : activeTab === 'shuttle'
                                                    ? 'Lokasi Penjemputan / Bandara'
                                                    : 'Dari'}
                                        </label>
                                        <Select value={origin} onValueChange={setOrigin}>
                                            <SelectTrigger
                                                id="transport-origin"
                                                className="h-11 text-xs font-semibold border-slate-300 bg-slate-50/70"
                                            >
                                                <div className="flex items-center gap-2 truncate">
                                                    {activeTab === 'flight' && <FlightIcon className="w-4 h-4 text-[#0194F3] shrink-0" />}
                                                    {activeTab === 'train' && <TrainIcon className="w-4 h-4 text-[#0194F3] shrink-0" />}
                                                    {activeTab === 'whoosh' && <WhooshIcon className="w-4 h-4 text-[#FF5E1F] shrink-0" />}
                                                    {activeTab === 'bus' && <BusIcon className="w-4 h-4 text-[#0194F3] shrink-0" />}
                                                    {activeTab === 'shuttle' && <ShuttleIcon className="w-4 h-4 text-[#0194F3] shrink-0" />}
                                                    {activeTab === 'car' && <CarIcon className="w-4 h-4 text-[#0194F3] shrink-0" />}
                                                    <SelectValue />
                                                </div>
                                            </SelectTrigger>
                                            <SelectContent>
                                                {currentLocations.map((loc) => (
                                                    <SelectItem key={loc.value} value={loc.value} className="text-xs">
                                                        {loc.label}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    {/* Swap & Destination */}
                                    {activeTab !== 'car' && (
                                        <>
                                            <div className="md:col-span-1 flex justify-center">
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    onClick={handleSwapRoutes}
                                                    aria-label="Tukar lokasi asal dan tujuan"
                                                    className="w-11 h-11 rounded-full border-slate-300 text-[#0194F3] hover:bg-[#E8F6FF] p-0 shrink-0 cursor-pointer"
                                                >
                                                    <ArrowLeftRight className="w-4 h-4" />
                                                </Button>
                                            </div>

                                            <div className="md:col-span-3">
                                                <label
                                                    htmlFor="transport-destination"
                                                    className="block text-xs font-bold text-slate-700 mb-1.5"
                                                >
                                                    {activeTab === 'shuttle' ? 'Tujuan Pengantaran' : 'Ke'}
                                                </label>
                                                <Select value={destination} onValueChange={setDestination}>
                                                    <SelectTrigger
                                                        id="transport-destination"
                                                        className="h-11 text-xs font-semibold border-slate-300 bg-slate-50/70"
                                                    >
                                                        <div className="flex items-center gap-2 truncate">
                                                            {activeTab === 'flight' && <FlightIcon className="w-4 h-4 text-[#0194F3] shrink-0" />}
                                                            {activeTab === 'train' && <TrainIcon className="w-4 h-4 text-[#0194F3] shrink-0" />}
                                                            {activeTab === 'whoosh' && <WhooshIcon className="w-4 h-4 text-[#FF5E1F] shrink-0" />}
                                                            {activeTab === 'bus' && <BusIcon className="w-4 h-4 text-[#0194F3] shrink-0" />}
                                                            {activeTab === 'shuttle' && <ShuttleIcon className="w-4 h-4 text-[#0194F3] shrink-0" />}
                                                            <SelectValue />
                                                        </div>
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        {currentDestinations.map((loc) => (
                                                            <SelectItem key={loc.value} value={loc.value} className="text-xs">
                                                                {loc.label}
                                                            </SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                        </>
                                    )}

                                    {/* Travel Date */}
                                    <div className={activeTab === 'car' ? 'md:col-span-3' : 'md:col-span-2'}>
                                        <label
                                            htmlFor="transport-date"
                                            className="block text-xs font-bold text-slate-700 mb-1.5"
                                        >
                                            {activeTab === 'car' ? 'Tanggal Mulai Sewa' : 'Tanggal Berangkat'}
                                        </label>
                                        <div className="relative">
                                            <Calendar className="w-4 h-4 text-slate-500 absolute left-3 top-3.5 pointer-events-none" />
                                            <Input
                                                id="transport-date"
                                                type="date"
                                                value={travelDate}
                                                onChange={(e) => setTravelDate(e.target.value)}
                                                className="pl-9 h-11 text-xs font-semibold border-slate-300 bg-slate-50/70"
                                            />
                                        </div>
                                    </div>

                                    {/* Return Date for Roundtrip Flight */}
                                    {activeTab === 'flight' && flightTripMode === 'roundtrip' && (
                                        <div className="md:col-span-2">
                                            <label
                                                htmlFor="transport-return"
                                                className="block text-xs font-bold text-slate-700 mb-1.5"
                                            >
                                                Tanggal Pulang
                                            </label>
                                            <Input
                                                id="transport-return"
                                                type="date"
                                                value={returnDate}
                                                onChange={(e) => setReturnDate(e.target.value)}
                                                className="h-11 text-xs font-semibold border-slate-300 bg-slate-50/70"
                                            />
                                        </div>
                                    )}

                                    {/* Class / Package Filter */}
                                    <div
                                        className={
                                            activeTab === 'car'
                                                ? 'md:col-span-2'
                                                : activeTab === 'flight' && flightTripMode === 'roundtrip'
                                                    ? 'md:col-span-12 lg:col-span-2'
                                                    : 'md:col-span-1'
                                        }
                                    >
                                        <label
                                            htmlFor="transport-class"
                                            className="block text-xs font-bold text-slate-700 mb-1.5"
                                        >
                                            {activeTab === 'car' ? 'Paket Sewa' : 'Kelas'}
                                        </label>
                                        <Select value={transportClass} onValueChange={setTransportClass}>
                                            <SelectTrigger id="transport-class" className="h-11 text-xs font-semibold border-slate-300 bg-slate-50/70">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {classOptions.map((c) => (
                                                    <SelectItem key={c.value} value={c.value} className="text-xs">
                                                        {c.label}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    {/* Search Submit */}
                                    <div
                                        className={
                                            activeTab === 'car'
                                                ? 'md:col-span-2'
                                                : activeTab === 'flight' && flightTripMode === 'roundtrip'
                                                    ? 'md:col-span-12 lg:col-span-2'
                                                    : 'md:col-span-2'
                                        }
                                    >
                                        <Button
                                            type="submit"
                                            className="w-full h-11 bg-[#C83E06] hover:bg-[#A63203] text-white font-bold rounded-xl shadow-md shadow-[#C83E06]/20 text-xs sm:text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
                                        >
                                            <Search className="w-4 h-4" />
                                            <span>
                                                {activeTab === 'car' ? 'Cari Armada' : 'Cari Tiket'}
                                            </span>
                                        </Button>
                                    </div>
                                </div>

                                {/* Preserved Quick Date Selector Pills */}
                                <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-slate-100">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="text-xs font-semibold text-slate-600">Pilih Tanggal Cepat:</span>
                                        {[
                                            { label: 'Hari Ini', offset: 0 },
                                            { label: 'Besok', offset: 1 },
                                            { label: 'Lusa', offset: 2 },
                                            { label: '+1 Minggu', offset: 7 },
                                        ].map((item) => {
                                            const d = new Date();
                                            d.setDate(d.getDate() + item.offset);
                                            const iso = d.toISOString().split('T')[0];
                                            const isSelected = activeDateForQuickPills === iso;
                                            return (
                                                <button
                                                    key={item.label}
                                                    type="button"
                                                    onClick={() => applyQuickDate(item.offset)}
                                                    className={`px-3.5 min-h-[44px] rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                                                        isSelected
                                                            ? 'bg-[#0070BA] text-white border-[#0070BA]'
                                                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                                                    }`}
                                                >
                                                    {item.label}
                                                </button>
                                            );
                                        })}
                                    </div>

                                    <div className="flex items-center gap-1.5 text-xs text-slate-600 font-medium">
                                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                                        <span>Pilih tiket untuk langsung memilih kursi & bayar</span>
                                    </div>
                                </div>
                            </form>
                        )}
                    </div>
                </div>
            </section>

            {/* Primary Inventory Showcase Section */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-16 space-y-10">
                {/* Auto-sliding & Swipeable Promo Carousel ABOVE recommendations / ticket lists */}
                <PromoCarousel activeCategory={activeTab} />

                {activeTab === 'hotel' ? (
                    <div className="space-y-6">
                        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                            <div>
                                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                                    Rekomendasi Hotel Populer Indonesia
                                </h2>
                                <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                                    Properti terverifikasi dengan opsi pembatalan gratis dan harga terbaik malam ini.
                                </p>
                            </div>
                            <Link
                                href="/hotels?location=Semua+Hotel+Indonesia"
                                className="inline-flex items-center justify-center px-4 min-h-[44px] rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-[#0070BA] transition-colors"
                            >
                                Lihat Semua Hotel
                            </Link>
                        </div>

                        {featuredHotels.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                                {featuredHotels.map((hotel) => (
                                    <Link
                                        key={hotel.propertyId}
                                        href={`/hotels/${hotel.propertyId}?checkIn=${checkInDate}&checkOut=${checkOutDate}&guests=${guestsCount}&rooms=${roomsCount}`}
                                        className="group bg-white rounded-2xl border border-slate-200 hover:border-[#0194F3]/50 hover:shadow-md transition-all overflow-hidden flex flex-col focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0194F3]"
                                    >
                                        <div className="relative h-48 bg-slate-100 overflow-hidden">
                                            <img
                                                src={hotel.heroImage}
                                                alt={`${hotel.name} di ${hotel.city}`}
                                                loading="lazy"
                                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                            />
                                            <div className="absolute top-3 left-3 flex items-center gap-1 bg-white/95 px-2.5 py-1 rounded-lg text-[11px] font-bold text-slate-900 shadow-xs">
                                                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                                                <span>{hotel.starRating} Bintang</span>
                                            </div>
                                            {hotel.isRefundable && (
                                                <div className="absolute top-3 right-3 bg-emerald-700 text-white px-2.5 py-1 rounded-lg text-[10px] font-bold shadow-xs">
                                                    Bisa Refund
                                                </div>
                                            )}
                                        </div>

                                        <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                                            <div className="space-y-1.5">
                                                <div className="flex items-center justify-between gap-2 text-xs">
                                                    <span className="font-bold text-[#0070BA] flex items-center gap-1">
                                                        <MapPin className="w-3.5 h-3.5 shrink-0" />
                                                        {hotel.city}
                                                    </span>
                                                    <span className="font-bold text-slate-700">
                                                        {hotel.reviewScore.toFixed(1)}/10 ({hotel.reviewCount})
                                                    </span>
                                                </div>
                                                <h3 className="text-base font-extrabold text-slate-900 group-hover:text-[#0070BA] line-clamp-1">
                                                    {hotel.name}
                                                </h3>
                                                <p className="text-xs text-slate-600 line-clamp-1">
                                                    {hotel.address}
                                                </p>
                                            </div>

                                            <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                                                <div>
                                                    <p className="text-[11px] text-slate-600 font-medium">
                                                        Mulai dari
                                                    </p>
                                                    <p className="text-lg font-black text-[#C83E06]">
                                                        {formatCurrency(hotel.lowestPrice)}
                                                        <span className="text-xs font-medium text-slate-600">/malam</span>
                                                    </p>
                                                </div>
                                                <span className="inline-flex items-center justify-center h-10 px-4 rounded-xl bg-[#E8F6FF] group-hover:bg-[#0070BA] text-[#0070BA] group-hover:text-white text-xs font-bold transition-colors">
                                                    {isAdmin ? 'Lihat Detail' : 'Pilih Kamar'}
                                                </span>
                                            </div>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                                {POPULAR_CITIES.slice(1).map((city) => (
                                    <Link
                                        key={city}
                                        href={`/hotels?location=${encodeURIComponent(city)}&checkIn=${checkInDate}&checkOut=${checkOutDate}`}
                                        className="p-5 bg-white rounded-2xl border border-slate-200 hover:border-[#0194F3] hover:shadow-md transition-all flex items-center justify-between"
                                    >
                                        <div>
                                            <p className="text-sm font-extrabold text-slate-900">Hotel di {city}</p>
                                            <p className="text-xs text-slate-500 mt-0.5">Lihat properti tersedia</p>
                                        </div>
                                        <MapPin className="w-5 h-5 text-[#0194F3]" />
                                    </Link>
                                ))}
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="space-y-6">
                        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                            <div>
                                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                                    Daftar Harga {PRODUCT_TABS.find((t) => t.id === activeTab)?.label}
                                </h2>
                                <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                                    Harga transparan per ekspedisi. Klik tiket untuk langsung memilih kursi dan lanjut ke pembayaran.
                                </p>
                            </div>
                            <Link
                                href={`/transports?type=${activeTab.toUpperCase()}&date=${travelDate}`}
                                className="inline-flex items-center justify-center px-4 min-h-[44px] rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-[#0070BA] transition-colors"
                            >
                                Lihat Semua Jadwal
                            </Link>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {DIRECT_TICKETS[activeTab].map((item, idx) => (
                                <div
                                    key={`${item.code}-${idx}`}
                                    className="bg-white rounded-2xl border border-slate-200 hover:border-[#0194F3]/60 hover:shadow-md transition-all p-5 flex flex-col justify-between gap-4"
                                >
                                    <div className="space-y-3">
                                        {/* Header: Icon + Operator + Class Badge */}
                                        <div className="flex items-start justify-between gap-2">
                                            <div className="flex items-center gap-2.5 min-w-0">
                                                <div className="w-9 h-9 rounded-xl bg-[#E8F6FF] text-[#0194F3] flex items-center justify-center shrink-0">
                                                    {activeTab === 'flight' && <FlightIcon className="w-4 h-4" />}
                                                    {activeTab === 'train' && <TrainIcon className="w-4 h-4" />}
                                                    {activeTab === 'whoosh' && <WhooshIcon className="w-4 h-4 text-[#FF5E1F]" />}
                                                    {activeTab === 'bus' && <BusIcon className="w-4 h-4" />}
                                                    {activeTab === 'shuttle' && <ShuttleIcon className="w-4 h-4" />}
                                                    {activeTab === 'car' && <CarIcon className="w-4 h-4" />}
                                                </div>
                                                <div className="min-w-0">
                                                    <h3 className="text-sm font-extrabold text-slate-900 truncate">
                                                        {item.operator}
                                                    </h3>
                                                    <p className="text-[11px] font-mono font-bold text-slate-500">
                                                        {item.code}
                                                    </p>
                                                </div>
                                            </div>
                                            <Badge variant="outline" className="text-[10px] font-bold text-slate-700 border-slate-200 shrink-0">
                                                {item.classLabel}
                                            </Badge>
                                        </div>

                                        {/* Schedule & Route Row */}
                                        <div className="flex items-center justify-between gap-2 py-2 border-y border-slate-100">
                                            <div>
                                                <p className="text-base font-black text-slate-900 leading-none">{item.dep}</p>
                                                <p className="text-xs font-bold text-slate-700 mt-1">{item.origCode}</p>
                                                <p className="text-[11px] text-slate-500 truncate max-w-[90px]">{item.origCity}</p>
                                            </div>

                                            <div className="flex-1 flex flex-col items-center px-1">
                                                <span className="text-[11px] font-semibold text-slate-500 mb-1">
                                                    {item.duration}
                                                </span>
                                                <div className="w-full flex items-center gap-1">
                                                    <div className="w-1.5 h-1.5 rounded-full bg-slate-300" />
                                                    <div className="flex-1 border-t border-dashed border-slate-300" />
                                                    <div className="w-1.5 h-1.5 rounded-full bg-[#0194F3]" />
                                                </div>
                                                <span className="text-[10px] font-bold text-emerald-700 mt-1 text-center">
                                                    {item.badgeText}
                                                </span>
                                            </div>

                                            <div className="text-right">
                                                <p className="text-base font-black text-slate-900 leading-none">{item.arr}</p>
                                                <p className="text-xs font-bold text-slate-700 mt-1">{item.destCode}</p>
                                                <p className="text-[11px] text-slate-500 truncate max-w-[90px]">{item.destCity}</p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Price & Direct Seat/Unit Action */}
                                    <div className="flex items-center justify-between gap-3">
                                        <div>
                                            <p className="text-[11px] text-slate-600 font-medium">Mulai dari</p>
                                            <p className="text-base font-black text-[#0070BA]">
                                                {formatCurrency(item.price)}
                                                <span className="text-[11px] font-medium text-slate-600">
                                                    {activeTab === 'car' ? '/12 jam' : '/pax'}
                                                </span>
                                            </p>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() => handleDirectPickTicket(item)}
                                            className="px-4 min-h-[44px] rounded-xl bg-[#E8F6FF] hover:bg-[#0070BA] text-[#0070BA] hover:text-white text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070BA] cursor-pointer"
                                        >
                                            {isAdmin
                                                ? 'Lihat Kursi (Pratinjau)'
                                                : activeTab === 'car'
                                                    ? 'Pilih Unit & Bayar'
                                                    : 'Pilih Kursi & Bayar'}
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </section>

            {/* "Mengapa memesan dengan LokaBook?" Section (elevated with subtle top shadow) */}
            <section
                aria-label="Keunggulan Memesan di LokaBook"
                className="relative bg-white border-t border-slate-200/90 shadow-[0_-12px_30px_-10px_rgba(15,23,42,0.12)] py-14"
            >
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
                    {/* Clean Centered "Mengapa memesan dengan LokaBook?" 3x2 Highlight Grid */}
                    <h2 className="text-xl sm:text-2xl font-extrabold text-[#0B3278] text-center tracking-tight">
                        Mengapa memesan dengan LokaBook?
                    </h2>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-10 max-w-5xl mx-auto">
                            <div className="text-center space-y-3.5">
                                <div className="w-11 h-11 rounded-full bg-[#0B3278] text-white flex items-center justify-center mx-auto shadow-xs">
                                    <CalendarCheck className="w-5 h-5" aria-hidden="true" />
                                </div>
                                <p className="text-xs sm:text-sm font-medium text-slate-800 max-w-[260px] mx-auto leading-relaxed">
                                    Pemesanan Hotel &amp; Tiket Multi-Moda yang Praktis dan Nyaman
                                </p>
                            </div>

                            <div className="text-center space-y-3.5">
                                <div className="w-11 h-11 rounded-full bg-[#0B3278] text-white flex items-center justify-center mx-auto shadow-xs">
                                    <Tag className="w-5 h-5" aria-hidden="true" />
                                </div>
                                <p className="text-xs sm:text-sm font-medium text-slate-800 max-w-[260px] mx-auto leading-relaxed">
                                    Promo Perjalanan Hemat Dengan Harga Final Transparan di LokaBook
                                </p>
                            </div>

                            <div className="text-center space-y-3.5">
                                <div className="w-11 h-11 rounded-full bg-[#0B3278] text-white flex items-center justify-center mx-auto shadow-xs">
                                    <Armchair className="w-5 h-5" aria-hidden="true" />
                                </div>
                                <p className="text-xs sm:text-sm font-medium text-slate-800 max-w-[260px] mx-auto leading-relaxed">
                                    Pilih Kursi Pesawat, Kereta &amp; Tipe Kamar Secara Langsung
                                </p>
                            </div>

                            <div className="text-center space-y-3.5">
                                <div className="w-11 h-11 rounded-full bg-[#0B3278] text-white flex items-center justify-center mx-auto shadow-xs">
                                    <Coins className="w-5 h-5" aria-hidden="true" />
                                </div>
                                <p className="text-xs sm:text-sm font-medium text-slate-800 max-w-[260px] mx-auto leading-relaxed">
                                    Kumpulkan Poin Loyalitas dari Setiap Transaksi Pemesanan
                                </p>
                            </div>

                            <div className="text-center space-y-3.5">
                                <div className="w-11 h-11 rounded-full bg-[#0B3278] text-white flex items-center justify-center mx-auto shadow-xs">
                                    <ShieldCheck className="w-5 h-5" aria-hidden="true" />
                                </div>
                                <p className="text-xs sm:text-sm font-medium text-slate-800 max-w-[260px] mx-auto leading-relaxed">
                                    Pembayaran Resmi Midtrans Mendukung QRIS, Virtual Account &amp; Kartu
                                </p>
                            </div>

                            <div className="text-center space-y-3.5">
                                <div className="w-11 h-11 rounded-full bg-[#0B3278] text-white flex items-center justify-center mx-auto shadow-xs">
                                    <FileCheck2 className="w-5 h-5" aria-hidden="true" />
                                </div>
                                <p className="text-xs sm:text-sm font-medium text-slate-800 max-w-[260px] mx-auto leading-relaxed">
                                    E-Voucher PDF Terbit Otomatis dengan Opsi Pembatalan Jelas
                                </p>
                            </div>
                        </div>
                </div>
            </section>
        </MainLayout>
    );
}
