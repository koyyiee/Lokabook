import React, { useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import {
    Receipt,
    Search,
    Download,
    Hotel,
    Plane,
    Train,
    Calendar,
    Users,
    CheckCircle2,
    Clock,
    XCircle,
    AlertTriangle,
    CreditCard,
    ArrowRight,
    ArrowLeft,
    Upload,
    QrCode,
    MailCheck,
    FileText,
    Loader2,
    ExternalLink,
} from 'lucide-react';
import { WhooshIcon, BusIcon, ShuttleIcon, CarIcon } from '@/components/Icons/TransitIcons';
import { PageProps } from '@/types';
import axios from 'axios';

interface BookingItem {
    id: number;
    partnerBookingId: string;
    bookingType: 'HOTEL' | 'FLIGHT' | 'TRAIN' | 'WHOOSH' | 'BUS' | 'SHUTTLE' | 'CAR';
    externalBookingId: string | null;
    itineraryId: string | null;
    bookingStatus: 'PENDING' | 'BOOKED' | 'ISSUED' | 'CANCELLED' | 'FAILED';
    paymentStatus: 'UNPAID' | 'WAITING_VERIFICATION' | 'PROOF_REJECTED' | 'PAID' | 'REFUNDED' | 'CANCELLED' | string;
    cravepayToken: string | null;
    cravepayRedirectUrl: string | null;
    totalSellAmount: number;
    currency: string;
    specialRequest: string | null;
    createdAt: string;
    hasPaymentProof?: boolean;
    paymentProofChannel?: string | null;
    paymentProofUploadedAt?: string | null;
    paymentRejectionReason?: string | null;
    proofUrl?: string | null;
    checkInCode?: string | null;
    checkInQrDataUri?: string | null;
    ticketSentAt?: string | null;
    ticketEmailStatus?: string | null;
    ticketEmailRecipient?: string | null;
    hotel?: {
        propertyName: string;
        roomName: string;
        checkInDate: string;
        checkOutDate: string;
        numRooms: number;
        numAdults: number;
        mealType: string;
        isRefundable: boolean;
    } | null;
    guests: {
        name: string;
        idType: string;
        idNumber: string | null;
        seatNumber: string | null;
    }[];
}

interface IndexProps {
    bookings: BookingItem[];
    searchId?: string;
}

export default function Index({ bookings, searchId: initialSearchId }: IndexProps) {
    const { auth, flash } = usePage<PageProps>().props;
    const [searchId, setSearchId] = useState(initialSearchId ?? '');
    const [cancellingBooking, setCancellingBooking] = useState<BookingItem | null>(null);
    const [qrModalBooking, setQrModalBooking] = useState<BookingItem | null>(null);
    const [uploadingBooking, setUploadingBooking] = useState<BookingItem | null>(null);
    const [uploadChannel, setUploadChannel] = useState('QRIS (GoPay / ShopeePay / OVO / DANA)');
    const [uploadPayerName, setUploadPayerName] = useState(auth?.user?.name ?? '');
    const [uploadNote, setUploadNote] = useState('');
    const [uploadFile, setUploadFile] = useState<File | null>(null);
    const [uploadError, setUploadError] = useState<string | null>(null);
    const [isUploading, setIsUploading] = useState(false);

    const openUploadModal = (booking: BookingItem) => {
        setUploadingBooking(booking);
        setUploadChannel(booking.paymentProofChannel || 'QRIS (GoPay / ShopeePay / OVO / DANA)');
        setUploadPayerName(auth?.user?.name ?? '');
        setUploadNote('');
        setUploadFile(null);
        setUploadError(null);
    };

    const handleUploadBookingProof = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!uploadingBooking) return;
        if (!uploadFile) {
            setUploadError('Silakan pilih file bukti pembayaran (JPG, PNG, WEBP, atau PDF).');
            return;
        }
        setIsUploading(true);
        setUploadError(null);
        const fd = new FormData();
        fd.append('payment_proof', uploadFile);
        fd.append('payment_channel', uploadChannel);
        fd.append('payer_name', uploadPayerName.trim());
        fd.append('payment_note', uploadNote.trim());
        try {
            const res = await axios.post(`/checkout/${uploadingBooking.partnerBookingId}/upload-proof`, fd, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            if (res.data?.success) {
                setUploadingBooking(null);
                setUploadFile(null);
                router.reload({ only: ['bookings'] });
            } else {
                setUploadError(res.data?.message || 'Gagal mengunggah bukti pembayaran.');
            }
        } catch (err: any) {
            const errs = err.response?.data?.errors;
            const first = errs ? Object.values(errs).flat()[0] : null;
            setUploadError((first as string) || err.response?.data?.message || 'Gagal mengunggah bukti pembayaran.');
        } finally {
            setIsUploading(false);
        }
    };

    const formatCurrency = (val: number) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            maximumFractionDigits: 0,
        }).format(val);
    };

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        router.get('/bookings', { search_id: searchId }, { preserveState: true });
    };

    const handleCancelBooking = (booking: BookingItem) => {
        router.post(`/bookings/${booking.id}/cancel`, {}, {
            onSuccess: () => {
                setCancellingBooking(null);
            },
        });
    };

    return (
        <MainLayout activeNav="bookings">
            <Head title="Pesanan Saya & Smart Trip Timeline - Loka" />

            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
                {/* Search Bar / Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200">
                    <div>
                        <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2">
                            <Receipt className="w-6 h-6 text-[#0194F3]" />
                            Pesanan Saya & Smart Trip Timeline
                        </h1>
                        <p className="text-xs text-slate-500 mt-1">
                            Kelola tiket penerbangan, kereta api, dan voucher hotel resmi terbitan Traveloka Partner Network.
                        </p>
                    </div>

                    {/* Search / Cek Pesanan Form + Back Home */}
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full md:w-auto">
                        <form onSubmit={handleSearch} className="flex items-center gap-2 flex-1 md:w-72">
                            <Input
                                value={searchId}
                                onChange={(e) => setSearchId(e.target.value)}
                                placeholder="Kode booking / itinerary..."
                                className="h-11 text-xs bg-white"
                            />
                            <Button type="submit" className="bg-[#0070BA] hover:bg-[#005B99] text-white font-bold h-11 px-4 text-xs">
                                <Search className="w-4 h-4" />
                            </Button>
                        </form>
                        <Link
                            href="/"
                            className="inline-flex items-center justify-center gap-1.5 h-11 px-4 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-slate-800 whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070BA]"
                        >
                            <ArrowLeft className="w-4 h-4 text-[#0070BA]" />
                            <span>Beranda</span>
                        </Link>
                    </div>
                </div>

                    {/* Flash Notification */}
                    {flash?.success && (
                        <div
                            role="status"
                            className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2"
                        >
                            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
                            <span>{flash.success}</span>
                        </div>
                    )}
                    {flash?.error && (
                        <div
                            role="alert"
                            className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold flex items-center gap-2"
                        >
                            <XCircle className="w-4 h-4 text-rose-700 shrink-0" aria-hidden="true" />
                            <span>{flash.error}</span>
                        </div>
                    )}

                {/* Bookings List */}
                {bookings.length === 0 ? (
                    <Card className="bg-white border-slate-200 text-center py-16 px-4 rounded-2xl">
                        <CardContent className="space-y-4">
                            <div className="w-16 h-16 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                                <Receipt className="w-8 h-8" />
                            </div>
                            <h3 className="text-base font-bold text-slate-900">
                                Belum Ada Riwayat Pesanan
                            </h3>
                            <p className="text-xs text-slate-500 max-w-sm mx-auto">
                                Anda belum memiliki transaksi atau pencarian tidak menemukan kode booking yang sesuai.
                            </p>
                            <Button asChild className="bg-[#0194F3] hover:bg-[#007ecc] text-white font-bold text-xs">
                                <Link href="/">Mulai Cari Liburan</Link>
                            </Button>
                        </CardContent>
                    </Card>
                ) : (
                    <div className="space-y-4">
                        {bookings.map((booking) => {
                            const isHotel = booking.bookingType === 'HOTEL';
                            const isFlight = booking.bookingType === 'FLIGHT';
                            const isIssued = booking.bookingStatus === 'ISSUED';
                            const isCancelled = booking.bookingStatus === 'CANCELLED';
                            const isWaitingValidation = !isCancelled && !isIssued && booking.paymentStatus === 'WAITING_VERIFICATION';
                            const isProofRejected = !isCancelled && !isIssued && booking.paymentStatus === 'PROOF_REJECTED';
                            const isPending = !isCancelled && !isIssued && !isWaitingValidation && !isProofRejected && (booking.bookingStatus === 'PENDING' || booking.paymentStatus === 'UNPAID');

                            return (
                                <Card
                                    key={booking.id}
                                    className="bg-white border-slate-200 shadow-xs hover:shadow-md transition-shadow rounded-2xl overflow-hidden"
                                >
                                    <div className="p-5 sm:p-6 space-y-4">
                                        {/* Header Row: Type, Status, & Dates */}
                                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
                                            <div className="flex items-center gap-2">
                                                <div className="w-8 h-8 rounded-lg bg-[#E8F6FF] text-[#0194F3] flex items-center justify-center font-bold">
                                                    {isHotel ? (
                                                        <Hotel className="w-4 h-4" />
                                                    ) : isFlight ? (
                                                        <Plane className="w-4 h-4" />
                                                    ) : booking.bookingType === 'WHOOSH' ? (
                                                        <WhooshIcon className="w-4 h-4 text-[#FF5E1F]" />
                                                    ) : booking.bookingType === 'BUS' ? (
                                                        <BusIcon className="w-4 h-4" />
                                                    ) : booking.bookingType === 'SHUTTLE' ? (
                                                        <ShuttleIcon className="w-4 h-4" />
                                                    ) : booking.bookingType === 'CAR' ? (
                                                        <CarIcon className="w-4 h-4" />
                                                    ) : (
                                                        <Train className="w-4 h-4" />
                                                    )}
                                                </div>
                                                <div>
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-xs font-black text-slate-900 font-mono">
                                                            {booking.partnerBookingId}
                                                        </span>
                                                        {booking.itineraryId && (
                                                            <Badge variant="outline" className="text-[10px] text-[#0070BA] border-[#0070BA]/30 bg-[#E8F6FF]">
                                                                Itinerary: {booking.itineraryId}
                                                            </Badge>
                                                        )}
                                                    </div>
                                                    <p className="text-[11px] text-slate-500">Dibuat: {booking.createdAt}</p>
                                                </div>
                                            </div>

                                            {/* Status Badge */}
                                            <div>
                                                {isIssued ? (
                                                    <Badge className="bg-emerald-700 text-white font-bold text-xs flex items-center gap-1">
                                                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                                                        E-Voucher Terbit (Confirmed)
                                                    </Badge>
                                                ) : isWaitingValidation ? (
                                                    <Badge className="bg-[#E8F6FF] text-[#0070BA] border border-sky-200 font-bold text-xs flex items-center gap-1">
                                                        <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                                                        Menunggu Validasi Admin
                                                    </Badge>
                                                ) : isProofRejected ? (
                                                    <Badge className="bg-rose-50 text-rose-800 border border-rose-200 font-bold text-xs flex items-center gap-1">
                                                        <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                                                        Bukti Ditolak (Unggah Ulang)
                                                    </Badge>
                                                ) : isPending ? (
                                                    <Badge className="bg-amber-50 text-amber-900 border border-amber-200 font-bold text-xs flex items-center gap-1">
                                                        <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                                                        Menunggu Pembayaran / Bukti
                                                    </Badge>
                                                ) : isCancelled ? (
                                                    <Badge className="bg-slate-600 text-white font-bold text-xs flex items-center gap-1">
                                                        <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                                                        Dibatalkan
                                                    </Badge>
                                                ) : (
                                                    <Badge variant="outline" className="text-xs font-bold">
                                                        {booking.bookingStatus}
                                                    </Badge>
                                                )}
                                            </div>
                                        </div>

                                        {/* Validation Status Info Strip */}
                                        {isWaitingValidation && (
                                            <div className="rounded-xl bg-[#E8F6FF]/70 border border-sky-200 px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-800">
                                                <div>
                                                    <span className="font-bold text-[#0070BA]">Bukti pembayaran terkirim</span>
                                                    {booking.paymentProofChannel ? ` (${booking.paymentProofChannel})` : ''}
                                                    {booking.paymentProofUploadedAt ? ` pada ${booking.paymentProofUploadedAt}` : ''}.
                                                    Admin sedang memverifikasi sebelum mengirim QR Check-In ke email pendaftar.
                                                </div>
                                                {booking.proofUrl && (
                                                    <a
                                                        href={booking.proofUrl}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="inline-flex items-center gap-1 font-bold text-[#0070BA] hover:underline shrink-0"
                                                    >
                                                        <span>Lihat Bukti</span>
                                                        <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                                                    </a>
                                                )}
                                            </div>
                                        )}

                                        {isProofRejected && (
                                            <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs text-rose-900 space-y-1">
                                                <p className="font-bold">Bukti pembayaran sebelumnya ditolak oleh admin:</p>
                                                <p>{booking.paymentRejectionReason || 'Silakan unggah ulang bukti pembayaran yang jelas dan sesuai nominal.'}</p>
                                            </div>
                                        )}

                                        {isIssued && booking.checkInCode && (
                                            <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-emerald-950">
                                                <div className="flex items-center gap-2">
                                                    <MailCheck className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
                                                    <span>
                                                        Kode Check-In QR:{' '}
                                                        <strong className="font-mono">{booking.checkInCode}</strong>
                                                        {booking.ticketEmailRecipient && (
                                                            <span className="text-emerald-800">
                                                                {' '}(Email tujuan: {booking.ticketEmailRecipient})
                                                            </span>
                                                        )}
                                                    </span>
                                                </div>
                                            </div>
                                        )}

                                        {/* Main Content Info */}
                                        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                                            <div className="md:col-span-7 space-y-2">
                                                {isHotel && booking.hotel ? (
                                                    <div>
                                                        <h3 className="font-extrabold text-slate-900 text-base">
                                                            {booking.hotel.propertyName}
                                                        </h3>
                                                        <p className="text-xs text-[#0070BA] font-semibold mt-0.5">
                                                            {booking.hotel.roomName} ({booking.hotel.mealType === 'BF' ? 'Termasuk Sarapan' : 'Room Only'})
                                                        </p>
                                                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 mt-2">
                                                            <span>Menginap: {booking.hotel.checkInDate} - {booking.hotel.checkOutDate}</span>
                                                            <span>•</span>
                                                            <span>{booking.hotel.numRooms} Kamar, {booking.hotel.numAdults} Tamu</span>
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <div>
                                                        <h3 className="font-extrabold text-slate-900 text-base">
                                                            {booking.bookingType === 'FLIGHT'
                                                                ? 'Tiket Pesawat Terbang'
                                                                : booking.bookingType === 'WHOOSH'
                                                                    ? 'Tiket Kereta Cepat Whoosh'
                                                                    : booking.bookingType === 'BUS'
                                                                        ? 'Tiket Bus & Travel'
                                                                        : booking.bookingType === 'SHUTTLE'
                                                                            ? 'Tiket Antar Jemput Bandara'
                                                                            : booking.bookingType === 'CAR'
                                                                                ? 'Booking Rental Mobil'
                                                                                : 'Tiket Kereta Api'}
                                                        </h3>
                                                        <p className="text-xs text-slate-600 mt-0.5 font-medium">
                                                            {booking.bookingType === 'CAR' ? 'Unit / Paket' : 'Kursi'}: <strong className="text-[#0070BA]">{booking.guests[0]?.seatNumber ?? '1A'}</strong>
                                                        </p>
                                                    </div>
                                                )}

                                                {/* Guest names */}
                                                <div className="pt-1 text-xs text-slate-600">
                                                    Tamu/Penumpang: <strong>{booking.guests.map((g) => g.name).join(', ')}</strong>
                                                </div>
                                            </div>

                                            {/* Price & Actions */}
                                            <div className="md:col-span-5 flex flex-col md:items-end justify-between space-y-3 md:border-l md:pl-5 border-slate-100">
                                                <div className="md:text-right">
                                                    <p className="text-[11px] text-slate-500 font-semibold uppercase">Total Transaksi</p>
                                                    <p className="text-lg font-black text-[#0070BA] leading-none">
                                                        {formatCurrency(booking.totalSellAmount)}
                                                    </p>
                                                    <p className="text-[11px] text-slate-500 mt-0.5">Midtrans Gateway</p>
                                                </div>

                                                <div className="flex flex-wrap items-center md:justify-end gap-2">
                                                    {isIssued && booking.checkInQrDataUri && (
                                                        <Button
                                                            type="button"
                                                            onClick={() => setQrModalBooking(booking)}
                                                            className="min-h-[44px] px-4 rounded-xl text-xs font-bold bg-[#0070BA] hover:bg-[#005B99] text-white cursor-pointer"
                                                        >
                                                            <QrCode className="w-4 h-4 mr-1.5" aria-hidden="true" />
                                                            QR Check-In
                                                        </Button>
                                                    )}

                                                    {/* Download PDF button */}
                                                    {isIssued && (
                                                        <a
                                                            href={`/bookings/${booking.id}/pdf`}
                                                            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 rounded-xl text-xs font-bold bg-[#E8F6FF] text-[#0070BA] hover:bg-[#0070BA] hover:text-white transition-colors"
                                                        >
                                                            <Download className="w-4 h-4" aria-hidden="true" />
                                                            Unduh PDF
                                                        </a>
                                                    )}

                                                    {/* Upload / Re-upload Payment Proof button */}
                                                    {(isPending || isProofRejected) && auth?.user && (
                                                        <Button
                                                            type="button"
                                                            onClick={() => openUploadModal(booking)}
                                                            className="min-h-[44px] px-4 rounded-xl text-xs font-bold bg-[#C83E06] hover:bg-[#A63203] text-white cursor-pointer"
                                                        >
                                                            <Upload className="w-4 h-4 mr-1.5" aria-hidden="true" />
                                                            {isProofRejected ? 'Unggah Ulang Bukti' : 'Unggah Bukti Bayar'}
                                                        </Button>
                                                    )}

                                                    {/* Cancel booking button */}
                                                    {!isCancelled && (
                                                        <AlertDialog>
                                                            <AlertDialogTrigger asChild>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => setCancellingBooking(booking)}
                                                                    className="min-h-[44px] px-3 rounded-xl text-xs font-bold text-rose-700 hover:bg-rose-50 hover:underline cursor-pointer"
                                                                >
                                                                    Batalkan
                                                                </button>
                                                            </AlertDialogTrigger>
                                                            <AlertDialogContent className="bg-white rounded-2xl p-6">
                                                                <AlertDialogHeader>
                                                                    <AlertDialogTitle className="text-base font-black text-slate-900 flex items-center gap-2">
                                                                        <AlertTriangle className="w-5 h-5 text-rose-600" aria-hidden="true" />
                                                                        Konfirmasi Pembatalan Pesanan
                                                                    </AlertDialogTitle>
                                                                    <AlertDialogDescription className="text-xs text-slate-600 space-y-2">
                                                                        <span className="block">
                                                                            Apakah Anda yakin ingin membatalkan pesanan <strong>#{booking.partnerBookingId}</strong>?
                                                                        </span>
                                                                        <span className="block">
                                                                            Sistem akan memvalidasi status refundable dan mengirimkan permintaan pembatalan resmi.
                                                                        </span>
                                                                    </AlertDialogDescription>
                                                                </AlertDialogHeader>
                                                                <AlertDialogFooter className="mt-4">
                                                                    <AlertDialogCancel className="min-h-[44px] text-xs font-bold">Batal</AlertDialogCancel>
                                                                    <AlertDialogAction
                                                                        onClick={() => handleCancelBooking(booking)}
                                                                        className="min-h-[44px] bg-rose-700 hover:bg-rose-800 text-white text-xs font-bold"
                                                                    >
                                                                        Ya, Batalkan Pesanan
                                                                    </AlertDialogAction>
                                                                </AlertDialogFooter>
                                                            </AlertDialogContent>
                                                        </AlertDialog>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </Card>
                            );
                        })}
                    </div>
                )}

                {/* Check-In QR Dialog */}
                <Dialog open={!!qrModalBooking} onOpenChange={(open) => !open && setQrModalBooking(null)}>
                    <DialogContent className="bg-white rounded-2xl max-w-sm">
                        <DialogHeader>
                            <DialogTitle className="font-black text-slate-900 flex items-center gap-2">
                                <QrCode className="w-5 h-5 text-[#0070BA]" aria-hidden="true" />
                                QR Code Check-In
                            </DialogTitle>
                            <DialogDescription className="text-xs text-slate-600">
                                Tunjukkan QR Code ini saat check-in atau verifikasi tiket.
                            </DialogDescription>
                        </DialogHeader>
                        {qrModalBooking && (
                            <div className="space-y-4 text-center py-2">
                                <div className="inline-block p-3 bg-white border-2 border-[#0070BA] rounded-2xl">
                                    {qrModalBooking.checkInQrDataUri && (
                                        <img
                                            src={qrModalBooking.checkInQrDataUri}
                                            alt={`QR Check-In ${qrModalBooking.partnerBookingId}`}
                                            width={210}
                                            height={210}
                                            className="w-52 h-52 mx-auto"
                                        />
                                    )}
                                </div>
                                <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-1 text-xs">
                                    <p className="font-mono font-bold text-slate-900">{qrModalBooking.checkInCode}</p>
                                    <p className="text-slate-600">
                                        Pesanan: <span className="font-mono font-semibold">{qrModalBooking.partnerBookingId}</span>
                                    </p>
                                    {qrModalBooking.itineraryId && (
                                        <p className="text-[#0070BA] font-mono font-semibold">
                                            Itinerary: {qrModalBooking.itineraryId}
                                        </p>
                                    )}
                                    {qrModalBooking.ticketEmailRecipient && (
                                        <p className="text-[11px] text-slate-500 pt-1">
                                            Email pendaftar: {qrModalBooking.ticketEmailRecipient}
                                        </p>
                                    )}
                                </div>
                            </div>
                        )}
                        <DialogFooter>
                            <Button
                                type="button"
                                onClick={() => setQrModalBooking(null)}
                                className="w-full min-h-[44px] rounded-xl bg-[#0070BA] hover:bg-[#005B99] text-white font-bold text-xs cursor-pointer"
                            >
                                Tutup
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>

                {/* Upload Payment Proof Dialog (from Pesanan Saya) */}
                <Dialog open={!!uploadingBooking} onOpenChange={(open) => !open && setUploadingBooking(null)}>
                    <DialogContent className="bg-white rounded-2xl max-w-md max-h-[90vh] overflow-y-auto">
                        <DialogHeader>
                            <DialogTitle className="font-black text-slate-900 flex items-center gap-2">
                                <Upload className="w-5 h-5 text-[#0070BA]" aria-hidden="true" />
                                Unggah Bukti Pembayaran
                            </DialogTitle>
                            <DialogDescription className="text-xs text-slate-600">
                                Pesanan <span className="font-mono font-bold text-slate-800">{uploadingBooking?.partnerBookingId}</span>. Setelah dikirim, admin akan memvalidasi dan mengirimkan E-Ticket QR ke email Anda.
                            </DialogDescription>
                        </DialogHeader>
                        <form onSubmit={handleUploadBookingProof} className="space-y-3.5 pt-1">
                            {uploadError && (
                                <div role="alert" className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-800">
                                    {uploadError}
                                </div>
                            )}

                            <div>
                                <Label htmlFor="bk_proof_channel" className="text-xs font-bold">
                                    Metode Midtrans Snap
                                </Label>
                                <Select value={uploadChannel} onValueChange={setUploadChannel}>
                                    <SelectTrigger id="bk_proof_channel" className="mt-1 h-11 text-xs">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="QRIS (GoPay / ShopeePay / OVO / DANA)">QRIS (GoPay / ShopeePay / OVO / DANA)</SelectItem>
                                        <SelectItem value="Virtual Account BCA">Virtual Account BCA</SelectItem>
                                        <SelectItem value="Virtual Account Mandiri">Virtual Account Mandiri</SelectItem>
                                        <SelectItem value="Virtual Account BNI">Virtual Account BNI</SelectItem>
                                        <SelectItem value="Virtual Account BRI">Virtual Account BRI</SelectItem>
                                        <SelectItem value="Kartu Kredit / Debit Midtrans">Kartu Kredit / Debit Midtrans</SelectItem>
                                        <SelectItem value="Gerai Retail / Metode Lainnya">Gerai Retail / Metode Lainnya</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div>
                                <Label htmlFor="bk_proof_payer" className="text-xs font-bold">
                                    Nama Pengirim
                                </Label>
                                <Input
                                    id="bk_proof_payer"
                                    value={uploadPayerName}
                                    onChange={(e) => setUploadPayerName(e.target.value)}
                                    className="mt-1 h-11 text-xs"
                                    placeholder="Nama pengirim rekening / e-wallet"
                                />
                            </div>

                            <div>
                                <Label htmlFor="bk_proof_file" className="text-xs font-bold">
                                    File Bukti Pembayaran (JPG, PNG, WEBP, PDF maks 5 MB)
                                </Label>
                                <label
                                    htmlFor="bk_proof_file"
                                    className="mt-1 flex items-center gap-3 p-3 min-h-[64px] rounded-xl border-2 border-dashed border-slate-300 hover:border-[#0070BA] bg-slate-50 cursor-pointer text-xs"
                                >
                                    <FileText className="w-5 h-5 text-[#0070BA] shrink-0" aria-hidden="true" />
                                    <span className="font-semibold text-slate-800 truncate">
                                        {uploadFile ? uploadFile.name : 'Pilih foto atau PDF bukti bayar...'}
                                    </span>
                                    <input
                                        id="bk_proof_file"
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp,application/pdf"
                                        onChange={(e) => {
                                            setUploadFile(e.target.files?.[0] ?? null);
                                            setUploadError(null);
                                        }}
                                        className="sr-only"
                                    />
                                </label>
                            </div>

                            <div>
                                <Label htmlFor="bk_proof_note" className="text-xs font-bold">
                                    Catatan (Opsional)
                                </Label>
                                <Input
                                    id="bk_proof_note"
                                    value={uploadNote}
                                    onChange={(e) => setUploadNote(e.target.value)}
                                    className="mt-1 h-11 text-xs"
                                    placeholder="Nomor referensi atau jam transfer"
                                />
                            </div>

                            <DialogFooter className="gap-2 pt-1">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setUploadingBooking(null)}
                                    className="min-h-[44px] rounded-xl text-xs font-bold cursor-pointer"
                                >
                                    Batal
                                </Button>
                                <Button
                                    type="submit"
                                    disabled={isUploading}
                                    className="min-h-[44px] rounded-xl bg-[#C83E06] hover:bg-[#A63203] text-white text-xs font-bold cursor-pointer"
                                >
                                    {isUploading ? (
                                        <>
                                            <Loader2 className="w-4 h-4 mr-1.5 animate-spin" aria-hidden="true" />
                                            Mengirim...
                                        </>
                                    ) : (
                                        'Kirim Bukti'
                                    )}
                                </Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>
        </MainLayout>
    );
}
