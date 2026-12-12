import React, { useState, useEffect } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    ShieldCheck,
    CreditCard,
    Hotel,
    Plane,
    Train,
    Calendar,
    Users,
    Bookmark,
    CheckCircle2,
    Lock,
    AlertCircle,
    Loader2,
    Clock,
    RotateCcw,
    ArrowLeft,
    Tag,
    Upload,
    FileText,
    MailCheck,
} from 'lucide-react';
import { WhooshIcon, BusIcon, ShuttleIcon, CarIcon } from '@/components/Icons/TransitIcons';
import { SavedPassenger, PageProps } from '@/types';
import {
    computeClientPromoDiscount,
    LOKA_PROMOS,
    PROMO_STORAGE_KEY,
} from '@/lib/promos';
import axios from 'axios';

interface CheckoutItem {
    type: 'HOTEL' | 'FLIGHT' | 'TRAIN' | 'WHOOSH' | 'BUS' | 'SHUTTLE' | 'CAR';
    // Hotel fields
    propertyId?: string;
    propertyName?: string;
    roomId?: string;
    roomName?: string;
    rateKey?: string;
    checkIn?: string;
    checkOut?: string;
    guests?: number;
    rooms?: number;
    mealType?: string;
    isRefundable?: boolean;
    // Transport fields
    scheduleId?: number;
    operatorName?: string;
    transportCode?: string;
    class?: string;
    seatNumber?: string;
    carriageNumber?: string;
    originCode?: string;
    originCity?: string;
    destinationCode?: string;
    destinationCity?: string;
    departureTime?: string;
    departureDate?: string;
    arrivalTime?: string;
    price: number;
}

interface CheckoutShowProps {
    type: 'HOTEL' | 'FLIGHT' | 'TRAIN' | 'WHOOSH' | 'BUS' | 'SHUTTLE' | 'CAR';
    item: CheckoutItem;
    savedPassengers: SavedPassenger[];
    midtransClientKey?: string;
    midtransSnapUrl?: string;
    cravepayClientKey?: string;
}

export default function Show({
    type,
    item,
    savedPassengers,
    midtransClientKey = 'SB-Mid-client-YOUR_CLIENT_KEY_HERE',
    midtransSnapUrl = 'https://app.sandbox.midtrans.com/snap/snap.js',
    cravepayClientKey,
}: CheckoutShowProps) {
    const { auth } = usePage<PageProps>().props;
    const user = auth?.user;

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    // Midtrans Snap Pending & Cancellation State
    const [pendingOrder, setPendingOrder] = useState<{
        orderId: string;
        token: string;
        secondsLeft: number;
    } | null>(null);

    const [isCancelling, setIsCancelling] = useState(false);
    const [cancelledOrder, setCancelledOrder] = useState<string | null>(null);
    const [paidSuccessOrder, setPaidSuccessOrder] = useState<string | null>(null);
    const [mockSnapModal, setMockSnapModal] = useState<boolean>(false);
    const [activeSnapToken, setActiveSnapToken] = useState<string>('');
    const [activeOrderId, setActiveOrderId] = useState<string>('');

    // Payment Proof Upload State (shown after Midtrans Snap selection / completion)
    const [proofUploadOrder, setProofUploadOrder] = useState<{
        orderId: string;
        amount: number;
    } | null>(null);
    const [proofChannel, setProofChannel] = useState<string>('QRIS (GoPay / ShopeePay / OVO / DANA)');
    const [proofPayerName, setProofPayerName] = useState<string>(user?.name ?? '');
    const [proofNote, setProofNote] = useState<string>('');
    const [proofFile, setProofFile] = useState<File | null>(null);
    const [proofPreviewUrl, setProofPreviewUrl] = useState<string | null>(null);
    const [isUploadingProof, setIsUploadingProof] = useState<boolean>(false);
    const [proofUploadError, setProofUploadError] = useState<string | null>(null);
    const [proofSubmittedInfo, setProofSubmittedInfo] = useState<{
        orderId: string;
        channel: string;
        uploadedAt: string;
        recipientEmail: string | null;
        bookingsUrl: string;
    } | null>(null);

    // Promo / Voucher Code state (auto-loads claimed promo from localStorage if applicable)
    const [promoInput, setPromoInput] = useState<string>('');
    const [appliedPromoCode, setAppliedPromoCode] = useState<string>('');
    const [promoError, setPromoError] = useState<string | null>(null);

    useEffect(() => {
        if (typeof window === 'undefined') return;
        try {
            const raw = window.localStorage.getItem(PROMO_STORAGE_KEY);
            if (!raw) return;
            const parsed = JSON.parse(raw) as { code?: string };
            if (parsed?.code) {
                const check = computeClientPromoDiscount(parsed.code, type, item.price);
                if (check.promo && !check.error) {
                    setPromoInput(check.promo.code);
                    setAppliedPromoCode(check.promo.code);
                }
            }
        } catch {
            // Ignore malformed storage
        }
    }, [type, item.price]);

    const promoSummary = computeClientPromoDiscount(appliedPromoCode, type, item.price);
    const eligiblePromos = LOKA_PROMOS.filter(
        (p) => p.bookingType === type || p.bookingType === 'ALL'
    );

    const handleApplyPromo = (codeToApply?: string) => {
        const target = (codeToApply ?? promoInput).trim().toUpperCase();
        if (!target) {
            setAppliedPromoCode('');
            setPromoError(null);
            return;
        }
        const check = computeClientPromoDiscount(target, type, item.price);
        if (check.error || !check.promo) {
            setPromoError(check.error ?? 'Kode promo tidak valid.');
            return;
        }
        setPromoInput(check.promo.code);
        setAppliedPromoCode(check.promo.code);
        setPromoError(null);
    };

    const handleClearPromo = () => {
        setPromoInput('');
        setAppliedPromoCode('');
        setPromoError(null);
    };

    // Load Midtrans Snap Script
    useEffect(() => {
        const scriptId = 'midtrans-snap-script';
        if (!document.getElementById(scriptId) && midtransSnapUrl) {
            const script = document.createElement('script');
            script.id = scriptId;
            script.src = midtransSnapUrl;
            script.setAttribute('data-client-key', midtransClientKey || '');
            script.async = true;
            document.body.appendChild(script);
        }
    }, [midtransSnapUrl, midtransClientKey]);

    // Official Countdown Timer: 15-minute validity ticks down every second
    useEffect(() => {
        if (!pendingOrder || pendingOrder.secondsLeft <= 0) return;
        const timer = setInterval(() => {
            setPendingOrder((prev) => {
                if (!prev) return null;
                if (prev.secondsLeft <= 1) {
                    clearInterval(timer);
                    return { ...prev, secondsLeft: 0 };
                }
                return { ...prev, secondsLeft: prev.secondsLeft - 1 };
            });
        }, 1000);
        return () => clearInterval(timer);
    }, [pendingOrder]);

    const formatTimer = (seconds: number) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    };

    // Primary guest form state
    const [title, setTitle] = useState('MR');
    const [firstName, setFirstName] = useState(user?.name.split(' ')[0] ?? '');
    const [lastName, setLastName] = useState(user?.name.split(' ').slice(1).join(' ') || 'Traveler');
    const [idType, setIdType] = useState('KTP');
    const [idNumber, setIdNumber] = useState('');
    const [email, setEmail] = useState(user?.email ?? '');
    const [phone, setPhone] = useState(user?.phone ?? '');
    const [specialRequest, setSpecialRequest] = useState('');

    const formatCurrency = (val: number) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            maximumFractionDigits: 0,
        }).format(val);
    };

    // Quick Pick: auto-fill form with chosen saved passenger
    const handleQuickPick = (passengerId: string) => {
        const selected = savedPassengers.find((p) => p.id === Number(passengerId));
        if (selected) {
            setTitle(selected.title);
            setFirstName(selected.first_name);
            setLastName(selected.last_name);
            setIdType(selected.id_type);
            setIdNumber(selected.id_number);
            if (selected.email) setEmail(selected.email);
            if (selected.phone) setPhone(selected.phone);
        }
    };

    const handleCancelOrder = async (orderId: string) => {
        setIsCancelling(true);
        setErrorMessage(null);
        try {
            const res = await axios.post(`/checkout/${orderId}/cancel`);
            if (res.data.success) {
                setPendingOrder(null);
                setMockSnapModal(false);
                setCancelledOrder(orderId);
            } else {
                setErrorMessage(res.data.message || 'Gagal membatalkan transaksi.');
            }
        } catch (err: any) {
            const msg = err.response?.data?.message || 'Gagal menghubungi server untuk membatalkan transaksi resmi Midtrans.';
            setErrorMessage(msg);
        } finally {
            setIsCancelling(false);
        }
    };

    const openProofUploadStep = (orderId: string, amount?: number) => {
        if (typeof document !== 'undefined') {
            document.body.style.overflow = '';
        }
        setMockSnapModal(false);
        setPendingOrder(null);
        setIsSubmitting(false);
        setErrorMessage(null);
        setProofUploadError(null);
        if (!proofPayerName.trim()) {
            const fullName = `${firstName} ${lastName}`.trim();
            setProofPayerName(fullName || user?.name || '');
        }
        setProofUploadOrder({
            orderId,
            amount: amount ?? promoSummary.finalAmount,
        });
    };

    const handleProofFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const selected = e.target.files?.[0] ?? null;
        if (proofPreviewUrl) {
            URL.revokeObjectURL(proofPreviewUrl);
            setProofPreviewUrl(null);
        }
        setProofUploadError(null);
        if (!selected) {
            setProofFile(null);
            return;
        }
        if (selected.size > 5 * 1024 * 1024) {
            setProofFile(null);
            setProofUploadError('Ukuran file maksimal 5 MB. Silakan pilih file yang lebih kecil.');
            return;
        }
        setProofFile(selected);
        if (selected.type.startsWith('image/')) {
            setProofPreviewUrl(URL.createObjectURL(selected));
        }
    };

    const handleUploadProofSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!proofUploadOrder) return;
        if (!proofFile) {
            setProofUploadError('Silakan unggah foto atau PDF bukti pembayaran Midtrans Snap terlebih dahulu.');
            return;
        }

        setIsUploadingProof(true);
        setProofUploadError(null);

        const formData = new FormData();
        formData.append('payment_proof', proofFile);
        formData.append('payment_channel', proofChannel);
        formData.append('payer_name', proofPayerName.trim());
        formData.append('payment_note', proofNote.trim());

        try {
            const res = await axios.post(
                `/checkout/${proofUploadOrder.orderId}/upload-proof`,
                formData,
                { headers: { 'Content-Type': 'multipart/form-data' } }
            );
            if (res.data?.success) {
                setProofSubmittedInfo({
                    orderId: proofUploadOrder.orderId,
                    channel: proofChannel,
                    uploadedAt: res.data.uploaded_at ?? 'Baru saja',
                    recipientEmail: res.data.recipient_email ?? email ?? user?.email ?? null,
                    bookingsUrl: res.data.bookings_url ?? `/bookings?search_id=${proofUploadOrder.orderId}`,
                });
                setProofUploadOrder(null);
                setProofFile(null);
                if (proofPreviewUrl) {
                    URL.revokeObjectURL(proofPreviewUrl);
                    setProofPreviewUrl(null);
                }
            } else {
                setProofUploadError(res.data?.message || 'Gagal mengunggah bukti pembayaran.');
            }
        } catch (err: any) {
            const validationErrors = err.response?.data?.errors;
            const firstErr = validationErrors
                ? Object.values(validationErrors).flat()[0]
                : null;
            setProofUploadError(
                (firstErr as string) ||
                    err.response?.data?.message ||
                    'Terjadi kesalahan saat mengirim bukti pembayaran.'
            );
        } finally {
            setIsUploadingProof(false);
        }
    };

    const handleResumePayment = () => {
        if (!pendingOrder) return;
        const snapToken = pendingOrder.token;
        const orderId = pendingOrder.orderId;

        if (typeof window !== 'undefined' && (window as any).snap?.pay) {
            (window as any).snap.pay(snapToken, {
                onSuccess: () => {
                    openProofUploadStep(orderId);
                },
                onPending: () => {
                    openProofUploadStep(orderId);
                },
                onError: () => {
                    setErrorMessage('Pembayaran dibatalkan atau kedaluwarsa.');
                },
                onClose: () => {
                    // Popup closed again, keep pending state active
                },
            });
        } else {
            setActiveSnapToken(snapToken);
            setActiveOrderId(orderId);
            setMockSnapModal(true);
        }
    };

    const handlePayNow = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setErrorMessage(null);
        setCancelledOrder(null);

        const payload: Record<string, unknown> = {
            booking_type: type,
            special_request: specialRequest,
            promo_code: appliedPromoCode || undefined,
            guests: [
                {
                    title,
                    first_name: firstName,
                    last_name: lastName,
                    id_type: idType,
                    id_number: idNumber,
                    email,
                    phone,
                },
            ],
        };

        if (type === 'HOTEL') {
            payload.property_id = item.propertyId;
            payload.property_name = item.propertyName;
            payload.room_id = item.roomId;
            payload.room_name = item.roomName;
            payload.rate_key = item.rateKey;
            payload.check_in_date = item.checkIn;
            payload.check_out_date = item.checkOut;
            payload.num_rooms = item.rooms ?? 1;
            payload.num_adults = item.guests ?? 1;
            payload.meal_type = item.mealType ?? 'RO';
            payload.is_refundable = item.isRefundable ?? false;
            payload.server_verified_price = item.price;
        } else {
            payload.schedule_id = item.scheduleId;
            payload.seat_number = item.seatNumber;
            payload.carriage_number = item.carriageNumber;
        }

        try {
            const res = await axios.post('/api/checkout', payload);
            if (res.data.success && res.data.snap_token) {
                const snapToken = res.data.snap_token;
                const orderId = res.data.order_id;
                setActiveSnapToken(snapToken);
                setActiveOrderId(orderId);

                if (typeof window !== 'undefined' && (window as any).snap?.pay && !res.data.is_mock) {
                    (window as any).snap.pay(snapToken, {
                        onSuccess: () => {
                            openProofUploadStep(orderId, res.data.final_amount);
                        },
                        onPending: () => {
                            openProofUploadStep(orderId, res.data.final_amount);
                        },
                        onError: () => {
                            setErrorMessage('Pembayaran gagal atau kedaluwarsa di sistem Midtrans.');
                            setIsSubmitting(false);
                        },
                        onClose: () => {
                            setPendingOrder({ orderId, token: snapToken, secondsLeft: 900 });
                            setIsSubmitting(false);
                        },
                    });
                } else {
                    // Sandbox template key mode / fallback Snap selector
                    setIsSubmitting(false);
                    setMockSnapModal(true);
                }
            } else if (res.data.require_login) {
                window.location.href = res.data.redirect_url;
            } else {
                setErrorMessage(res.data.message || 'Gagal membuat tagihan pembayaran.');
                setIsSubmitting(false);
            }
        } catch (err: any) {
            console.error(err);
            if (err.response?.status === 401 && err.response?.data?.redirect_url) {
                window.location.href = err.response.data.redirect_url;
                return;
            }
            const msg = err.response?.data?.message || 'Terjadi kesalahan sistem saat memproses transaksi pembayaran.';
            setErrorMessage(msg);
            setIsSubmitting(false);
        }
    };

    return (
        <MainLayout>
            <Head title="Checkout & Pembayaran Aman - Loka" />

            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
                {/* Header Title */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
                    <div>
                        <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2">
                            <Lock className="w-6 h-6 text-[#0070BA]" />
                            Checkout & Pembayaran Aman
                        </h1>
                        <p className="text-xs text-slate-600 mt-1">
                            Isi data tamu dan selesaikan pembayaran aman via Midtrans Payment Gateway.
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <Link
                            href="/"
                            className="inline-flex items-center gap-1.5 h-10 px-3.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-slate-800 transition-colors"
                        >
                            <ArrowLeft className="w-3.5 h-3.5 text-[#0070BA]" />
                            <span>Beranda</span>
                        </Link>
                        <div className="hidden sm:flex items-center gap-2 text-xs text-emerald-700 font-bold bg-emerald-50 px-3 py-2 rounded-xl border border-emerald-200">
                            <ShieldCheck className="w-4 h-4" />
                            <span>Enkripsi 256-bit SSL</span>
                        </div>
                    </div>
                </div>

                {/* Paid Success Card with Clear Back-to-Home Navigation */}
                {paidSuccessOrder && (
                    <Card className="bg-emerald-50/80 border-2 border-emerald-400 rounded-2xl shadow-sm">
                        <CardContent className="p-6 sm:p-8 text-center space-y-4">
                            <div className="w-16 h-16 rounded-full bg-emerald-700 text-white flex items-center justify-center mx-auto shadow-sm">
                                <CheckCircle2 className="w-9 h-9" />
                            </div>
                            <div className="space-y-1.5">
                                <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                                    Pembayaran Berhasil & E-Voucher Terbit!
                                </h2>
                                <p className="text-xs sm:text-sm text-slate-700 max-w-lg mx-auto">
                                    Pesanan <span className="font-mono font-bold">#{paidSuccessOrder}</span> telah lunas terverifikasi. Anda dapat kembali ke beranda atau mengunduh e-voucher Anda sekarang.
                                </p>
                            </div>
                            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                                <Link
                                    href="/"
                                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 h-11 px-6 rounded-xl bg-[#0070BA] hover:bg-[#005B99] text-white font-bold text-xs transition-colors"
                                >
                                    <ArrowLeft className="w-4 h-4" />
                                    <span>Kembali ke Beranda</span>
                                </Link>
                                <Link
                                    href={`/bookings?search_id=${paidSuccessOrder}`}
                                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 h-11 px-6 rounded-xl bg-[#C83E06] hover:bg-[#A63203] text-white font-bold text-xs transition-colors"
                                >
                                    <span>Lihat Tiket & E-Voucher</span>
                                </Link>
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* Proof Submitted: Waiting for Admin Validation */}
                {proofSubmittedInfo && (
                    <Card className="bg-[#E8F6FF]/50 border-2 border-[#0070BA] rounded-2xl shadow-sm">
                        <CardContent className="p-6 sm:p-8 space-y-5">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-sky-200 pb-4">
                                <div className="flex items-start gap-3">
                                    <div className="w-11 h-11 rounded-xl bg-[#0070BA] text-white flex items-center justify-center shrink-0">
                                        <Clock className="w-5 h-5" aria-hidden="true" />
                                    </div>
                                    <div>
                                        <h2 className="text-lg sm:text-xl font-black text-slate-900">
                                            Bukti Pembayaran Diterima, Menunggu Validasi Admin
                                        </h2>
                                        <p className="text-xs text-slate-700 mt-0.5">
                                            ID Pesanan:{' '}
                                            <span className="font-mono font-bold text-slate-900">
                                                {proofSubmittedInfo.orderId}
                                            </span>
                                        </p>
                                    </div>
                                </div>
                                <Badge className="bg-white text-[#0070BA] border border-sky-300 font-bold text-xs px-3 py-1 self-start sm:self-center">
                                    Menunggu Validasi Admin
                                </Badge>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                                <div className="rounded-xl bg-white border border-slate-200 p-3.5 space-y-1">
                                    <p className="text-slate-500 font-semibold">Metode Midtrans Snap</p>
                                    <p className="font-bold text-slate-900">{proofSubmittedInfo.channel}</p>
                                    <p className="text-[11px] text-slate-500">Diunggah pada {proofSubmittedInfo.uploadedAt}</p>
                                </div>
                                <div className="rounded-xl bg-white border border-slate-200 p-3.5 space-y-1">
                                    <p className="text-slate-500 font-semibold flex items-center gap-1.5">
                                        <MailCheck className="w-3.5 h-3.5 text-[#0070BA]" aria-hidden="true" />
                                        Tujuan E-Ticket &amp; QR Check-In
                                    </p>
                                    <p className="font-bold text-slate-900 break-all">
                                        {proofSubmittedInfo.recipientEmail ?? 'Email akun pendaftar Anda'}
                                    </p>
                                    <p className="text-[11px] text-slate-500">
                                        Dikirim otomatis setelah admin memvalidasi bukti pembayaran.
                                    </p>
                                </div>
                            </div>

                            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
                                <Link
                                    href={proofSubmittedInfo.bookingsUrl}
                                    className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-xl bg-[#0070BA] hover:bg-[#005B99] text-white font-bold text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070BA] focus-visible:ring-offset-2"
                                >
                                    <span>Pantau Status di Pesanan Saya</span>
                                </Link>
                                <Link
                                    href="/"
                                    className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 font-bold text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070BA]"
                                >
                                    <ArrowLeft className="w-4 h-4 text-[#0070BA]" aria-hidden="true" />
                                    <span>Kembali ke Beranda</span>
                                </Link>
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* Upload Payment Proof Form (After Midtrans Snap Selection) */}
                {proofUploadOrder && !proofSubmittedInfo && (
                    <Card className="bg-white border-2 border-[#0070BA] rounded-2xl shadow-sm">
                        <CardHeader className="pb-4 border-b border-slate-100">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                <div>
                                    <CardTitle className="text-lg font-black text-slate-900 flex items-center gap-2">
                                        <Upload className="w-5 h-5 text-[#0070BA]" aria-hidden="true" />
                                        Form Bukti Pembayaran Midtrans Snap
                                    </CardTitle>
                                    <p className="text-xs text-slate-600 mt-1">
                                        Unggah bukti transfer atau tangkapan layar pembayaran untuk pesanan{' '}
                                        <span className="font-mono font-bold text-slate-900">{proofUploadOrder.orderId}</span>{' '}
                                        agar admin dapat memvalidasi dan mengirimkan QR Check-In ke email Anda.
                                    </p>
                                </div>
                                <div className="text-left sm:text-right shrink-0">
                                    <span className="text-[11px] font-semibold text-slate-500 block">Total Tagihan</span>
                                    <span className="text-base font-black font-mono text-[#0070BA]">
                                        {formatCurrency(proofUploadOrder.amount)}
                                    </span>
                                </div>
                            </div>
                        </CardHeader>

                        <CardContent className="p-5 sm:p-6">
                            <form onSubmit={handleUploadProofSubmit} className="space-y-4">
                                {proofUploadError && (
                                    <div
                                        role="alert"
                                        className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-2.5 text-rose-800 text-xs font-semibold"
                                    >
                                        <AlertCircle className="w-4 h-4 shrink-0 text-rose-700 mt-0.5" aria-hidden="true" />
                                        <span>{proofUploadError}</span>
                                    </div>
                                )}

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div className="space-y-1.5">
                                        <Label htmlFor="proof_channel" className="text-xs font-bold text-slate-800">
                                            Metode Midtrans Snap yang Dipilih <span className="text-rose-700">*</span>
                                        </Label>
                                        <Select value={proofChannel} onValueChange={setProofChannel}>
                                            <SelectTrigger id="proof_channel" className="h-11 text-xs bg-white border-slate-300">
                                                <SelectValue placeholder="Pilih metode pembayaran" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="QRIS (GoPay / ShopeePay / OVO / DANA)">
                                                    QRIS (GoPay / ShopeePay / OVO / DANA)
                                                </SelectItem>
                                                <SelectItem value="Virtual Account BCA">Virtual Account BCA</SelectItem>
                                                <SelectItem value="Virtual Account Mandiri">Virtual Account Mandiri</SelectItem>
                                                <SelectItem value="Virtual Account BNI">Virtual Account BNI</SelectItem>
                                                <SelectItem value="Virtual Account BRI">Virtual Account BRI</SelectItem>
                                                <SelectItem value="Kartu Kredit / Debit Midtrans">
                                                    Kartu Kredit / Debit Midtrans
                                                </SelectItem>
                                                <SelectItem value="Gerai Retail / Metode Lainnya">
                                                    Gerai Retail / Metode Lainnya
                                                </SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div className="space-y-1.5">
                                        <Label htmlFor="proof_payer" className="text-xs font-bold text-slate-800">
                                            Nama Pengirim / Pemilik Akun
                                        </Label>
                                        <Input
                                            id="proof_payer"
                                            value={proofPayerName}
                                            onChange={(e) => setProofPayerName(e.target.value)}
                                            placeholder="Sesuai nama rekening atau e-wallet"
                                            className="h-11 text-xs border-slate-300"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-1.5">
                                    <Label htmlFor="proof_file" className="text-xs font-bold text-slate-800">
                                        Foto / Screenshot Bukti Pembayaran <span className="text-rose-700">*</span>
                                    </Label>
                                    <label
                                        htmlFor="proof_file"
                                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 min-h-[84px] p-4 rounded-xl border-2 border-dashed border-slate-300 hover:border-[#0070BA] bg-slate-50/70 transition-colors cursor-pointer"
                                    >
                                        <div className="flex items-center gap-3 min-w-0">
                                            <div className="w-10 h-10 rounded-lg bg-[#E8F6FF] text-[#0070BA] flex items-center justify-center shrink-0">
                                                <FileText className="w-5 h-5" aria-hidden="true" />
                                            </div>
                                            <div className="min-w-0">
                                                <p className="text-xs font-bold text-slate-900 truncate">
                                                    {proofFile ? proofFile.name : 'Pilih file bukti pembayaran (JPG, PNG, WEBP, atau PDF)'}
                                                </p>
                                                <p className="text-[11px] text-slate-500">
                                                    {proofFile
                                                        ? `${(proofFile.size / 1024).toFixed(0)} KB siap dikirim`
                                                        : 'Maksimal ukuran file 5 MB'}
                                                </p>
                                            </div>
                                        </div>
                                        <span className="inline-flex items-center justify-center min-h-[44px] px-4 rounded-lg bg-white border border-slate-300 text-xs font-bold text-[#0070BA] shrink-0">
                                            {proofFile ? 'Ganti File' : 'Pilih File'}
                                        </span>
                                        <input
                                            id="proof_file"
                                            type="file"
                                            accept="image/jpeg,image/png,image/webp,application/pdf"
                                            onChange={handleProofFileChange}
                                            className="sr-only"
                                        />
                                    </label>

                                    {proofPreviewUrl && (
                                        <div className="mt-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
                                            <p className="text-[11px] font-bold text-slate-600 mb-2">Pratinjau Bukti Pembayaran:</p>
                                            <img
                                                src={proofPreviewUrl}
                                                alt="Pratinjau bukti pembayaran"
                                                width={320}
                                                height={220}
                                                className="max-h-56 w-auto rounded-lg border border-slate-200 object-contain bg-white"
                                            />
                                        </div>
                                    )}
                                </div>

                                <div className="space-y-1.5">
                                    <Label htmlFor="proof_note" className="text-xs font-bold text-slate-800">
                                        Catatan / Nomor Referensi (Opsional)
                                    </Label>
                                    <Input
                                        id="proof_note"
                                        value={proofNote}
                                        onChange={(e) => setProofNote(e.target.value)}
                                        placeholder="Contoh: Transfer via BCA Mobile jam 14:35 WIB"
                                        maxLength={500}
                                        className="h-11 text-xs border-slate-300"
                                    />
                                </div>

                                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
                                    <Button
                                        type="submit"
                                        disabled={isUploadingProof}
                                        className="min-h-[44px] px-6 rounded-xl bg-[#C83E06] hover:bg-[#A63203] text-white font-bold text-xs cursor-pointer flex items-center justify-center gap-2"
                                    >
                                        {isUploadingProof ? (
                                            <>
                                                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                                                <span>Mengirim Bukti...</span>
                                            </>
                                        ) : (
                                            <>
                                                <Upload className="w-4 h-4" aria-hidden="true" />
                                                <span>Kirim Bukti Pembayaran</span>
                                            </>
                                        )}
                                    </Button>

                                    <Button
                                        type="button"
                                        variant="outline"
                                        disabled={isUploadingProof}
                                        onClick={() => {
                                            setProofUploadOrder(null);
                                            setPendingOrder({
                                                orderId: proofUploadOrder.orderId,
                                                token: activeSnapToken,
                                                secondsLeft: 900,
                                            });
                                        }}
                                        className="min-h-[44px] px-4 rounded-xl border-slate-300 text-slate-700 hover:bg-slate-50 font-bold text-xs cursor-pointer"
                                    >
                                        Kembali ke Opsi Midtrans
                                    </Button>
                                </div>
                            </form>
                        </CardContent>
                    </Card>
                )}

                {/* Cancelled Order Confirmation Card */}
                {cancelledOrder && (
                    <div className="p-5 bg-amber-50 border border-amber-200 rounded-2xl space-y-2">
                        <div className="flex items-center gap-2 text-amber-900 font-bold text-sm">
                            <CheckCircle2 className="w-5 h-5 text-amber-600 shrink-0" />
                            <span>Transaksi #{cancelledOrder} Berhasil Dibatalkan</span>
                        </div>
                        <p className="text-xs text-amber-800 leading-relaxed">
                            Sesuai regulasi pembatalan resmi Midtrans, tagihan pembayaran dan alokasi kursi pesanan Anda telah resmi dibatalkan dan kuota kursi telah dibebaskan kembali ke sistem.
                        </p>
                        <div className="pt-2">
                            <Button asChild size="sm" className="bg-[#0194F3] hover:bg-[#007ccb] text-white font-bold text-xs h-9 px-4 rounded-lg">
                                <Link href={type === 'HOTEL' ? '/hotels' : '/transports'}>
                                    Cari Jadwal / Kamar Lain
                                </Link>
                            </Button>
                        </div>
                    </div>
                )}

                {/* Active Pending Order & Cancellation Card (Midtrans Snap Closed State) */}
                {pendingOrder && (
                    <Card className="bg-amber-50/70 border-2 border-amber-300 rounded-2xl shadow-xs">
                        <CardContent className="p-5 space-y-3">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-amber-200">
                                <div className="flex items-center gap-2.5">
                                    <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0 font-bold">
                                        <Clock className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <h3 className="text-sm font-extrabold text-amber-950">
                                            Menunggu Pembayaran (Snap Payment Ditutup)
                                        </h3>
                                        <p className="text-xs text-amber-800 font-medium">
                                            ID Pesanan: <span className="font-mono font-bold">{pendingOrder.orderId}</span>
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2">
                                    <span className="text-xs font-bold text-amber-900">Sisa Waktu Resmi Midtrans:</span>
                                    <Badge className="bg-amber-600 text-white font-mono font-black text-sm px-2.5 py-1">
                                        {formatTimer(pendingOrder.secondsLeft)}
                                    </Badge>
                                </div>
                            </div>

                            <p className="text-xs text-amber-900 leading-relaxed">
                                Sesuai batas waktu pembayaran resmi Midtrans, transaksi Anda tetap aktif di sistem payment gateway selama waktu di atas. Anda dapat melanjutkan proses pembayaran atau membatalkan pesanan sekarang untuk membebaskan kursi.
                            </p>

                            <div className="flex flex-wrap items-center gap-3 pt-1">
                                <Button
                                    type="button"
                                    onClick={() => openProofUploadStep(pendingOrder.orderId)}
                                    className="bg-[#C83E06] hover:bg-[#A63203] text-white font-bold text-xs min-h-[44px] px-5 rounded-xl cursor-pointer"
                                >
                                    <Upload className="w-4 h-4 mr-1.5" aria-hidden="true" />
                                    Sudah Bayar? Unggah Bukti Pembayaran
                                </Button>

                                <Button
                                    type="button"
                                    onClick={handleResumePayment}
                                    className="bg-[#0070BA] hover:bg-[#005B99] text-white font-bold text-xs min-h-[44px] px-5 rounded-xl cursor-pointer"
                                >
                                    <CreditCard className="w-4 h-4 mr-1.5" aria-hidden="true" />
                                    Buka Ulang Midtrans Snap
                                </Button>

                                <Button
                                    type="button"
                                    onClick={() => handleCancelOrder(pendingOrder.orderId)}
                                    disabled={isCancelling}
                                    variant="outline"
                                    className="border-rose-300 text-rose-800 hover:bg-rose-50 font-bold text-xs min-h-[44px] px-5 rounded-xl cursor-pointer"
                                >
                                    {isCancelling ? (
                                        <>
                                            <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />
                                            Membatalkan di Midtrans...
                                        </>
                                    ) : (
                                        <>
                                            <RotateCcw className="w-3.5 h-3.5 mr-1.5" />
                                            Batalkan Transaksi Resmi
                                        </>
                                    )}
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                )}

                {errorMessage && (
                    <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl flex items-center gap-3 text-rose-700 text-xs font-semibold">
                        <AlertCircle className="w-5 h-5 shrink-0 text-rose-600" />
                        <span>{errorMessage}</span>
                    </div>
                )}

                {!proofUploadOrder && !proofSubmittedInfo && !paidSuccessOrder && (
                <form onSubmit={handlePayNow} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    {/* Left Column: Guest & Contact Forms */}
                    <div className="lg:col-span-7 space-y-6">
                        {/* Quick Pick from Saved Passengers */}
                        {savedPassengers.length > 0 && (
                            <Card className="bg-[#E8F6FF]/60 border-sky-200 rounded-2xl">
                                <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                    <div className="flex items-center gap-2.5">
                                        <div className="w-8 h-8 rounded-lg bg-[#0194F3] text-white flex items-center justify-center shrink-0">
                                            <Bookmark className="w-4 h-4" />
                                        </div>
                                        <div>
                                            <p className="text-xs font-bold text-slate-900">Quick-Pick Penumpang</p>
                                            <p className="text-[11px] text-slate-500">Pilih data tersimpan untuk isi otomatis 1-klik</p>
                                        </div>
                                    </div>

                                    <div className="w-full sm:w-56">
                                        <Select onValueChange={handleQuickPick}>
                                            <SelectTrigger className="h-9 text-xs font-semibold bg-white border-sky-300">
                                                <SelectValue placeholder="Pilih Penumpang Tersimpan" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {savedPassengers.map((p) => (
                                                    <SelectItem key={p.id} value={String(p.id)} className="text-xs">
                                                        {p.title} {p.first_name} {p.last_name} ({p.id_type})
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </CardContent>
                            </Card>
                        )}

                        {/* Contact Information */}
                        <Card className="bg-white border-slate-200 rounded-2xl">
                            <CardHeader className="pb-3 border-b border-slate-100">
                                <CardTitle className="text-sm font-extrabold text-slate-900">
                                    Data Kontak Pemesan (Untuk E-Voucher)
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="p-5 space-y-4">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div className="space-y-1">
                                        <Label className="text-xs font-bold">Email Penerima Tiket</Label>
                                        <Input
                                            type="email"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            placeholder="contoh: nama@email.com"
                                            className="h-10 text-xs"
                                            required
                                        />
                                        <p className="text-[10px] text-slate-400">E-Voucher resmi PDF akan dikirimkan ke email ini.</p>
                                    </div>

                                    <div className="space-y-1">
                                        <Label className="text-xs font-bold">Nomor Handphone / WhatsApp</Label>
                                        <Input
                                            type="tel"
                                            value={phone}
                                            onChange={(e) => setPhone(e.target.value)}
                                            placeholder="contoh: 081234567890"
                                            className="h-10 text-xs"
                                            required
                                        />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Guest / Passenger Details */}
                        <Card className="bg-white border-slate-200 rounded-2xl">
                            <CardHeader className="pb-3 border-b border-slate-100 flex flex-row items-center justify-between">
                                <CardTitle className="text-sm font-extrabold text-slate-900">
                                    {type === 'HOTEL' ? 'Data Tamu Menginap' : 'Data Penumpang'}
                                </CardTitle>
                                {item.seatNumber && (
                                    <Badge className="bg-[#E8F6FF] text-[#0194F3] border-none font-bold text-xs">
                                        Kursi: {item.seatNumber} ({item.carriageNumber})
                                    </Badge>
                                )}
                            </CardHeader>
                            <CardContent className="p-5 space-y-4">
                                <div className="grid grid-cols-3 gap-2">
                                    <div className="space-y-1">
                                        <Label className="text-xs font-bold">Gelar</Label>
                                        <select
                                            value={title}
                                            onChange={(e) => setTitle(e.target.value)}
                                            className="w-full h-10 rounded-lg border border-slate-300 text-xs px-2 bg-white focus:outline-none focus:ring-2 focus:ring-[#0194F3]/20"
                                        >
                                            <option value="MR">Tuan (Mr.)</option>
                                            <option value="MRS">Nyonya (Mrs.)</option>
                                            <option value="MISS">Nona (Miss)</option>
                                        </select>
                                    </div>
                                    <div className="space-y-1 col-span-2">
                                        <Label className="text-xs font-bold">Jenis Identitas Resmi</Label>
                                        <select
                                            value={idType}
                                            onChange={(e) => setIdType(e.target.value)}
                                            className="w-full h-10 rounded-lg border border-slate-300 text-xs px-2 bg-white focus:outline-none focus:ring-2 focus:ring-[#0194F3]/20"
                                        >
                                            <option value="KTP">KTP (e-KTP Indonesia)</option>
                                            <option value="PASSPORT">Paspor Internasional</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1">
                                        <Label className="text-xs font-bold">Nama Depan (Sesuai KTP)</Label>
                                        <Input
                                            value={firstName}
                                            onChange={(e) => setFirstName(e.target.value)}
                                            placeholder="Nama depan"
                                            className="h-10 text-xs"
                                            required
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <Label className="text-xs font-bold">Nama Belakang</Label>
                                        <Input
                                            value={lastName}
                                            onChange={(e) => setLastName(e.target.value)}
                                            placeholder="Nama belakang"
                                            className="h-10 text-xs"
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="space-y-1">
                                    <Label className="text-xs font-bold">Nomor Identitas ({idType})</Label>
                                    <Input
                                        value={idNumber}
                                        onChange={(e) => setIdNumber(e.target.value)}
                                        placeholder={idType === 'KTP' ? '16 digit NIK KTP' : 'Nomor Paspor'}
                                        className="h-10 text-xs font-mono"
                                        required
                                    />
                                    <p className="text-[10px] text-slate-400">Pastikan sesuai dengan tanda pengenal yang dibawa saat check-in / boarding.</p>
                                </div>

                                <div className="space-y-1 pt-2">
                                    <Label className="text-xs font-bold">Permintaan Khusus (Opsional)</Label>
                                    <Textarea
                                        value={specialRequest}
                                        onChange={(e) => setSpecialRequest(e.target.value)}
                                        placeholder="Contoh: Bebas asap rokok, check-in lebih awal, lantai tinggi, dsb."
                                        className="text-xs h-20"
                                    />
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Right Column: Order Summary & Midtrans Payment */}
                    <div className="lg:col-span-5 space-y-6">
                        <Card className="bg-white border-slate-200 rounded-2xl overflow-hidden shadow-xs sticky top-20">
                            <CardHeader className="bg-slate-50/70 pb-3 border-b border-slate-100">
                                <CardTitle className="text-sm font-black text-slate-900 flex items-center gap-2">
                                    {type === 'HOTEL' ? (
                                        <Hotel className="w-4 h-4 text-[#0194F3]" />
                                    ) : type === 'FLIGHT' ? (
                                        <Plane className="w-4 h-4 text-[#0194F3]" />
                                    ) : type === 'WHOOSH' ? (
                                        <WhooshIcon className="w-4 h-4 text-[#FF5E1F]" />
                                    ) : type === 'BUS' ? (
                                        <BusIcon className="w-4 h-4 text-[#0194F3]" />
                                    ) : type === 'SHUTTLE' ? (
                                        <ShuttleIcon className="w-4 h-4 text-[#0194F3]" />
                                    ) : type === 'CAR' ? (
                                        <CarIcon className="w-4 h-4 text-[#0194F3]" />
                                    ) : (
                                        <Train className="w-4 h-4 text-[#0194F3]" />
                                    )}
                                    Ringkasan Pesanan
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="p-5 space-y-4">
                                {type === 'HOTEL' ? (
                                    <div className="space-y-2">
                                        <h3 className="font-extrabold text-slate-900 text-sm">{item.propertyName}</h3>
                                        <p className="text-xs text-[#0194F3] font-semibold">{item.roomName}</p>
                                        <div className="text-xs text-slate-500 space-y-1 pt-2">
                                            <p className="flex items-center gap-1.5">
                                                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                                                <span>{item.checkIn} s/d {item.checkOut} (1 Malam)</span>
                                            </p>
                                            <p className="flex items-center gap-1.5">
                                                <Users className="w-3.5 h-3.5 text-slate-400" />
                                                <span>{item.rooms} Kamar, {item.guests} Tamu</span>
                                            </p>
                                            <div className="pt-1">
                                                {item.isRefundable ? (
                                                    <Badge className="bg-emerald-600 text-white font-bold text-[10px]">
                                                        Bisa Refund
                                                    </Badge>
                                                ) : (
                                                    <Badge variant="outline" className="text-slate-500 text-[10px]">
                                                        Non-Refundable
                                                    </Badge>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="space-y-2">
                                        <div className="flex items-center justify-between">
                                            <h3 className="font-extrabold text-slate-900 text-sm">{item.operatorName}</h3>
                                            <Badge variant="outline" className="text-[10px] font-bold">
                                                {item.class}
                                            </Badge>
                                        </div>
                                        <p className="text-xs font-mono text-slate-400">{item.transportCode}</p>

                                        <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs space-y-1">
                                            <div className="flex justify-between font-bold text-slate-800">
                                                <span>{item.originCode} ({item.departureTime})</span>
                                                <span className="text-slate-400">ke</span>
                                                <span>{item.destinationCode} ({item.arrivalTime})</span>
                                            </div>
                                            <p className="text-[11px] text-slate-500">{item.departureDate}</p>
                                            <p className="text-xs font-extrabold text-[#0194F3] pt-1">
                                                {type === 'CAR' ? 'Unit / Paket Terpilih' : 'Kursi Terpilih'}: {item.seatNumber} ({item.carriageNumber})
                                            </p>
                                        </div>
                                    </div>
                                )}

                                <div className="h-px bg-slate-100" />

                                {/* Promo / Voucher Code Input & Quick Picks */}
                                <div className="space-y-2.5">
                                    <Label htmlFor="promo-code-input" className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                                        <Tag className="w-3.5 h-3.5 text-[#FF5E1F]" />
                                        <span>Kode Promo LokaBook</span>
                                    </Label>

                                    <div className="flex items-center gap-2">
                                        <Input
                                            id="promo-code-input"
                                            value={promoInput}
                                            onChange={(e) => {
                                                setPromoInput(e.target.value.toUpperCase());
                                                setPromoError(null);
                                            }}
                                            placeholder="Masukkan kode promo (mis. LOKAMID10)"
                                            className="h-9 text-xs font-mono uppercase"
                                        />
                                        {appliedPromoCode ? (
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                onClick={handleClearPromo}
                                                className="h-9 text-xs font-bold text-rose-600 border-rose-200 hover:bg-rose-50 shrink-0"
                                            >
                                                Hapus
                                            </Button>
                                        ) : (
                                            <Button
                                                type="button"
                                                size="sm"
                                                onClick={() => handleApplyPromo()}
                                                className="h-9 bg-[#0070BA] hover:bg-[#005B99] text-white text-xs font-bold shrink-0"
                                            >
                                                Pakai
                                            </Button>
                                        )}
                                    </div>

                                    {promoError && (
                                        <p className="text-[11px] font-medium text-rose-600">
                                            {promoError}
                                        </p>
                                    )}

                                    <div className="flex flex-wrap gap-1.5">
                                        {eligiblePromos.map((p) => {
                                            const active = appliedPromoCode === p.code;
                                            return (
                                                <button
                                                    key={p.id}
                                                    type="button"
                                                    onClick={() => handleApplyPromo(p.code)}
                                                    className={`px-2.5 py-1 rounded-lg border text-[10px] font-bold transition-colors cursor-pointer ${
                                                        active
                                                            ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                                                            : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-[#E8F6FF] hover:border-sky-200 hover:text-[#0070BA]'
                                                    }`}
                                                >
                                                    {p.code} • {p.discountBadge}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>

                                <div className="h-px bg-slate-100" />

                                {/* Pricing Breakdown */}
                                <div className="space-y-2 text-xs">
                                    <div className="flex justify-between text-slate-600">
                                        <span>Tarif Dasar</span>
                                        <span className="font-semibold text-slate-900">{formatCurrency(item.price)}</span>
                                    </div>
                                    <div className="flex justify-between text-slate-600">
                                        <span>Biaya Layanan & Pajak</span>
                                        <span className="font-semibold text-emerald-600">GRATIS</span>
                                    </div>
                                    {promoSummary.promo && promoSummary.discount > 0 && (
                                        <div className="flex justify-between text-emerald-700 font-semibold">
                                            <span>Promo ({promoSummary.promo.code})</span>
                                            <span>- {formatCurrency(promoSummary.discount)}</span>
                                        </div>
                                    )}
                                    <div className="h-px bg-slate-100 pt-1" />
                                    <div className="flex justify-between items-baseline pt-1">
                                        <span className="font-bold text-slate-900 text-sm">Total Tagihan</span>
                                        <span className="font-black text-[#0194F3] text-xl">
                                            {formatCurrency(promoSummary.finalAmount)}
                                        </span>
                                    </div>
                                </div>

                                <div className="h-px bg-slate-100" />

                                {/* Midtrans Payment Gateway Info */}
                                <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/80 space-y-2">
                                    <div className="flex items-center justify-between">
                                        <span className="text-[11px] font-bold text-slate-700">Metode Pembayaran Resmi</span>
                                        <Badge className="bg-[#0194F3] text-white text-[10px]">Midtrans Snap</Badge>
                                    </div>
                                    <p className="text-[11px] text-slate-500 leading-relaxed">
                                        Pembayaran resmi diproses melalui <strong>Midtrans Payment Gateway</strong> mendukung QRIS (GoPay/ShopeePay), Virtual Account BCA, Mandiri, BNI, BRI, serta Kartu Kredit/Debit secara instan.
                                    </p>
                                </div>

                                {/* Action Orange CTA */}
                                <Button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="w-full bg-[#FF5E1F] hover:bg-[#e04f16] text-white font-extrabold h-12 rounded-xl shadow-lg shadow-[#FF5E1F]/25 text-sm transition-transform active:scale-95 flex items-center justify-center gap-2"
                                >
                                    {isSubmitting ? (
                                        <>
                                            <Loader2 className="w-4 h-4 animate-spin" />
                                            <span>Membuka Midtrans Snap...</span>
                                        </>
                                    ) : (
                                        <>
                                            <CreditCard className="w-4 h-4" />
                                            <span>Bayar Sekarang ({formatCurrency(promoSummary.finalAmount)})</span>
                                        </>
                                    )}
                                </Button>
                            </CardContent>
                        </Card>
                    </div>
                </form>
                )}

                {/* Midtrans Snap Selection / Sandbox Modal */}
                {mockSnapModal && (
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="midtrans-snap-modal-title"
                        className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4"
                    >
                        <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
                            <div className="flex items-center justify-between border-b pb-3 border-slate-100">
                                <div className="flex items-center gap-2">
                                    <div className="w-8 h-8 rounded-lg bg-[#0070BA] text-white flex items-center justify-center font-bold">
                                        <CreditCard className="w-4 h-4" aria-hidden="true" />
                                    </div>
                                    <div>
                                        <h3 id="midtrans-snap-modal-title" className="font-extrabold text-slate-900 text-sm">Midtrans Snap Payment</h3>
                                        <p className="text-[11px] text-slate-500">Pilih metode &amp; lanjutkan konfirmasi bukti</p>
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    aria-label="Tutup jendela Midtrans Snap"
                                    onClick={() => {
                                        setMockSnapModal(false);
                                        setPendingOrder({
                                            orderId: activeOrderId,
                                            token: activeSnapToken,
                                            secondsLeft: 900,
                                        });
                                    }}
                                    className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 text-sm font-bold cursor-pointer"
                                >
                                    <span aria-hidden="true">X</span>
                                </button>
                            </div>

                            <div className="p-3.5 bg-slate-50 rounded-xl space-y-1.5 text-xs">
                                <div className="flex justify-between text-slate-600">
                                    <span>ID Pesanan:</span>
                                    <span className="font-mono font-bold text-slate-900">{activeOrderId}</span>
                                </div>
                                <div className="flex justify-between text-slate-600">
                                    <span>Snap Token:</span>
                                    <span className="font-mono text-[10px] text-slate-500 truncate max-w-[200px]">{activeSnapToken}</span>
                                </div>
                                <div className="flex justify-between text-slate-600 pt-1 border-t border-slate-200">
                                    <span className="font-bold">Total Pembayaran:</span>
                                    <span className="font-black text-[#0194F3]">{formatCurrency(promoSummary.finalAmount)}</span>
                                </div>
                            </div>

                            <p className="text-xs text-slate-600 leading-relaxed">
                                Pilih metode pembayaran pada Midtrans Snap, lalu lanjutkan ke form unggah bukti pembayaran agar admin dapat memvalidasi pesanan Anda.
                            </p>

                            <div className="space-y-2.5 pt-1">
                                <Button
                                    type="button"
                                    onClick={() => openProofUploadStep(activeOrderId)}
                                    className="w-full bg-[#0070BA] hover:bg-[#005B99] text-white font-bold text-xs min-h-[44px] rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
                                >
                                    <Upload className="w-4 h-4" aria-hidden="true" />
                                    Saya Sudah Bayar, Lanjut Unggah Bukti Pembayaran
                                </Button>

                                <Button
                                    type="button"
                                    onClick={() => {
                                        setMockSnapModal(false);
                                        setPendingOrder({
                                            orderId: activeOrderId,
                                            token: activeSnapToken,
                                            secondsLeft: 900,
                                        });
                                    }}
                                    variant="outline"
                                    className="w-full border-amber-300 text-amber-900 hover:bg-amber-50 font-bold text-xs min-h-[44px] rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
                                >
                                    <Clock className="w-4 h-4" aria-hidden="true" />
                                    Bayar Nanti (Simpan Tagihan 15 Menit)
                                </Button>

                                <Button
                                    type="button"
                                    onClick={() => handleCancelOrder(activeOrderId)}
                                    disabled={isCancelling}
                                    variant="ghost"
                                    className="w-full text-rose-700 hover:bg-rose-50 font-bold text-xs min-h-[44px] rounded-xl cursor-pointer"
                                >
                                    Batalkan Transaksi Sekarang
                                </Button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </MainLayout>
    );
}
