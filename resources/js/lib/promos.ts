export type BookingProductType =
    | 'HOTEL'
    | 'FLIGHT'
    | 'TRAIN'
    | 'WHOOSH'
    | 'BUS'
    | 'SHUTTLE'
    | 'CAR';

export type PromoCategory =
    | 'all'
    | 'hotel'
    | 'flight'
    | 'train'
    | 'whoosh'
    | 'bus'
    | 'shuttle'
    | 'car';

export interface LokaPromo {
    id: string;
    code: string;
    category: Exclude<PromoCategory, 'all'> | 'loyalty';
    bookingType: BookingProductType | 'ALL';
    discountBadge: string;
    discountCapLabel: string;
    percent: number;
    maxDiscount: number;
    title: string;
    subtitle: string;
    ctaLabel: string;
    href: string;
    image: string;
    imageAlt: string;
    scrimColor: string;
    ctaClassName: string;
}

export const PROMO_STORAGE_KEY = 'lokabook_active_promo';

export const LOKA_PROMOS: LokaPromo[] = [
    {
        id: 'promo-hotel',
        code: 'LOKASTAY15',
        category: 'hotel',
        bookingType: 'HOTEL',
        discountBadge: 'DISKON 15%',
        discountCapLabel: 'S.D RP 200RB',
        percent: 15,
        maxDiscount: 200000,
        title: 'Promo Hotel Pilihan Indonesia',
        subtitle:
            'Potongan 15% (maks. Rp 200.000) untuk semua properti & opsi bisa refund.',
        ctaLabel: 'Klaim & Cari Hotel',
        href: '/hotels?location=Semua+Hotel+Indonesia',
        image: '/images/promos/promo-hotel.jpg',
        imageAlt: 'Promo diskon 15% penginapan hotel LokaBook',
        scrimColor: '194, 65, 12',
        ctaClassName: 'bg-[#0B3278] hover:bg-[#082459] text-white',
    },
    {
        id: 'promo-flight',
        code: 'LOKAFLY12',
        category: 'flight',
        bookingType: 'FLIGHT',
        discountBadge: 'DISKON 12%',
        discountCapLabel: 'S.D RP 150RB',
        percent: 12,
        maxDiscount: 150000,
        title: 'Promo Terbang Domestik Hemat',
        subtitle:
            'Hemat 12% tiket pesawat Garuda, Citilink, Batik Air & Super Air Jet.',
        ctaLabel: 'Klaim & Pesan',
        href: '/transports?type=FLIGHT',
        image: '/images/promos/promo-flight.jpg',
        imageAlt: 'Promo diskon 12% tiket pesawat domestik LokaBook',
        scrimColor: '0, 92, 168',
        ctaClassName: 'bg-[#FF5E1F] hover:bg-[#e04f16] text-white',
    },
    {
        id: 'promo-train',
        code: 'LOKAKAI15',
        category: 'train',
        bookingType: 'TRAIN',
        discountBadge: 'HEMAT 15%',
        discountCapLabel: 'S.D RP 75RB',
        percent: 15,
        maxDiscount: 75000,
        title: 'Promo Tiket Kereta Api KAI',
        subtitle:
            'Potongan 15% rute Gambir, Bandung, Yogyakarta hingga Surabaya.',
        ctaLabel: 'Klaim & Cek Jadwal',
        href: '/transports?type=TRAIN',
        image: '/images/promos/promo-train.jpg',
        imageAlt: 'Promo hemat 15% tiket kereta api KAI',
        scrimColor: '10, 41, 99',
        ctaClassName: 'bg-white hover:bg-sky-50 text-[#0A2963]',
    },
    {
        id: 'promo-whoosh',
        code: 'WHOOSH20',
        category: 'whoosh',
        bookingType: 'WHOOSH',
        discountBadge: 'FLASH SALE 20%',
        discountCapLabel: 'S.D RP 60RB',
        percent: 20,
        maxDiscount: 60000,
        title: 'Diskon 20% Kereta Cepat Whoosh',
        subtitle:
            'Jakarta – Bandung cuma 30 menit jauh lebih hemat dengan kode promo.',
        ctaLabel: 'Klaim Whoosh',
        href: '/transports?type=WHOOSH',
        image: '/images/promos/promo-whoosh.jpg',
        imageAlt: 'Promo flash sale 20% kereta cepat Whoosh',
        scrimColor: '185, 56, 5',
        ctaClassName: 'bg-white hover:bg-orange-50 text-[#B93805]',
    },
    {
        id: 'promo-bus',
        code: 'LOKABUS15',
        category: 'bus',
        bookingType: 'BUS',
        discountBadge: 'POTONGAN 15%',
        discountCapLabel: 'S.D RP 50RB',
        percent: 15,
        maxDiscount: 50000,
        title: 'Promo Bus AKAP & Travel Pool',
        subtitle:
            'Diskon 15% rute Jawa–Bali bersama Sinar Jaya, Cititrans & PO favorit.',
        ctaLabel: 'Klaim Tiket Bus',
        href: '/transports?type=BUS',
        image: '/images/promos/promo-bus.jpg',
        imageAlt: 'Promo diskon 15% tiket bus AKAP dan travel',
        scrimColor: '3, 95, 148',
        ctaClassName: 'bg-[#FF5E1F] hover:bg-[#e04f16] text-white',
    },
    {
        id: 'promo-shuttle',
        code: 'SHUTTLE20',
        category: 'shuttle',
        bookingType: 'SHUTTLE',
        discountBadge: 'DISKON 20%',
        discountCapLabel: 'S.D RP 40RB',
        percent: 20,
        maxDiscount: 40000,
        title: 'Promo Antar Jemput Bandara',
        subtitle:
            'Potongan 20% penjemputan Soetta, Ngurah Rai, Juanda & YIA ke kota.',
        ctaLabel: 'Klaim Shuttle',
        href: '/transports?type=SHUTTLE',
        image: '/images/promos/promo-shuttle.jpg',
        imageAlt: 'Promo diskon 20% antar jemput bandara LokaBook',
        scrimColor: '15, 98, 91',
        ctaClassName: 'bg-white hover:bg-emerald-50 text-[#0F625B]',
    },
    {
        id: 'promo-car',
        code: 'LOKACAR15',
        category: 'car',
        bookingType: 'CAR',
        discountBadge: 'HEMAT 15%',
        discountCapLabel: 'S.D RP 100RB',
        percent: 15,
        maxDiscount: 100000,
        title: 'Promo Sewa Mobil Harian',
        subtitle:
            'Diskon 15% armada lepas kunci maupun dengan supir di kota wisata.',
        ctaLabel: 'Klaim Armada',
        href: '/transports?type=CAR',
        image: '/images/promos/promo-car.jpg',
        imageAlt: 'Promo hemat 15% sewa mobil LokaBook',
        scrimColor: '11, 50, 120',
        ctaClassName: 'bg-[#FF5E1F] hover:bg-[#e04f16] text-white',
    },
    {
        id: 'promo-loyalty',
        code: 'LOKAMID10',
        category: 'loyalty',
        bookingType: 'ALL',
        discountBadge: 'DISKON 10% + 2X POIN',
        discountCapLabel: 'SEMUA LAYANAN',
        percent: 10,
        maxDiscount: 80000,
        title: 'Promo QRIS & Midtrans Checkout',
        subtitle:
            'Potongan 10% (maks. Rp 80.000) untuk semua kategori + bonus LokaPoin.',
        ctaLabel: 'Klaim Kode',
        href: '/',
        image: '/images/promos/promo-loyalty.jpg',
        imageAlt: 'Promo diskon 10% dan bonus 2x LokaPoin Midtrans',
        scrimColor: '0, 86, 156',
        ctaClassName: 'bg-white hover:bg-sky-50 text-[#00569C]',
    },
];

export function computeClientPromoDiscount(
    rawCode: string,
    bookingType: BookingProductType,
    basePrice: number
): {
    promo: LokaPromo | null;
    discount: number;
    finalAmount: number;
    error: string | null;
} {
    const code = rawCode.trim().toUpperCase();
    if (!code) {
        return { promo: null, discount: 0, finalAmount: basePrice, error: null };
    }

    const found = LOKA_PROMOS.find((p) => p.code === code);
    if (!found) {
        return {
            promo: null,
            discount: 0,
            finalAmount: basePrice,
            error: `Kode promo "${code}" tidak dikenali.`,
        };
    }

    if (found.bookingType !== 'ALL' && found.bookingType !== bookingType) {
        return {
            promo: null,
            discount: 0,
            finalAmount: basePrice,
            error: `Kode ${found.code} khusus untuk layanan ${found.bookingType}.`,
        };
    }

    const rawDiscount = Math.round(basePrice * (found.percent / 100));
    const maxAllowed = Math.max(0, basePrice - 10000);
    const discount = Math.min(rawDiscount, found.maxDiscount, maxAllowed);

    return {
        promo: found,
        discount,
        finalAmount: Math.max(10000, basePrice - discount),
        error: null,
    };
}
