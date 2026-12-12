import React, { useState, useEffect } from 'react';
import { Head, Link } from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
    ShieldCheck,
    Clock,
    CheckCircle2,
    Copy,
    Check,
    Loader2,
    Sparkles,
    ArrowLeft,
    Download,
    Store,
    Smartphone,
    CheckCircle,
} from 'lucide-react';
import axios from 'axios';

interface PaymentProps {
    booking: {
        id: number;
        orderId: string;
        bookingType: 'HOTEL' | 'FLIGHT' | 'TRAIN';
        amount: number;
        paymentStatus: string;
        createdAt: string;
        hotel?: {
            propertyName: string;
            roomName: string;
            checkIn: string;
            checkOut: string;
        } | null;
        transport?: {
            operatorName: string;
            transportCode: string;
            class: string;
            origin: string;
            destination: string;
            seatNumber?: string;
        } | null;
        guest?: {
            name: string;
            email?: string;
            phone?: string;
        } | null;
    };
    qris: {
        merchantName: string;
        nmid: string;
        image: string;
    };
}

export default function Payment({ booking, qris }: PaymentProps) {
    const [timeLeft, setTimeLeft] = useState(15 * 60); // 15 minutes
    const [copied, setCopied] = useState(false);
    const [isSimulating, setIsSimulating] = useState(false);
    const [isPaid, setIsPaid] = useState(booking.paymentStatus === 'PAID');

    // Countdown Timer
    useEffect(() => {
        if (isPaid) return;
        const timer = setInterval(() => {
            setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
        }, 1000);
        return () => clearInterval(timer);
    }, [isPaid]);

    const formatTime = (seconds: number) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    };

    const formatCurrency = (val: number) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            maximumFractionDigits: 0,
        }).format(val);
    };

    const handleCopyAmount = () => {
        navigator.clipboard.writeText(booking.amount.toString());
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleConfirmPayment = async () => {
        setIsSimulating(true);
        try {
            const res = await axios.post(`/checkout/payment/${booking.orderId}/simulate`);
            if (res.data.success) {
                setIsPaid(true);
                setIsSimulating(false);
            }
        } catch (err) {
            console.error('Payment confirmation error:', err);
            setIsSimulating(false);
        }
    };

    const handleDownloadQris = () => {
        const link = document.createElement('a');
        link.href = qris.image;
        link.download = `QRIS-${booking.orderId}.jpg`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <MainLayout>
            <Head title={`Pembayaran QRIS - ${booking.orderId}`} />

            <div className="bg-slate-50 min-h-screen py-8 sm:py-12 px-4 sm:px-6">
                <div className="max-w-4xl mx-auto space-y-6">
                    {/* Top Status Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
                        <div>
                            <div className="flex items-center gap-2 text-xs font-bold text-slate-500 mb-1">
                                <span className="bg-red-50 text-red-600 border border-red-200 px-2.5 py-0.5 rounded-full font-semibold">
                                    QRIS Standar Nasional (ASPI & Bank Indonesia)
                                </span>
                                <span>•</span>
                                <span className="flex items-center gap-1 text-emerald-600 font-semibold">
                                    <ShieldCheck className="w-3.5 h-3.5" /> Transaksi Terverifikasi
                                </span>
                            </div>
                            <h1 className="text-xl sm:text-2xl font-black text-slate-900">
                                Pembayaran QRIS Resmi
                            </h1>
                        </div>

                        {/* Timer Badge */}
                        <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 text-amber-900 px-4 py-2.5 rounded-xl text-xs font-bold self-start sm:self-center">
                            <Clock className="w-4 h-4 text-amber-600 animate-pulse" />
                            <span>Batas Waktu Bayar: <strong className="text-sm font-mono text-amber-700">{formatTime(timeLeft)}</strong></span>
                        </div>
                    </div>

                    {isPaid ? (
                        <Card className="bg-white border-emerald-300 shadow-lg p-8 sm:p-10 text-center space-y-5 rounded-3xl">
                            <div className="w-20 h-20 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center mx-auto shadow-inner">
                                <CheckCircle2 className="w-12 h-12" />
                            </div>
                            <div className="space-y-2">
                                <h2 className="text-2xl font-black text-slate-900">
                                    Pembayaran Berhasil Dikonfirmasi!
                                </h2>
                                <p className="text-sm text-slate-600 max-w-md mx-auto">
                                    Transaksi QRIS untuk pesanan <strong>#{booking.orderId}</strong> telah lunas dan E-Voucher resmi telah diterbitkan.
                                </p>
                            </div>
                            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                                <Link
                                    href="/"
                                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 h-11 px-6 rounded-xl bg-[#0070BA] hover:bg-[#005B99] text-white font-bold text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070BA]"
                                >
                                    <ArrowLeft className="w-4 h-4" />
                                    <span>Kembali ke Beranda</span>
                                </Link>
                                <Link
                                    href={`/bookings?search_id=${booking.orderId}`}
                                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 h-11 px-6 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 font-bold text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070BA]"
                                >
                                    <Download className="w-4 h-4 text-[#0070BA]" />
                                    <span>Lihat Pesanan & E-Voucher</span>
                                </Link>
                            </div>
                        </Card>
                    ) : (
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                            {/* Left Column: QRIS Graphic Card */}
                            <div className="lg:col-span-7 space-y-4">
                                <Card className="bg-white border-slate-200 shadow-sm rounded-3xl overflow-hidden">
                                    {/* QRIS Header Banner */}
                                    <div className="bg-gradient-to-r from-red-600 via-rose-600 to-red-700 px-6 py-4 text-white text-center">
                                        <div className="flex items-center justify-center gap-2 mb-1">
                                            <span className="text-lg font-black tracking-wider">QRIS</span>
                                            <span className="text-xs bg-white/20 px-2 py-0.5 rounded-full font-medium">GPN</span>
                                        </div>
                                        <p className="text-xs text-white/90 font-medium">
                                            Scan QRIS di bawah ini dengan E-Wallet atau Mobile Banking apa pun
                                        </p>
                                    </div>

                                    <CardContent className="p-6 text-center space-y-5">
                                        {/* Merchant Name Box */}
                                        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 space-y-1">
                                            <div className="flex items-center justify-center gap-1.5 text-slate-800 font-extrabold text-sm sm:text-base">
                                                <Store className="w-4 h-4 text-red-600" />
                                                <span>{qris.merchantName}</span>
                                            </div>
                                            <p className="text-[11px] font-mono text-slate-500 font-semibold">
                                                NMID: {qris.nmid} • A01
                                            </p>
                                        </div>

                                        {/* Real QRIS Image Frame */}
                                        <div className="relative inline-block p-3 bg-white border-2 border-red-100 rounded-3xl shadow-md group">
                                            <img
                                                src={qris.image}
                                                alt="QRIS Merchant"
                                                className="w-full max-w-[280px] sm:max-w-[320px] mx-auto rounded-2xl object-contain shadow-xs transition-transform hover:scale-[1.01]"
                                            />
                                        </div>

                                        {/* Total Amount Pill */}
                                        <div className="bg-blue-50/70 border border-blue-200/80 p-4 rounded-2xl">
                                            <p className="text-xs text-slate-600 font-semibold">Total Tagihan Yang Harus Dibayar</p>
                                            <div className="flex items-center justify-center gap-2 mt-1">
                                                <span className="text-2xl sm:text-3xl font-black text-[#0194F3]">
                                                    {formatCurrency(booking.amount)}
                                                </span>
                                                <button
                                                    type="button"
                                                    onClick={handleCopyAmount}
                                                    className="p-1.5 bg-white border border-blue-200 text-blue-600 hover:bg-blue-100/50 rounded-lg transition"
                                                    title="Salin Nominal"
                                                >
                                                    {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                                                </button>
                                            </div>
                                            <p className="text-[11px] text-slate-500 mt-1">
                                                *Silakan transfer sesuai nominal di atas saat memindai kode QRIS
                                            </p>
                                        </div>

                                        {/* Actions */}
                                        <div className="space-y-2.5 pt-1">
                                            <Button
                                                type="button"
                                                onClick={handleConfirmPayment}
                                                disabled={isSimulating}
                                                className="w-full bg-[#FF5E1F] hover:bg-[#e04f16] text-white font-extrabold h-13 rounded-2xl text-sm sm:text-base shadow-lg shadow-[#FF5E1F]/20 flex items-center justify-center gap-2"
                                            >
                                                {isSimulating ? (
                                                    <>
                                                        <Loader2 className="w-5 h-5 animate-spin" />
                                                        Memverifikasi Pembayaran...
                                                    </>
                                                ) : (
                                                    <>
                                                        <Sparkles className="w-5 h-5" />
                                                        Saya Sudah Bayar (Konfirmasi Pembayaran)
                                                    </>
                                                )}
                                            </Button>

                                            <Button
                                                type="button"
                                                variant="outline"
                                                onClick={handleDownloadQris}
                                                className="w-full text-xs font-bold text-slate-700 h-10 rounded-xl border-slate-300 hover:bg-slate-50"
                                            >
                                                <Download className="w-3.5 h-3.5 mr-1.5" />
                                                Unduh Gambar QRIS
                                            </Button>
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>

                            {/* Right Column: Order Summary & Supported Apps */}
                            <div className="lg:col-span-5 space-y-4">
                                {/* Order Summary Card */}
                                <Card className="bg-white border-slate-200 shadow-2xs rounded-3xl p-5 sm:p-6 space-y-4">
                                    <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                                        <p className="text-xs font-extrabold text-slate-500 uppercase tracking-wider">
                                            Rincian Pemesanan
                                        </p>
                                        <Badge variant="outline" className="text-[10px] font-bold uppercase">
                                            {booking.bookingType}
                                        </Badge>
                                    </div>

                                    <div className="space-y-2.5 text-xs">
                                        <div className="flex justify-between">
                                            <span className="text-slate-500">ID Transaksi</span>
                                            <span className="font-mono font-bold text-slate-900">{booking.orderId}</span>
                                        </div>

                                        {booking.hotel && (
                                            <>
                                                <div className="flex justify-between items-start">
                                                    <span className="text-slate-500">Hotel / Resor</span>
                                                    <span className="font-bold text-slate-900 text-right max-w-[200px]">
                                                        {booking.hotel.propertyName}
                                                    </span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span className="text-slate-500">Tipe Kamar</span>
                                                    <span className="font-semibold text-slate-800 text-right">
                                                        {booking.hotel.roomName}
                                                    </span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span className="text-slate-500">Tanggal Menginap</span>
                                                    <span className="font-medium text-slate-700">
                                                        {booking.hotel.checkIn} – {booking.hotel.checkOut}
                                                    </span>
                                                </div>
                                            </>
                                        )}

                                        {booking.transport && (
                                            <>
                                                <div className="flex justify-between items-start">
                                                    <span className="text-slate-500">Transportasi</span>
                                                    <span className="font-bold text-slate-900 text-right">
                                                        {booking.transport.operatorName} ({booking.transport.transportCode})
                                                    </span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span className="text-slate-500">Rute Perjalanan</span>
                                                    <span className="font-medium text-slate-800">
                                                        {booking.transport.origin} → {booking.transport.destination}
                                                    </span>
                                                </div>
                                                {booking.transport.seatNumber && (
                                                    <div className="flex justify-between">
                                                        <span className="text-slate-500">Nomor Kursi</span>
                                                        <span className="font-bold text-[#0194F3]">
                                                            Kursi {booking.transport.seatNumber} ({booking.transport.class})
                                                        </span>
                                                    </div>
                                                )}
                                            </>
                                        )}

                                        {booking.guest && (
                                            <div className="flex justify-between pt-2 border-t border-slate-100">
                                                <span className="text-slate-500">Nama Pemesan</span>
                                                <span className="font-semibold text-slate-800">{booking.guest.name}</span>
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex justify-between items-baseline pt-3 border-t border-slate-100">
                                        <span className="text-xs font-bold text-slate-700">Total Pembayaran</span>
                                        <span className="text-lg font-black text-[#0194F3]">
                                            {formatCurrency(booking.amount)}
                                        </span>
                                    </div>
                                </Card>

                                {/* Supported Apps Guide */}
                                <Card className="bg-white border-slate-200 shadow-2xs rounded-3xl p-5 sm:p-6 space-y-3">
                                    <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                                        <Smartphone className="w-4 h-4 text-[#0194F3]" />
                                        <span>Bisa Dibayar Menggunakan:</span>
                                    </div>
                                    <div className="grid grid-cols-2 gap-2 text-[11px] font-semibold text-slate-700">
                                        <div className="flex items-center gap-1.5 bg-slate-50 p-2 rounded-xl border border-slate-200/60">
                                            <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
                                            <span>BCA / myBCA</span>
                                        </div>
                                        <div className="flex items-center gap-1.5 bg-slate-50 p-2 rounded-xl border border-slate-200/60">
                                            <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
                                            <span>Livin by Mandiri</span>
                                        </div>
                                        <div className="flex items-center gap-1.5 bg-slate-50 p-2 rounded-xl border border-slate-200/60">
                                            <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
                                            <span>BRImo</span>
                                        </div>
                                        <div className="flex items-center gap-1.5 bg-slate-50 p-2 rounded-xl border border-slate-200/60">
                                            <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
                                            <span>BNI Mobile</span>
                                        </div>
                                        <div className="flex items-center gap-1.5 bg-slate-50 p-2 rounded-xl border border-slate-200/60">
                                            <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
                                            <span>GoPay</span>
                                        </div>
                                        <div className="flex items-center gap-1.5 bg-slate-50 p-2 rounded-xl border border-slate-200/60">
                                            <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
                                            <span>OVO</span>
                                        </div>
                                        <div className="flex items-center gap-1.5 bg-slate-50 p-2 rounded-xl border border-slate-200/60">
                                            <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
                                            <span>ShopeePay</span>
                                        </div>
                                        <div className="flex items-center gap-1.5 bg-slate-50 p-2 rounded-xl border border-slate-200/60">
                                            <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
                                            <span>DANA</span>
                                        </div>
                                    </div>
                                </Card>

                                {/* Instruction Steps */}
                                <Card className="bg-white border-slate-200 shadow-2xs rounded-3xl p-5 sm:p-6 space-y-2.5">
                                    <p className="text-xs font-bold text-slate-900">
                                        Petunjuk Pembayaran QRIS:
                                    </p>
                                    <ol className="text-xs text-slate-600 space-y-2 list-decimal pl-4 leading-relaxed">
                                        <li>Buka aplikasi m-Banking atau E-Wallet pilihan Anda.</li>
                                        <li>Pilih fitur <strong>Scan / Bayar QRIS</strong>.</li>
                                        <li>Pindai gambar QRIS di samping.</li>
                                        <li>Pastikan nama penerima: <strong>{qris.merchantName}</strong>.</li>
                                        <li>Masukkan nominal transfer sesuai tagihan ({formatCurrency(booking.amount)}).</li>
                                        <li>Setelah berhasil, klik tombol <strong>"Saya Sudah Bayar"</strong> di bawah QRIS.</li>
                                    </ol>
                                </Card>

                                {/* Back Link */}
                                <div className="text-center pt-1">
                                    <Link
                                        href="/"
                                        className="text-xs font-bold text-[#0070BA] hover:text-[#005B99] inline-flex items-center justify-center min-h-[44px] gap-1.5 px-3"
                                    >
                                        <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Beranda
                                    </Link>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </MainLayout>
    );
}
