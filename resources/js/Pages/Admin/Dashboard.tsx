import React, { useMemo, useState } from 'react';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import ApplicationLogo from '@/components/ApplicationLogo';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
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
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import {
    Activity,
    ArrowLeft,
    ArrowUpRight,
    Ban,
    CheckCircle2,
    Clock,
    CreditCard,
    Download,
    Edit3,
    ExternalLink,
    FileCheck2,
    Home,
    Hotel,
    LayoutDashboard,
    LogOut,
    MailCheck,
    MapPin,
    Menu,
    Plus,
    Power,
    Receipt,
    Search,
    Send,
    ShieldCheck,
    Star,
    Trash2,
    UserCheck,
    UserMinus,
    Users,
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
    is_active: boolean;
    images?: string[];
    rooms?: Array<{
        id: number;
        name: string;
        inventories?: Array<{ base_price: number }>;
    }>;
}

interface ScheduleItem {
    id: number;
    route_id: number;
    transport_type: string;
    operator_name: string;
    transport_code: string;
    departure_time: string;
    arrival_time: string;
    class: string;
    price: number;
    total_seats: number;
    available_seats: number;
    route?: {
        origin_city: string;
        origin_code: string;
        destination_city: string;
        destination_code: string;
    };
}

interface RouteItem {
    id: number;
    type: string;
    origin_code: string;
    origin_city: string;
    destination_code: string;
    destination_city: string;
}

interface ManagedUserItem {
    id: number;
    name: string;
    email: string;
    phone?: string | null;
    role: string;
    is_suspended: boolean;
    suspended_at?: string | null;
    suspension_reason?: string | null;
    loyalty_points: number;
    bookings_count: number;
    created_at: string;
}

interface BookingItem {
    id: number;
    partner_booking_id: string;
    booking_type: string;
    itinerary_id?: string | null;
    booking_status: string;
    payment_status: string;
    total_sell_amount: number;
    special_request?: string | null;
    payment_proof_path?: string | null;
    payment_proof_channel?: string | null;
    payment_proof_payer_name?: string | null;
    payment_proof_note?: string | null;
    payment_proof_uploaded_at?: string | null;
    payment_rejection_reason?: string | null;
    checkin_qr_code?: string | null;
    ticket_sent_at?: string | null;
    ticket_email_status?: string | null;
    ticket_email_recipient?: string | null;
    ticket_email_error?: string | null;
    created_at: string;
    user?: {
        name: string;
        email: string;
    };
    hotel?: {
        property_name: string;
        room_name: string;
    };
    guests?: Array<{ first_name: string; last_name: string; email?: string | null }>;
}

interface RevenueSeriesPoint {
    label: string;
    revenue: number;
    count: number;
}

interface ServiceBreakdownItem {
    type: string;
    label: string;
    count: number;
    revenue: number;
}

interface AdminDashboardProps {
    bookings: BookingItem[];
    properties: PropertyItem[];
    schedules: ScheduleItem[];
    routes: RouteItem[];
    users: ManagedUserItem[];
    stats: {
        totalBookings: number;
        totalRevenue: number;
        totalIssued: number;
        totalPending: number;
        totalWaitingValidation?: number;
        totalUnpaid?: number;
        totalCancelled: number;
        totalProperties: number;
        activeProperties: number;
        totalRooms: number;
        totalSchedules: number;
        totalUsers: number;
        activeUsers: number;
        suspendedUsers: number;
    };
    revenueSeries: RevenueSeriesPoint[];
    serviceBreakdown: ServiceBreakdownItem[];
    mailConfig?: {
        mailer: string;
        fromAddress: string;
    };
}

type AdminSection = 'overview' | 'properties' | 'transports' | 'users' | 'transactions';

const TRANSPORT_CLASS_OPTIONS = [
    { value: 'EKONOMI', label: 'Ekonomi' },
    { value: 'BISNIS', label: 'Bisnis' },
    { value: 'EKSEKUTIF', label: 'Eksekutif' },
    { value: 'PREMIUM EKONOMI', label: 'Premium Ekonomi' },
    { value: 'FIRST CLASS', label: 'First Class' },
    { value: 'SLEEPER', label: 'Suite Sleeper' },
    { value: 'PRIVATE MPV', label: 'Private MPV' },
    { value: 'LEPAS KUNCI', label: 'Lepas Kunci' },
    { value: 'DENGAN SUPIR', label: 'Dengan Supir' },
];

const SUSPENSION_REASON_PRESETS = [
    'Indikasi aktivitas mencurigakan atau penyalahgunaan promo',
    'Pembayaran bermasalah atau tagihan tertunggak berulang',
    'Pelanggaran Syarat & Ketentuan layanan LokaBook',
    'Permintaan peninjauan keamanan akun sementara',
];

export default function Dashboard({
    bookings,
    properties,
    schedules,
    routes,
    users,
    stats,
    revenueSeries,
    serviceBreakdown,
    mailConfig,
}: AdminDashboardProps) {
    const { auth, flash } = usePage<PageProps>().props;
    const currentAdmin = auth?.user;

    const [activeSection, setActiveSection] = useState<AdminSection>('overview');
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [chartMetric, setChartMetric] = useState<'revenue' | 'count'>('revenue');
    const [userFilter, setUserFilter] = useState<'ALL' | 'ACTIVE' | 'SUSPENDED' | 'ADMIN'>('ALL');
    const [transportTypeFilter, setTransportTypeFilter] = useState<string>('ALL');
    const [bookingStatusFilter, setBookingStatusFilter] = useState<string>('ALL');

    // Add / Edit Property Modals
    const [openAddProp, setOpenAddProp] = useState(false);
    const [editingProperty, setEditingProperty] = useState<PropertyItem | null>(null);

    // Add / Edit Schedule Modals
    const [openAddSched, setOpenAddSched] = useState(false);
    const [editingSchedule, setEditingSchedule] = useState<ScheduleItem | null>(null);

    // Add / Edit Transaction Modals
    const [openAddBooking, setOpenAddBooking] = useState(false);
    const [editingBooking, setEditingBooking] = useState<BookingItem | null>(null);
    const [stopAllMinAge, setStopAllMinAge] = useState<'0' | '15' | '30' | '60'>('0');
    const [stoppingBookingId, setStoppingBookingId] = useState<number | null>(null);
    const [bulkStopping, setBulkStopping] = useState(false);

    // User Suspension Modal
    const [suspendingUser, setSuspendingUser] = useState<ManagedUserItem | null>(null);
    const suspendForm = useForm({
        suspension_reason: '',
    });

    // Payment Proof Validation Modal
    const [validatingBooking, setValidatingBooking] = useState<BookingItem | null>(null);
    const [showRejectInput, setShowRejectInput] = useState(false);
    const [approvingBookingId, setApprovingBookingId] = useState<number | null>(null);
    const [resendingTicketId, setResendingTicketId] = useState<number | null>(null);
    const rejectProofForm = useForm({
        rejection_reason: '',
    });

    const propForm = useForm({
        name: '',
        property_type: 'HOTEL',
        city: 'Jakarta',
        address: '',
        star_rating: 4,
        description: '',
        image_url: '',
        base_price: 850000,
        default_room_name: 'Deluxe Twin Room',
    });

    const editPropForm = useForm({
        name: '',
        property_type: 'HOTEL',
        city: '',
        address: '',
        star_rating: 4,
        base_price: 850000,
    });

    const schedForm = useForm({
        route_id: routes[0]?.id ? String(routes[0].id) : '',
        transport_type: 'FLIGHT',
        operator_name: '',
        transport_code: '',
        departure_time: '',
        arrival_time: '',
        class: 'EKONOMI',
        price: 950000,
        total_seats: 36,
    });

    const editSchedForm = useForm({
        operator_name: '',
        transport_code: '',
        class: 'EKONOMI',
        price: 500000,
    });

    const bookingForm = useForm({
        user_id: users[0]?.id ? String(users[0].id) : '',
        booking_type: 'HOTEL',
        booking_status: 'ISSUED',
        payment_status: 'PAID',
        total_sell_amount: 850000,
        guest_name: '',
        guest_email: '',
        property_name: '',
        room_name: 'Deluxe Room',
        seat_number: '1A',
        special_request: '',
    });

    const editBookingForm = useForm({
        booking_status: 'PENDING',
        payment_status: 'UNPAID',
        total_sell_amount: 500000,
        itinerary_id: '',
        special_request: '',
    });

    const formatCurrency = (val: number) =>
        new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            maximumFractionDigits: 0,
        }).format(val);

    const todayLabel = useMemo(
        () =>
            new Intl.DateTimeFormat('id-ID', {
                day: '2-digit',
                month: 'long',
                year: 'numeric',
            }).format(new Date()),
        []
    );

    const q = searchQuery.trim().toLowerCase();

    const filteredProperties = useMemo(
        () =>
            properties.filter(
                (p) =>
                    !q ||
                    p.name.toLowerCase().includes(q) ||
                    p.city.toLowerCase().includes(q) ||
                    p.property_type.toLowerCase().includes(q)
            ),
        [properties, q]
    );

    const filteredSchedules = useMemo(
        () =>
            schedules.filter((s) => {
                const matchesType =
                    transportTypeFilter === 'ALL' || s.transport_type === transportTypeFilter;
                const matchesQuery =
                    !q ||
                    s.operator_name.toLowerCase().includes(q) ||
                    s.transport_code.toLowerCase().includes(q) ||
                    (s.route?.origin_city ?? '').toLowerCase().includes(q) ||
                    (s.route?.destination_city ?? '').toLowerCase().includes(q);
                return matchesType && matchesQuery;
            }),
        [schedules, transportTypeFilter, q]
    );

    const filteredUsers = useMemo(
        () =>
            users.filter((u) => {
                const matchesStatus =
                    userFilter === 'ALL' ||
                    (userFilter === 'ACTIVE' && !u.is_suspended) ||
                    (userFilter === 'SUSPENDED' && u.is_suspended) ||
                    (userFilter === 'ADMIN' && u.role === 'ADMIN');
                const matchesQuery =
                    !q ||
                    u.name.toLowerCase().includes(q) ||
                    u.email.toLowerCase().includes(q) ||
                    (u.phone ?? '').toLowerCase().includes(q);
                return matchesStatus && matchesQuery;
            }),
        [users, userFilter, q]
    );

    const filteredBookings = useMemo(
        () =>
            bookings.filter(
                (b) =>
                    !q ||
                    b.partner_booking_id.toLowerCase().includes(q) ||
                    b.booking_type.toLowerCase().includes(q) ||
                    (b.user?.name ?? '').toLowerCase().includes(q) ||
                    (b.user?.email ?? '').toLowerCase().includes(q)
            ),
        [bookings, q]
    );

    const isAbandonedUnpaid = (b: BookingItem) =>
        b.payment_status === 'UNPAID' && b.booking_status !== 'CANCELLED';

    const getElapsedMinutes = (createdAt: string): number => {
        const ts = new Date(createdAt).getTime();
        if (Number.isNaN(ts)) return 0;
        return Math.max(0, Math.floor((Date.now() - ts) / 60000));
    };

    const formatOrderAge = (createdAt: string): string => {
        const mins = getElapsedMinutes(createdAt);
        if (mins < 1) return 'Baru saja';
        if (mins < 60) return `${mins} mnt lalu`;
        const hours = Math.floor(mins / 60);
        if (hours < 24) return `${hours} jam lalu`;
        return `${Math.floor(hours / 24)} hr lalu`;
    };

    const unpaidBookings = useMemo(() => bookings.filter(isAbandonedUnpaid), [bookings]);
    const isWaitingVerification = (b: BookingItem) =>
        b.payment_status === 'WAITING_VERIFICATION' && b.booking_status !== 'CANCELLED';
    const waitingVerificationBookings = useMemo(
        () => bookings.filter(isWaitingVerification),
        [bookings]
    );
    const staleUnpaidCount = useMemo(
        () => unpaidBookings.filter((b) => getElapsedMinutes(b.created_at) >= 15).length,
        [unpaidBookings]
    );
    const matchingStopAllCount = useMemo(() => {
        const minMins = Number(stopAllMinAge);
        return unpaidBookings.filter((b) => minMins === 0 || getElapsedMinutes(b.created_at) >= minMins).length;
    }, [unpaidBookings, stopAllMinAge]);

    const openPaymentValidation = (booking: BookingItem) => {
        setValidatingBooking(booking);
        setShowRejectInput(false);
        rejectProofForm.reset();
        rejectProofForm.clearErrors();
    };

    const handleApprovePayment = (bookingId: number) => {
        setApprovingBookingId(bookingId);
        router.post(
            `/admin/bookings/${bookingId}/approve-payment`,
            {},
            {
                preserveScroll: true,
                onSuccess: () => setValidatingBooking(null),
                onFinish: () => setApprovingBookingId(null),
            }
        );
    };

    const handleRejectPayment = (e: React.FormEvent) => {
        e.preventDefault();
        if (!validatingBooking) return;
        rejectProofForm.post(`/admin/bookings/${validatingBooking.id}/reject-payment`, {
            preserveScroll: true,
            onSuccess: () => {
                setValidatingBooking(null);
                setShowRejectInput(false);
                rejectProofForm.reset();
            },
        });
    };

    const handleResendTicket = (bookingId: number) => {
        setResendingTicketId(bookingId);
        router.post(
            `/admin/bookings/${bookingId}/resend-ticket`,
            {},
            {
                preserveScroll: true,
                onFinish: () => setResendingTicketId(null),
            }
        );
    };

    const handleStopSingleBooking = (bookingId: number) => {
        setStoppingBookingId(bookingId);
        router.post(
            `/admin/bookings/${bookingId}/stop-payment`,
            {},
            {
                preserveScroll: true,
                onFinish: () => setStoppingBookingId(null),
            }
        );
    };

    const handleStopAbandonedBulk = () => {
        setBulkStopping(true);
        router.post(
            '/admin/bookings/stop-abandoned',
            { min_age_minutes: Number(stopAllMinAge) },
            {
                preserveScroll: true,
                onFinish: () => setBulkStopping(false),
            }
        );
    };

    // Chart metrics
    const maxSeriesVal = useMemo(() => {
        const vals = revenueSeries.map((pt) => (chartMetric === 'revenue' ? pt.revenue : pt.count));
        return Math.max(1, ...vals);
    }, [revenueSeries, chartMetric]);

    const svgChartPoints = useMemo(() => {
        const w = 640;
        const h = 190;
        const padX = 28;
        const padY = 22;
        const usableW = w - padX * 2;
        const usableH = h - padY * 2;

        const coords = revenueSeries.map((pt, idx) => {
            const val = chartMetric === 'revenue' ? pt.revenue : pt.count;
            const x =
                revenueSeries.length <= 1
                    ? w / 2
                    : padX + (idx / (revenueSeries.length - 1)) * usableW;
            const y = h - padY - (val / maxSeriesVal) * usableH;
            return { x, y, ...pt, val };
        });

        const polyline = coords.map((c) => `${c.x},${c.y}`).join(' ');
        const area =
            coords.length > 0
                ? `${coords[0].x},${h - padY} ${polyline} ${coords[coords.length - 1].x},${h - padY}`
                : '';

        return { coords, polyline, area, w, h, padY };
    }, [revenueSeries, chartMetric, maxSeriesVal]);

    const hotelCount = serviceBreakdown.find((s) => s.type === 'HOTEL')?.count ?? 0;
    const transportCount = Math.max(0, stats.totalBookings - hotelCount);
    const totalForDonut = Math.max(1, hotelCount + transportCount);
    const hotelPct = Math.round((hotelCount / totalForDonut) * 100);
    const donutCircumference = 2 * Math.PI * 52;
    const hotelDash = (hotelPct / 100) * donutCircumference;

    const handleStartEditProperty = (prop: PropertyItem) => {
        const baseRate = prop.rooms?.[0]?.inventories?.[0]?.base_price ?? 850000;
        editPropForm.setData({
            name: prop.name,
            property_type: prop.property_type,
            city: prop.city,
            address: prop.address,
            star_rating: prop.star_rating,
            base_price: baseRate,
        });
        setEditingProperty(prop);
    };

    const handleStartEditSchedule = (sched: ScheduleItem) => {
        editSchedForm.setData({
            operator_name: sched.operator_name,
            transport_code: sched.transport_code,
            class: sched.class,
            price: sched.price,
        });
        setEditingSchedule(sched);
    };

    const handleStartEditBooking = (booking: BookingItem) => {
        editBookingForm.setData({
            booking_status: booking.booking_status,
            payment_status: booking.payment_status,
            total_sell_amount: booking.total_sell_amount,
            itinerary_id: booking.itinerary_id ?? '',
            special_request: booking.special_request ?? '',
        });
        setEditingBooking(booking);
    };

    const handleExportCsv = () => {
        const headers = ['Kode Booking', 'Pengguna', 'Email', 'Layanan', 'Status Booking', 'Status Bayar', 'Total IDR', 'Tanggal'];
        const rows = filteredBookings.map((b) => [
            b.partner_booking_id,
            `"${(b.user?.name ?? 'Tamu').replace(/"/g, '""')}"`,
            b.user?.email ?? '-',
            b.booking_type,
            b.booking_status,
            b.payment_status,
            String(b.total_sell_amount),
            new Date(b.created_at).toLocaleDateString('id-ID'),
        ]);
        const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `lokabook-admin-laporan-${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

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

    const sectionTitles: Record<AdminSection, string> = {
        overview: 'Dashboard Admin',
        properties: 'Kelola Akomodasi',
        transports: 'Kelola Transportasi',
        users: 'Kelola Akun Pengguna',
        transactions: 'Transaksi & Pembayaran',
    };

    const navGroups = [
        {
            title: 'MENU UTAMA',
            items: [
                { id: 'overview' as const, label: 'Dashboard', Icon: LayoutDashboard },
                { id: 'properties' as const, label: 'Akomodasi', Icon: Hotel },
                { id: 'transports' as const, label: 'Transportasi', Icon: Activity },
            ],
        },
        {
            title: 'AKUN & KEUANGAN',
            items: [
                { id: 'users' as const, label: 'Kelola Akun', Icon: Users },
                { id: 'transactions' as const, label: 'Transaksi', Icon: Receipt },
            ],
        },
    ];

    const SidebarContent = (
        <div className="flex flex-col justify-between h-full">
            <div className="space-y-6">
                {/* Brand Lockup */}
                <div className="flex items-center justify-between gap-2 px-1">
                    <Link href="/" className="flex items-center gap-2.5">
                        <span className="w-9 h-9 rounded-xl bg-white flex items-center justify-center shadow-sm shrink-0">
                            <ApplicationLogo className="w-6 h-6" />
                        </span>
                        <div>
                            <span className="text-lg font-black tracking-tight text-white block leading-none">
                                LokaBook
                            </span>
                            <span className="text-[10px] font-semibold text-sky-200">
                                Admin Console
                            </span>
                        </div>
                    </Link>
                </div>

                {/* Network Pill */}
                <div className="bg-white/10 border border-white/15 rounded-xl px-3.5 py-2.5 flex items-center gap-2.5">
                    <span className="w-7 h-7 rounded-lg bg-[#0070BA] text-white flex items-center justify-center text-xs font-black shrink-0">
                        LB
                    </span>
                    <div className="min-w-0">
                        <p className="text-xs font-bold text-white truncate">Loka Operations</p>
                        <p className="text-[10px] text-sky-200 truncate">Pusat Kendali Terpadu</p>
                    </div>
                </div>

                {/* Nav Groups */}
                <nav aria-label="Navigasi Admin LokaBook" className="space-y-5">
                    {navGroups.map((group) => (
                        <div key={group.title} className="space-y-1.5">
                            <p className="px-3 text-[10px] font-bold tracking-wider text-sky-200/70 uppercase">
                                {group.title}
                            </p>
                            {group.items.map((item) => {
                                const IconComp = item.Icon;
                                const active = activeSection === item.id;
                                return (
                                    <button
                                        key={item.id}
                                        type="button"
                                        onClick={() => {
                                            setActiveSection(item.id);
                                            setMobileMenuOpen(false);
                                        }}
                                        className={`w-full min-h-[44px] px-3.5 rounded-xl text-xs font-bold flex items-center gap-3 transition-colors cursor-pointer ${
                                            active
                                                ? 'bg-white text-[#0A193C] shadow-sm'
                                                : 'text-sky-100 hover:bg-white/10 hover:text-white'
                                        }`}
                                    >
                                        <IconComp
                                            className={`w-4 h-4 shrink-0 ${
                                                active ? 'text-[#0070BA]' : 'text-sky-200'
                                            }`}
                                        />
                                        <span className="flex-1 text-left">{item.label}</span>
                                        {item.id === 'transactions' && (stats.totalWaitingValidation ?? waitingVerificationBookings.length) > 0 && (
                                            <span className="px-2 py-0.5 rounded-full bg-[#C83E06] text-white text-[10px] font-black">
                                                {stats.totalWaitingValidation ?? waitingVerificationBookings.length}
                                            </span>
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    ))}
                </nav>
            </div>

            {/* Bottom Live Action Card & Quick Links */}
            <div className="space-y-4 pt-6">
                <div className="rounded-2xl bg-gradient-to-br from-[#0070BA] to-[#004A80] border border-white/15 p-4 space-y-3 shadow-sm">
                    <div className="space-y-1">
                        <p className="text-[11px] font-bold text-sky-100 uppercase tracking-wide">
                            Pantauan Cepat
                        </p>
                        <p className="text-xs text-white leading-snug">
                            <strong>{stats.totalWaitingValidation ?? waitingVerificationBookings.length}</strong> bukti tunggu validasi & <strong>{stats.totalUnpaid ?? unpaidBookings.length}</strong> belum dibayar.
                        </p>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                        <button
                            type="button"
                            onClick={() => setActiveSection('users')}
                            className="h-9 rounded-lg bg-white/15 hover:bg-white/25 text-white text-[11px] font-bold transition-colors cursor-pointer"
                        >
                            Cek Akun
                        </button>
                        <button
                            type="button"
                            onClick={() => setActiveSection('transactions')}
                            className="h-9 rounded-lg bg-white text-[#0A193C] hover:bg-sky-50 text-[11px] font-bold transition-colors cursor-pointer"
                        >
                            Transaksi
                        </button>
                    </div>
                </div>

                <div className="space-y-1 border-t border-white/15 pt-3">
                    <Link
                        href="/"
                        className="w-full min-h-[44px] px-3 rounded-xl text-xs font-semibold text-sky-100 hover:bg-white/10 hover:text-white flex items-center gap-3"
                    >
                        <Home className="w-4 h-4 shrink-0 text-sky-200" />
                        <span>Beranda LokaBook</span>
                    </Link>
                    <Link
                        href="/partners"
                        className="w-full min-h-[44px] px-3 rounded-xl text-xs font-semibold text-sky-100 hover:bg-white/10 hover:text-white flex items-center gap-3"
                    >
                        <ShieldCheck className="w-4 h-4 shrink-0 text-sky-200" />
                        <span>Portal Partners</span>
                    </Link>
                    <Link
                        href="/logout"
                        method="post"
                        as="button"
                        className="w-full min-h-[44px] px-3 rounded-xl text-xs font-semibold text-rose-200 hover:bg-rose-500/20 hover:text-white flex items-center gap-3 cursor-pointer"
                    >
                        <LogOut className="w-4 h-4 shrink-0" />
                        <span>Keluar</span>
                    </Link>
                </div>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-[#EDF2F8] text-slate-900 flex antialiased">
            <Head title={`${sectionTitles[activeSection]} - LokaBook`} />

            {/* Desktop Left Navy Sidebar */}
            <aside className="hidden lg:flex w-[260px] shrink-0 flex-col bg-gradient-to-b from-[#0A193C] via-[#0E2356] to-[#123276] text-white p-5 sticky top-0 h-screen overflow-y-auto">
                {SidebarContent}
            </aside>

            {/* Right Main Workspace */}
            <div className="flex-1 min-w-0 flex flex-col">
                {/* Top White Header */}
                <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-4 sm:px-8 py-3.5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                            {/* Mobile Menu Trigger */}
                            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
                                <SheetTrigger asChild>
                                    <Button
                                        variant="outline"
                                        size="icon"
                                        className="lg:hidden h-11 w-11 rounded-xl border-slate-300"
                                        aria-label="Buka menu navigasi admin"
                                    >
                                        <Menu className="w-5 h-5 text-slate-800" />
                                    </Button>
                                </SheetTrigger>
                                <SheetContent
                                    side="left"
                                    className="w-[270px] p-5 bg-gradient-to-b from-[#0A193C] via-[#0E2356] to-[#123276] text-white border-r-0"
                                >
                                    <SheetHeader className="sr-only">
                                        <SheetTitle>Navigasi Admin LokaBook</SheetTitle>
                                    </SheetHeader>
                                    {SidebarContent}
                                </SheetContent>
                            </Sheet>

                            <div>
                                <h1 className="text-lg sm:text-xl font-black text-slate-900 leading-tight">
                                    {sectionTitles[activeSection]}
                                </h1>
                                <p className="text-xs text-slate-500">{todayLabel}</p>
                            </div>
                        </div>

                        {/* Live Search + Export + Profile */}
                        <div className="flex flex-wrap items-center gap-2.5">
                            <div className="relative flex-1 sm:w-64">
                                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5 pointer-events-none" />
                                <Input
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Cari hotel, rute, kode, email..."
                                    className="pl-9 h-11 rounded-full bg-slate-50 border-slate-200 text-xs"
                                />
                            </div>

                            <Button
                                type="button"
                                onClick={handleExportCsv}
                                className="h-11 px-4 rounded-xl bg-[#0070BA] hover:bg-[#005B99] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                            >
                                <Download className="w-4 h-4" />
                                <span className="hidden sm:inline">Ekspor CSV</span>
                            </Button>

                            <div className="hidden md:flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-full border border-slate-200 bg-slate-50">
                                <span className="w-8 h-8 rounded-full bg-[#0070BA] text-white font-black text-xs flex items-center justify-center">
                                    {(currentAdmin?.name ?? 'A').charAt(0).toUpperCase()}
                                </span>
                                <div className="text-left leading-tight">
                                    <p className="text-xs font-bold text-slate-900 max-w-[120px] truncate">
                                        {currentAdmin?.name ?? 'Admin'}
                                    </p>
                                    <p className="text-[10px] font-bold text-[#0070BA]">
                                        Administrator
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </header>

                {/* Main Content Container */}
                <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl w-full mx-auto">
                    {flash?.success && (
                        <div
                            role="status"
                            className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2"
                        >
                            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                            <span>{flash.success}</span>
                        </div>
                    )}
                    {flash?.error && (
                        <div
                            role="alert"
                            className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold flex items-center gap-2"
                        >
                            <XCircle className="w-4 h-4 text-rose-700 shrink-0" />
                            <span>{flash.error}</span>
                        </div>
                    )}

                    {/* TAB 1: DASHBOARD OVERVIEW */}
                    {activeSection === 'overview' && (
                        <div className="space-y-6">
                            {/* Hero Overview Banner inspired by reference */}
                            <div className="rounded-2xl bg-gradient-to-r from-[#0A2558] via-[#005494] to-[#0070BA] p-6 sm:p-7 text-white shadow-sm relative overflow-hidden">
                                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                                    <div className="lg:col-span-8 space-y-3">
                                        <p className="text-[11px] font-bold tracking-wider uppercase text-sky-200">
                                            RINGKASAN KINERJA LOKABOOK
                                        </p>
                                        <h2 className="text-xl sm:text-2xl font-black leading-snug text-white">
                                            Kendali Penuh Akomodasi, Armada Transportasi, dan Akun Terdaftar
                                        </h2>
                                        <div className="flex flex-wrap items-center gap-2.5 pt-1">
                                            <Button
                                                type="button"
                                                onClick={() => setActiveSection('properties')}
                                                className="h-11 px-5 rounded-xl bg-white text-[#0A2558] hover:bg-sky-50 text-xs font-extrabold cursor-pointer"
                                            >
                                                Kelola Akomodasi
                                            </Button>
                                            <Button
                                                type="button"
                                                onClick={() => setActiveSection('users')}
                                                className="h-11 px-5 rounded-xl bg-[#C83E06] hover:bg-[#A63203] text-white text-xs font-extrabold cursor-pointer"
                                            >
                                                Kelola Akun ({stats.totalUsers})
                                            </Button>
                                        </div>
                                    </div>

                                    {/* Clean Geometric Bar Visual */}
                                    <div className="hidden lg:flex lg:col-span-4 justify-end" aria-hidden="true">
                                        <svg viewBox="0 0 220 120" className="w-52 h-28">
                                            <rect x="20" y="65" width="26" height="45" rx="6" fill="#38BDF8" fillOpacity="0.45" />
                                            <rect x="58" y="45" width="26" height="65" rx="6" fill="#FFFFFF" fillOpacity="0.8" />
                                            <rect x="96" y="25" width="26" height="85" rx="6" fill="#FF5E1F" fillOpacity="0.9" />
                                            <rect x="134" y="38" width="26" height="72" rx="6" fill="#FFFFFF" fillOpacity="0.95" />
                                            <rect x="172" y="14" width="26" height="96" rx="6" fill="#38BDF8" />
                                        </svg>
                                    </div>
                                </div>
                            </div>

                            {/* 4 KPI Stat Cards */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                                <Card className="bg-white border-slate-200/80 rounded-2xl shadow-2xs">
                                    <CardContent className="p-5 space-y-3">
                                        <div className="flex items-center justify-between">
                                            <span className="w-9 h-9 rounded-xl bg-[#E8F6FF] text-[#0070BA] flex items-center justify-center">
                                                <CreditCard className="w-4 h-4" />
                                            </span>
                                            <Badge className="bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-bold">
                                                Lunas
                                            </Badge>
                                        </div>
                                        <div>
                                            <p className="text-xs font-semibold text-slate-600">Total Pendapatan</p>
                                            <p className="text-xl font-black text-slate-900 mt-0.5">
                                                {formatCurrency(stats.totalRevenue)}
                                            </p>
                                        </div>
                                    </CardContent>
                                </Card>

                                <Card className="bg-white border-slate-200/80 rounded-2xl shadow-2xs">
                                    <CardContent className="p-5 space-y-3">
                                        <div className="flex items-center justify-between">
                                            <span className="w-9 h-9 rounded-xl bg-amber-50 text-[#C83E06] flex items-center justify-center">
                                                <Receipt className="w-4 h-4" />
                                            </span>
                                            <Badge className="bg-[#E8F6FF] text-[#0070BA] border border-sky-200 text-[10px] font-bold">
                                                {stats.totalIssued} Terbit
                                            </Badge>
                                        </div>
                                        <div>
                                            <p className="text-xs font-semibold text-slate-600">Total Transaksi</p>
                                            <p className="text-xl font-black text-slate-900 mt-0.5">
                                                {stats.totalBookings} Pesanan
                                            </p>
                                        </div>
                                    </CardContent>
                                </Card>

                                <Card className="bg-white border-slate-200/80 rounded-2xl shadow-2xs">
                                    <CardContent className="p-5 space-y-3">
                                        <div className="flex items-center justify-between">
                                            <span className="w-9 h-9 rounded-xl bg-[#E8F6FF] text-[#0070BA] flex items-center justify-center">
                                                <Hotel className="w-4 h-4" />
                                            </span>
                                            <Badge className="bg-slate-100 text-slate-700 border border-slate-200 text-[10px] font-bold">
                                                {stats.activeProperties}/{stats.totalProperties} Aktif
                                            </Badge>
                                        </div>
                                        <div>
                                            <p className="text-xs font-semibold text-slate-600">Akomodasi & Jadwal</p>
                                            <p className="text-xl font-black text-slate-900 mt-0.5">
                                                {stats.totalProperties} Hotel, {stats.totalSchedules} Rute
                                            </p>
                                        </div>
                                    </CardContent>
                                </Card>

                                <Card className="bg-white border-slate-200/80 rounded-2xl shadow-2xs">
                                    <CardContent className="p-5 space-y-3">
                                        <div className="flex items-center justify-between">
                                            <span className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                                                <Users className="w-4 h-4" />
                                            </span>
                                            <Badge
                                                className={`text-[10px] font-bold ${
                                                    stats.suspendedUsers > 0
                                                        ? 'bg-rose-50 text-rose-800 border border-rose-200'
                                                        : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                                                }`}
                                            >
                                                {stats.suspendedUsers} Ditangguhkan
                                            </Badge>
                                        </div>
                                        <div>
                                            <p className="text-xs font-semibold text-slate-600">Akun Terdaftar</p>
                                            <p className="text-xl font-black text-slate-900 mt-0.5">
                                                {stats.totalUsers} Pengguna
                                            </p>
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>

                            {/* Middle Analytics Row: Revenue Line Chart (8 cols) + Donut Distribution (4 cols) */}
                            <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
                                <Card className="xl:col-span-8 bg-white border-slate-200/80 rounded-2xl shadow-2xs">
                                    <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
                                        <div>
                                            <CardTitle className="text-base font-black text-slate-900">
                                                Tren Transaksi 7 Hari Terakhir
                                            </CardTitle>
                                            <p className="text-xs text-slate-600 mt-0.5">
                                                Data aktual pendapatan lunas dan jumlah pesanan harian LokaBook
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
                                            {[
                                                { id: 'revenue' as const, label: 'Pendapatan' },
                                                { id: 'count' as const, label: 'Pesanan' },
                                            ].map((opt) => (
                                                <button
                                                    key={opt.id}
                                                    type="button"
                                                    onClick={() => setChartMetric(opt.id)}
                                                    className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                                                        chartMetric === opt.id
                                                            ? 'bg-[#0070BA] text-white'
                                                            : 'text-slate-700 hover:bg-white'
                                                    }`}
                                                >
                                                    {opt.label}
                                                </button>
                                            ))}
                                        </div>
                                    </CardHeader>
                                    <CardContent className="pt-2">
                                        <div className="w-full overflow-x-auto">
                                            <svg
                                                viewBox={`0 0 ${svgChartPoints.w} ${svgChartPoints.h}`}
                                                className="w-full min-w-[460px] h-52"
                                                role="img"
                                                aria-label="Grafik tren transaksi 7 hari terakhir"
                                            >
                                                <defs>
                                                    <linearGradient id="lokaAreaGrad" x1="0" y1="0" x2="0" y2="1">
                                                        <stop offset="0%" stopColor="#0070BA" stopOpacity="0.25" />
                                                        <stop offset="100%" stopColor="#0070BA" stopOpacity="0.02" />
                                                    </linearGradient>
                                                </defs>
                                                {[0.25, 0.5, 0.75, 1].map((step) => {
                                                    const yLine =
                                                        svgChartPoints.h -
                                                        svgChartPoints.padY -
                                                        step * (svgChartPoints.h - svgChartPoints.padY * 2);
                                                    return (
                                                        <line
                                                            key={step}
                                                            x1={28}
                                                            y1={yLine}
                                                            x2={svgChartPoints.w - 28}
                                                            y2={yLine}
                                                            stroke="#E2E8F0"
                                                            strokeDasharray="4 4"
                                                        />
                                                    );
                                                })}
                                                {svgChartPoints.area && (
                                                    <polygon points={svgChartPoints.area} fill="url(#lokaAreaGrad)" />
                                                )}
                                                {svgChartPoints.polyline && (
                                                    <polyline
                                                        fill="none"
                                                        stroke="#0070BA"
                                                        strokeWidth="3"
                                                        strokeLinejoin="round"
                                                        strokeLinecap="round"
                                                        points={svgChartPoints.polyline}
                                                    />
                                                )}
                                                {svgChartPoints.coords.map((pt, idx) => (
                                                    <g key={idx}>
                                                        <circle cx={pt.x} cy={pt.y} r="5" fill="#FFFFFF" stroke="#0070BA" strokeWidth="2.5" />
                                                        <text
                                                            x={pt.x}
                                                            y={svgChartPoints.h - 4}
                                                            textAnchor="middle"
                                                            className="fill-slate-500 text-[10px] font-semibold"
                                                        >
                                                            {pt.label}
                                                        </text>
                                                    </g>
                                                ))}
                                            </svg>
                                        </div>
                                    </CardContent>
                                </Card>

                                <Card className="xl:col-span-4 bg-white border-slate-200/80 rounded-2xl shadow-2xs">
                                    <CardHeader className="pb-2">
                                        <CardTitle className="text-base font-black text-slate-900">
                                            Statistik Pesanan Produk
                                        </CardTitle>
                                        <p className="text-xs text-slate-600">
                                            Perbandingan Hotel vs Transportasi
                                        </p>
                                    </CardHeader>
                                    <CardContent className="flex flex-col items-center justify-center space-y-5 pt-2">
                                        <div className="relative w-40 h-40 flex items-center justify-center">
                                            <svg viewBox="0 0 140 140" className="w-full h-full -rotate-90">
                                                <circle
                                                    cx="70"
                                                    cy="70"
                                                    r="52"
                                                    fill="none"
                                                    stroke="#C83E06"
                                                    strokeWidth="16"
                                                    strokeDasharray={donutCircumference}
                                                    strokeLinecap="round"
                                                />
                                                <circle
                                                    cx="70"
                                                    cy="70"
                                                    r="52"
                                                    fill="none"
                                                    stroke="#0070BA"
                                                    strokeWidth="16"
                                                    strokeDasharray={`${hotelDash} ${donutCircumference}`}
                                                    strokeLinecap="round"
                                                />
                                            </svg>
                                            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                                                <span className="text-[11px] font-bold text-slate-500">Total</span>
                                                <span className="text-2xl font-black text-slate-900">
                                                    {stats.totalBookings}
                                                </span>
                                            </div>
                                        </div>

                                        <div className="w-full space-y-2 text-xs">
                                            <div className="flex items-center justify-between">
                                                <span className="flex items-center gap-2 font-semibold text-slate-700">
                                                    <span className="w-3 h-3 rounded-full bg-[#0070BA]" />
                                                    Hotel & Penginapan
                                                </span>
                                                <span className="font-black text-slate-900">{hotelCount}</span>
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <span className="flex items-center gap-2 font-semibold text-slate-700">
                                                    <span className="w-3 h-3 rounded-full bg-[#C83E06]" />
                                                    Transportasi Multi-Moda
                                                </span>
                                                <span className="font-black text-slate-900">{transportCount}</span>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>

                            {/* Bottom Row: Top Services Bars (5 cols) + Recent Accounts Table (7 cols) */}
                            <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
                                <Card className="xl:col-span-5 bg-white border-slate-200/80 rounded-2xl shadow-2xs">
                                    <CardHeader className="pb-3">
                                        <CardTitle className="text-base font-black text-slate-900">
                                            Performa Layanan Teratas
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-3.5">
                                        {serviceBreakdown.map((item, idx) => {
                                            const maxCount = Math.max(1, ...serviceBreakdown.map((x) => x.count));
                                            const pct = Math.max(6, Math.round((item.count / maxCount) * 100));
                                            const barColors = [
                                                'bg-[#0070BA]',
                                                'bg-[#C83E06]',
                                                'bg-emerald-700',
                                                'bg-sky-600',
                                                'bg-amber-600',
                                                'bg-indigo-600',
                                                'bg-slate-700',
                                            ];
                                            return (
                                                <div key={item.type} className="space-y-1">
                                                    <div className="flex items-center justify-between text-xs">
                                                        <span className="font-bold text-slate-700">{item.label}</span>
                                                        <span className="font-black text-slate-900">
                                                            {item.count} pesanan ({formatCurrency(item.revenue)})
                                                        </span>
                                                    </div>
                                                    <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                                                        <div
                                                            className={`h-full rounded-full ${barColors[idx % barColors.length]}`}
                                                            style={{ width: `${item.count === 0 ? 4 : pct}%` }}
                                                        />
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </CardContent>
                                </Card>

                                <Card className="xl:col-span-7 bg-white border-slate-200/80 rounded-2xl shadow-2xs overflow-hidden">
                                    <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3 border-b border-slate-100">
                                        <CardTitle className="text-base font-black text-slate-900">
                                            Akun Pengguna Terdaftar
                                        </CardTitle>
                                        <button
                                            type="button"
                                            onClick={() => setActiveSection('users')}
                                            className="px-3.5 min-h-[40px] rounded-xl bg-[#E8F6FF] hover:bg-[#0070BA] text-[#0070BA] hover:text-white text-xs font-bold transition-colors cursor-pointer"
                                        >
                                            Kelola Semua Akun
                                        </button>
                                    </CardHeader>
                                    <CardContent className="p-0 overflow-x-auto">
                                        <table className="w-full text-left text-xs">
                                            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase text-[10px]">
                                                <tr>
                                                    <th className="px-4 py-3 font-bold">Nama & Email</th>
                                                    <th className="px-4 py-3 font-bold">Peran</th>
                                                    <th className="px-4 py-3 font-bold">Transaksi</th>
                                                    <th className="px-4 py-3 font-bold">Status</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-slate-100">
                                                {users.slice(0, 6).map((u) => (
                                                    <tr key={u.id} className="hover:bg-slate-50/70">
                                                        <td className="px-4 py-3">
                                                            <div className="flex items-center gap-2.5">
                                                                <span className="w-8 h-8 rounded-full bg-[#E8F6FF] text-[#0070BA] font-bold flex items-center justify-center shrink-0">
                                                                    {u.name.charAt(0).toUpperCase()}
                                                                </span>
                                                                <div className="min-w-0">
                                                                    <p className="font-bold text-slate-900 truncate max-w-[160px]">{u.name}</p>
                                                                    <p className="text-[11px] text-slate-500 truncate max-w-[160px]">{u.email}</p>
                                                                </div>
                                                            </div>
                                                        </td>
                                                        <td className="px-4 py-3">
                                                            <Badge variant="outline" className="text-[10px] font-bold">
                                                                {u.role}
                                                            </Badge>
                                                        </td>
                                                        <td className="px-4 py-3 font-semibold text-slate-700">
                                                            {u.bookings_count} pesanan
                                                        </td>
                                                        <td className="px-4 py-3">
                                                            {u.is_suspended ? (
                                                                <Badge className="bg-rose-700 text-white text-[10px] font-bold">
                                                                    Ditangguhkan
                                                                </Badge>
                                                            ) : (
                                                                <Badge className="bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-bold">
                                                                    Aktif
                                                                </Badge>
                                                            )}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </CardContent>
                                </Card>
                            </div>
                        </div>
                    )}

                    {/* TAB 2: KELOLA AKOMODASI */}
                    {activeSection === 'properties' && (
                        <div className="space-y-4">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                <div>
                                    <h2 className="text-lg font-black text-slate-900">
                                        Manajemen Properti & Hotel ({filteredProperties.length})
                                    </h2>
                                    <p className="text-xs text-slate-600">
                                        Tambah, ubah tarif, aktifkan atau nonaktifkan, dan hapus properti di jaringan LokaBook.
                                    </p>
                                </div>

                                <Dialog open={openAddProp} onOpenChange={setOpenAddProp}>
                                    <DialogTrigger asChild>
                                        <Button className="bg-[#0070BA] hover:bg-[#005B99] text-white font-bold text-xs h-11 px-5 rounded-xl inline-flex items-center gap-1.5 cursor-pointer">
                                            <Plus className="w-4 h-4" /> Tambah Properti Baru
                                        </Button>
                                    </DialogTrigger>
                                    <DialogContent className="bg-white rounded-2xl max-w-lg max-h-[90vh] overflow-y-auto">
                                        <DialogHeader>
                                            <DialogTitle className="font-black text-slate-900">
                                                Tambah Properti Akomodasi Baru
                                            </DialogTitle>
                                            <DialogDescription className="text-xs text-slate-600">
                                                Kamar & inventori 60 hari ke depan akan otomatis dibuat.
                                            </DialogDescription>
                                        </DialogHeader>
                                        <form
                                            onSubmit={(e) => {
                                                e.preventDefault();
                                                propForm.post('/admin/properties', {
                                                    onSuccess: () => {
                                                        setOpenAddProp(false);
                                                        propForm.reset();
                                                    },
                                                });
                                            }}
                                            className="space-y-4 pt-2"
                                        >
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                                <div>
                                                    <Label htmlFor="prop_name" className="text-xs font-bold">Nama Properti</Label>
                                                    <Input
                                                        id="prop_name"
                                                        required
                                                        value={propForm.data.name}
                                                        onChange={(e) => propForm.setData('name', e.target.value)}
                                                        placeholder="Grand Loka Hotel"
                                                        className="mt-1 h-11"
                                                    />
                                                </div>
                                                <div>
                                                    <Label htmlFor="prop_type" className="text-xs font-bold">Tipe Properti</Label>
                                                    <Select
                                                        value={propForm.data.property_type}
                                                        onValueChange={(val) => propForm.setData('property_type', val)}
                                                    >
                                                        <SelectTrigger id="prop_type" className="mt-1 h-11">
                                                            <SelectValue />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value="HOTEL">Hotel</SelectItem>
                                                            <SelectItem value="RESORT">Resort</SelectItem>
                                                            <SelectItem value="VILLA">Villa</SelectItem>
                                                            <SelectItem value="APARTMENT">Apartemen</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                                <div>
                                                    <Label htmlFor="prop_city" className="text-xs font-bold">Kota</Label>
                                                    <Input
                                                        id="prop_city"
                                                        required
                                                        value={propForm.data.city}
                                                        onChange={(e) => propForm.setData('city', e.target.value)}
                                                        className="mt-1 h-11"
                                                    />
                                                </div>
                                                <div>
                                                    <Label htmlFor="prop_star" className="text-xs font-bold">Rating Bintang</Label>
                                                    <Select
                                                        value={String(propForm.data.star_rating)}
                                                        onValueChange={(val) => propForm.setData('star_rating', Number(val))}
                                                    >
                                                        <SelectTrigger id="prop_star" className="mt-1 h-11">
                                                            <SelectValue />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value="3">3 Bintang</SelectItem>
                                                            <SelectItem value="4">4 Bintang</SelectItem>
                                                            <SelectItem value="5">5 Bintang</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                            </div>

                                            <div>
                                                <Label htmlFor="prop_addr" className="text-xs font-bold">Alamat Lengkap</Label>
                                                <Input
                                                    id="prop_addr"
                                                    required
                                                    value={propForm.data.address}
                                                    onChange={(e) => propForm.setData('address', e.target.value)}
                                                    placeholder="Jl. Sudirman No. 12..."
                                                    className="mt-1 h-11"
                                                />
                                            </div>

                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                                <div>
                                                    <Label htmlFor="prop_room" className="text-xs font-bold">Nama Kamar Utama</Label>
                                                    <Input
                                                        id="prop_room"
                                                        required
                                                        value={propForm.data.default_room_name}
                                                        onChange={(e) => propForm.setData('default_room_name', e.target.value)}
                                                        className="mt-1 h-11"
                                                    />
                                                </div>
                                                <div>
                                                    <Label htmlFor="prop_price" className="text-xs font-bold">Harga/Malam (IDR)</Label>
                                                    <Input
                                                        id="prop_price"
                                                        type="number"
                                                        required
                                                        value={propForm.data.base_price}
                                                        onChange={(e) => propForm.setData('base_price', Number(e.target.value))}
                                                        className="mt-1 h-11"
                                                    />
                                                </div>
                                            </div>

                                            <div>
                                                <Label htmlFor="prop_desc" className="text-xs font-bold">Deskripsi Singkat</Label>
                                                <Textarea
                                                    id="prop_desc"
                                                    value={propForm.data.description}
                                                    onChange={(e) => propForm.setData('description', e.target.value)}
                                                    className="mt-1"
                                                />
                                            </div>

                                            <DialogFooter>
                                                <Button
                                                    type="submit"
                                                    disabled={propForm.processing}
                                                    className="w-full h-11 bg-[#C83E06] hover:bg-[#A63203] text-white font-bold cursor-pointer"
                                                >
                                                    {propForm.processing ? 'Menyimpan...' : 'Simpan Properti'}
                                                </Button>
                                            </DialogFooter>
                                        </form>
                                    </DialogContent>
                                </Dialog>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                                {filteredProperties.map((prop) => {
                                    const img = prop.images?.[0] || '/images/banners/hotel.jpg';
                                    const baseRate = prop.rooms?.[0]?.inventories?.[0]?.base_price ?? 0;
                                    return (
                                        <Card key={prop.id} className="bg-white border-slate-200 rounded-2xl overflow-hidden flex flex-col justify-between">
                                            <div>
                                                <div className="relative h-40 bg-slate-100">
                                                    <img src={img} alt={prop.name} loading="lazy" className="w-full h-full object-cover" />
                                                    <div className="absolute top-3 left-3 flex gap-1.5">
                                                        <Badge className="bg-[#0070BA] text-white text-[10px] font-bold">
                                                            {prop.property_type}
                                                        </Badge>
                                                        {prop.is_active ? (
                                                            <Badge className="bg-emerald-700 text-white text-[10px] font-bold">Aktif</Badge>
                                                        ) : (
                                                            <Badge className="bg-rose-700 text-white text-[10px] font-bold">Nonaktif</Badge>
                                                        )}
                                                    </div>
                                                    <span className="absolute bottom-2.5 left-3 bg-white/95 px-2 py-0.5 rounded text-[11px] font-bold text-slate-900 inline-flex items-center gap-1">
                                                        <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                                                        {prop.star_rating} Bintang
                                                    </span>
                                                </div>

                                                <CardContent className="p-4 space-y-1.5">
                                                    <h3 className="font-black text-slate-900 text-base line-clamp-1">
                                                        {prop.name}
                                                    </h3>
                                                    <p className="text-xs text-slate-600 flex items-center gap-1 line-clamp-1">
                                                        <MapPin className="w-3.5 h-3.5 text-[#0070BA] shrink-0" />
                                                        {prop.city} - {prop.address}
                                                    </p>
                                                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                                                        <span className="font-extrabold text-[#C83E06]">
                                                            {baseRate > 0 ? formatCurrency(baseRate) : 'Terjadwal'}
                                                        </span>
                                                        <Link
                                                            href={`/hotels/${prop.id}`}
                                                            className="text-[#0070BA] font-bold hover:underline inline-flex items-center gap-0.5"
                                                        >
                                                            Lihat Halaman <ArrowUpRight className="w-3.5 h-3.5" />
                                                        </Link>
                                                    </div>
                                                </CardContent>
                                            </div>

                                            <div className="px-4 pb-4 pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                                                <div className="flex items-center gap-1.5">
                                                    <Button
                                                        type="button"
                                                        variant="outline"
                                                        onClick={() => handleStartEditProperty(prop)}
                                                        className="h-10 px-3 text-xs font-bold border-slate-300 cursor-pointer"
                                                    >
                                                        <Edit3 className="w-3.5 h-3.5 mr-1" /> Edit
                                                    </Button>
                                                    <Button
                                                        type="button"
                                                        variant="outline"
                                                        onClick={() => router.patch(`/admin/properties/${prop.id}/toggle`)}
                                                        className="h-10 px-3 text-xs font-bold border-slate-300 cursor-pointer"
                                                    >
                                                        <Power className="w-3.5 h-3.5 mr-1" />
                                                        {prop.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                                                    </Button>
                                                </div>

                                                <AlertDialog>
                                                    <AlertDialogTrigger asChild>
                                                        <Button
                                                            type="button"
                                                            variant="ghost"
                                                            aria-label={`Hapus properti ${prop.name}`}
                                                            className="h-10 w-10 p-0 text-rose-700 hover:bg-rose-50 cursor-pointer"
                                                        >
                                                            <Trash2 className="w-4 h-4" />
                                                        </Button>
                                                    </AlertDialogTrigger>
                                                    <AlertDialogContent className="bg-white rounded-2xl">
                                                        <AlertDialogHeader>
                                                            <AlertDialogTitle className="font-black text-slate-900">
                                                                Hapus Properti {prop.name}?
                                                            </AlertDialogTitle>
                                                            <AlertDialogDescription className="text-xs text-slate-600">
                                                                Seluruh kamar dan jadwal inventori milik properti ini akan dihapus permanen.
                                                            </AlertDialogDescription>
                                                        </AlertDialogHeader>
                                                        <AlertDialogFooter>
                                                            <AlertDialogCancel className="h-11 rounded-xl text-xs font-bold">
                                                                Batal
                                                            </AlertDialogCancel>
                                                            <AlertDialogAction
                                                                onClick={() => router.delete(`/admin/properties/${prop.id}`)}
                                                                className="h-11 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs font-bold"
                                                            >
                                                                Ya, Hapus Properti
                                                            </AlertDialogAction>
                                                        </AlertDialogFooter>
                                                    </AlertDialogContent>
                                                </AlertDialog>
                                            </div>
                                        </Card>
                                    );
                                })}
                            </div>

                            {/* Edit Property Dialog */}
                            <Dialog open={!!editingProperty} onOpenChange={(open) => !open && setEditingProperty(null)}>
                                <DialogContent className="bg-white rounded-2xl max-w-lg">
                                    <DialogHeader>
                                        <DialogTitle className="font-black text-slate-900">
                                            Edit Properti: {editingProperty?.name}
                                        </DialogTitle>
                                    </DialogHeader>
                                    <form
                                        onSubmit={(e) => {
                                            e.preventDefault();
                                            if (!editingProperty) return;
                                            editPropForm.patch(`/admin/properties/${editingProperty.id}`, {
                                                onSuccess: () => setEditingProperty(null),
                                            });
                                        }}
                                        className="space-y-3.5 pt-1"
                                    >
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                            <div>
                                                <Label htmlFor="edit_prop_name" className="text-xs font-bold">Nama Properti</Label>
                                                <Input
                                                    id="edit_prop_name"
                                                    required
                                                    value={editPropForm.data.name}
                                                    onChange={(e) => editPropForm.setData('name', e.target.value)}
                                                    className="mt-1 h-11"
                                                />
                                            </div>
                                            <div>
                                                <Label htmlFor="edit_prop_type" className="text-xs font-bold">Tipe</Label>
                                                <Select
                                                    value={editPropForm.data.property_type}
                                                    onValueChange={(val) => editPropForm.setData('property_type', val)}
                                                >
                                                    <SelectTrigger id="edit_prop_type" className="mt-1 h-11">
                                                        <SelectValue />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="HOTEL">Hotel</SelectItem>
                                                        <SelectItem value="RESORT">Resort</SelectItem>
                                                        <SelectItem value="VILLA">Villa</SelectItem>
                                                        <SelectItem value="APARTMENT">Apartemen</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                        </div>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                            <div>
                                                <Label htmlFor="edit_prop_city" className="text-xs font-bold">Kota</Label>
                                                <Input
                                                    id="edit_prop_city"
                                                    required
                                                    value={editPropForm.data.city}
                                                    onChange={(e) => editPropForm.setData('city', e.target.value)}
                                                    className="mt-1 h-11"
                                                />
                                            </div>
                                            <div>
                                                <Label htmlFor="edit_prop_price" className="text-xs font-bold">Tarif Dasar/Malam (IDR)</Label>
                                                <Input
                                                    id="edit_prop_price"
                                                    type="number"
                                                    min={50000}
                                                    value={editPropForm.data.base_price}
                                                    onChange={(e) => editPropForm.setData('base_price', Number(e.target.value))}
                                                    className="mt-1 h-11"
                                                />
                                            </div>
                                        </div>
                                        <div>
                                            <Label htmlFor="edit_prop_addr" className="text-xs font-bold">Alamat</Label>
                                            <Input
                                                id="edit_prop_addr"
                                                required
                                                value={editPropForm.data.address}
                                                onChange={(e) => editPropForm.setData('address', e.target.value)}
                                                className="mt-1 h-11"
                                            />
                                        </div>
                                        <DialogFooter>
                                            <Button
                                                type="submit"
                                                disabled={editPropForm.processing}
                                                className="w-full h-11 bg-[#0070BA] hover:bg-[#005B99] text-white font-bold cursor-pointer"
                                            >
                                                {editPropForm.processing ? 'Memperbarui...' : 'Simpan Perubahan'}
                                            </Button>
                                        </DialogFooter>
                                    </form>
                                </DialogContent>
                            </Dialog>
                        </div>
                    )}

                    {/* TAB 3: KELOLA TRANSPORTASI */}
                    {activeSection === 'transports' && (
                        <div className="space-y-4">
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                                <div>
                                    <h2 className="text-lg font-black text-slate-900">
                                        Jadwal Armada Transportasi ({filteredSchedules.length})
                                    </h2>
                                    <p className="text-xs text-slate-600">
                                        Kelola Pesawat, Kereta Api, Whoosh, Bus & Travel, Antar Jemput Bandara, dan Rental Mobil.
                                    </p>
                                </div>

                                <div className="flex flex-wrap items-center gap-2">
                                    <Select value={transportTypeFilter} onValueChange={setTransportTypeFilter}>
                                        <SelectTrigger className="w-44 h-11 bg-white text-xs font-bold border-slate-300">
                                            <SelectValue placeholder="Filter Moda" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="ALL">Semua Moda</SelectItem>
                                            <SelectItem value="FLIGHT">Pesawat</SelectItem>
                                            <SelectItem value="TRAIN">Kereta Api</SelectItem>
                                            <SelectItem value="WHOOSH">Whoosh</SelectItem>
                                            <SelectItem value="BUS">Bus & Travel</SelectItem>
                                            <SelectItem value="SHUTTLE">Antar Jemput</SelectItem>
                                            <SelectItem value="CAR">Rental Mobil</SelectItem>
                                        </SelectContent>
                                    </Select>

                                    <Dialog open={openAddSched} onOpenChange={setOpenAddSched}>
                                        <DialogTrigger asChild>
                                            <Button className="bg-[#0070BA] hover:bg-[#005B99] text-white font-bold text-xs h-11 px-5 rounded-xl inline-flex items-center gap-1.5 cursor-pointer">
                                                <Plus className="w-4 h-4" /> Tambah Jadwal
                                            </Button>
                                        </DialogTrigger>
                                        <DialogContent className="bg-white rounded-2xl max-w-lg max-h-[90vh] overflow-y-auto">
                                            <DialogHeader>
                                                <DialogTitle className="font-black text-slate-900">
                                                    Terbitkan Jadwal Transportasi Baru
                                                </DialogTitle>
                                            </DialogHeader>
                                            <form
                                                onSubmit={(e) => {
                                                    e.preventDefault();
                                                    schedForm.post('/admin/schedules', {
                                                        onSuccess: () => {
                                                            setOpenAddSched(false);
                                                            schedForm.reset();
                                                        },
                                                    });
                                                }}
                                                className="space-y-3.5 pt-2"
                                            >
                                                <div>
                                                    <Label htmlFor="sched_route" className="text-xs font-bold">Pilih Rute</Label>
                                                    <Select
                                                        value={schedForm.data.route_id}
                                                        onValueChange={(val) => schedForm.setData('route_id', val)}
                                                    >
                                                        <SelectTrigger id="sched_route" className="mt-1 h-11">
                                                            <SelectValue placeholder="Pilih rute perjalanan..." />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            {routes.map((r) => (
                                                                <SelectItem key={r.id} value={String(r.id)}>
                                                                    [{r.type}] {r.origin_city} ({r.origin_code}) ke {r.destination_city} ({r.destination_code})
                                                                </SelectItem>
                                                            ))}
                                                        </SelectContent>
                                                    </Select>
                                                </div>

                                                <div className="grid grid-cols-2 gap-3">
                                                    <div>
                                                        <Label htmlFor="sched_type" className="text-xs font-bold">Moda</Label>
                                                        <Select
                                                            value={schedForm.data.transport_type}
                                                            onValueChange={(val) => schedForm.setData('transport_type', val)}
                                                        >
                                                            <SelectTrigger id="sched_type" className="mt-1 h-11">
                                                                <SelectValue />
                                                            </SelectTrigger>
                                                            <SelectContent>
                                                                <SelectItem value="FLIGHT">Pesawat</SelectItem>
                                                                <SelectItem value="TRAIN">Kereta Api</SelectItem>
                                                                <SelectItem value="WHOOSH">Whoosh</SelectItem>
                                                                <SelectItem value="BUS">Bus & Travel</SelectItem>
                                                                <SelectItem value="SHUTTLE">Antar Jemput Bandara</SelectItem>
                                                                <SelectItem value="CAR">Rental Mobil</SelectItem>
                                                            </SelectContent>
                                                        </Select>
                                                    </div>
                                                    <div>
                                                        <Label htmlFor="sched_class" className="text-xs font-bold">Kelas / Layanan</Label>
                                                        <Select
                                                            value={schedForm.data.class}
                                                            onValueChange={(val) => schedForm.setData('class', val)}
                                                        >
                                                            <SelectTrigger id="sched_class" className="mt-1 h-11">
                                                                <SelectValue />
                                                            </SelectTrigger>
                                                            <SelectContent>
                                                                {TRANSPORT_CLASS_OPTIONS.map((c) => (
                                                                    <SelectItem key={c.value} value={c.value}>
                                                                        {c.label}
                                                                    </SelectItem>
                                                                ))}
                                                            </SelectContent>
                                                        </Select>
                                                    </div>
                                                </div>

                                                <div className="grid grid-cols-2 gap-3">
                                                    <div>
                                                        <Label htmlFor="sched_op" className="text-xs font-bold">Operator</Label>
                                                        <Input
                                                            id="sched_op"
                                                            required
                                                            value={schedForm.data.operator_name}
                                                            onChange={(e) => schedForm.setData('operator_name', e.target.value)}
                                                            placeholder="Garuda / Cititrans"
                                                            className="mt-1 h-11"
                                                        />
                                                    </div>
                                                    <div>
                                                        <Label htmlFor="sched_code" className="text-xs font-bold">Kode Jadwal</Label>
                                                        <Input
                                                            id="sched_code"
                                                            required
                                                            value={schedForm.data.transport_code}
                                                            onChange={(e) => schedForm.setData('transport_code', e.target.value)}
                                                            placeholder="GA-800 / CT-110"
                                                            className="mt-1 h-11"
                                                        />
                                                    </div>
                                                </div>

                                                <div className="grid grid-cols-2 gap-3">
                                                    <div>
                                                        <Label htmlFor="sched_dep" className="text-xs font-bold">Berangkat</Label>
                                                        <Input
                                                            id="sched_dep"
                                                            type="datetime-local"
                                                            required
                                                            value={schedForm.data.departure_time}
                                                            onChange={(e) => schedForm.setData('departure_time', e.target.value)}
                                                            className="mt-1 h-11"
                                                        />
                                                    </div>
                                                    <div>
                                                        <Label htmlFor="sched_arr" className="text-xs font-bold">Tiba</Label>
                                                        <Input
                                                            id="sched_arr"
                                                            type="datetime-local"
                                                            required
                                                            value={schedForm.data.arrival_time}
                                                            onChange={(e) => schedForm.setData('arrival_time', e.target.value)}
                                                            className="mt-1 h-11"
                                                        />
                                                    </div>
                                                </div>

                                                <div className="grid grid-cols-2 gap-3">
                                                    <div>
                                                        <Label htmlFor="sched_price" className="text-xs font-bold">Tarif (IDR)</Label>
                                                        <Input
                                                            id="sched_price"
                                                            type="number"
                                                            required
                                                            value={schedForm.data.price}
                                                            onChange={(e) => schedForm.setData('price', Number(e.target.value))}
                                                            className="mt-1 h-11"
                                                        />
                                                    </div>
                                                    <div>
                                                        <Label htmlFor="sched_seats" className="text-xs font-bold">Jumlah Kursi / Unit</Label>
                                                        <Input
                                                            id="sched_seats"
                                                            type="number"
                                                            required
                                                            value={schedForm.data.total_seats}
                                                            onChange={(e) => schedForm.setData('total_seats', Number(e.target.value))}
                                                            className="mt-1 h-11"
                                                        />
                                                    </div>
                                                </div>

                                                <DialogFooter>
                                                    <Button
                                                        type="submit"
                                                        disabled={schedForm.processing}
                                                        className="w-full h-11 bg-[#C83E06] hover:bg-[#A63203] text-white font-bold cursor-pointer"
                                                    >
                                                        {schedForm.processing ? 'Menerbitkan...' : 'Terbitkan Jadwal'}
                                                    </Button>
                                                </DialogFooter>
                                            </form>
                                        </DialogContent>
                                    </Dialog>
                                </div>
                            </div>

                            <Card className="bg-white border-slate-200 rounded-2xl overflow-hidden">
                                <CardContent className="p-0 overflow-x-auto">
                                    <table className="w-full text-left text-xs">
                                        <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase text-[10px]">
                                            <tr>
                                                <th className="px-4 py-3 font-bold">Operator & Kode</th>
                                                <th className="px-4 py-3 font-bold">Rute</th>
                                                <th className="px-4 py-3 font-bold">Berangkat</th>
                                                <th className="px-4 py-3 font-bold">Kelas</th>
                                                <th className="px-4 py-3 font-bold text-right">Harga</th>
                                                <th className="px-4 py-3 font-bold text-right">Aksi</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {filteredSchedules.map((s) => (
                                                <tr key={s.id} className="hover:bg-slate-50/70">
                                                    <td className="px-4 py-3">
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
                                                    <td className="px-4 py-3 font-semibold text-slate-800">
                                                        {s.route
                                                            ? `${s.route.origin_city} (${s.route.origin_code}) ke ${s.route.destination_city} (${s.route.destination_code})`
                                                            : '-'}
                                                    </td>
                                                    <td className="px-4 py-3 text-slate-600">
                                                        {new Date(s.departure_time).toLocaleString('id-ID', {
                                                            day: '2-digit',
                                                            month: 'short',
                                                            hour: '2-digit',
                                                            minute: '2-digit',
                                                        })}
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <Badge variant="outline" className="text-[10px] font-bold">
                                                            {s.class}
                                                        </Badge>
                                                    </td>
                                                    <td className="px-4 py-3 text-right font-black text-[#0070BA]">
                                                        {formatCurrency(s.price)}
                                                    </td>
                                                    <td className="px-4 py-3 text-right">
                                                        <div className="inline-flex items-center gap-1">
                                                            <Button
                                                                type="button"
                                                                variant="ghost"
                                                                onClick={() => handleStartEditSchedule(s)}
                                                                aria-label={`Edit jadwal ${s.transport_code}`}
                                                                className="h-9 w-9 p-0 text-[#0070BA] hover:bg-[#E8F6FF] cursor-pointer"
                                                            >
                                                                <Edit3 className="w-4 h-4" />
                                                            </Button>
                                                            <AlertDialog>
                                                                <AlertDialogTrigger asChild>
                                                                    <Button
                                                                        type="button"
                                                                        variant="ghost"
                                                                        aria-label={`Hapus jadwal ${s.transport_code}`}
                                                                        className="h-9 w-9 p-0 text-rose-700 hover:bg-rose-50 cursor-pointer"
                                                                    >
                                                                        <Trash2 className="w-4 h-4" />
                                                                    </Button>
                                                                </AlertDialogTrigger>
                                                                <AlertDialogContent className="bg-white rounded-2xl">
                                                                    <AlertDialogHeader>
                                                                        <AlertDialogTitle className="font-black text-slate-900">
                                                                            Hapus Jadwal {s.transport_code}?
                                                                        </AlertDialogTitle>
                                                                        <AlertDialogDescription className="text-xs text-slate-600">
                                                                            Jadwal {s.operator_name} ini akan dihapus dari pencarian.
                                                                        </AlertDialogDescription>
                                                                    </AlertDialogHeader>
                                                                    <AlertDialogFooter>
                                                                        <AlertDialogCancel className="h-11 rounded-xl text-xs font-bold">
                                                                            Batal
                                                                        </AlertDialogCancel>
                                                                        <AlertDialogAction
                                                                            onClick={() => router.delete(`/admin/schedules/${s.id}`)}
                                                                            className="h-11 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs font-bold"
                                                                        >
                                                                            Hapus Jadwal
                                                                        </AlertDialogAction>
                                                                    </AlertDialogFooter>
                                                                </AlertDialogContent>
                                                            </AlertDialog>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </CardContent>
                            </Card>

                            {/* Edit Schedule Dialog */}
                            <Dialog open={!!editingSchedule} onOpenChange={(open) => !open && setEditingSchedule(null)}>
                                <DialogContent className="bg-white rounded-2xl max-w-md">
                                    <DialogHeader>
                                        <DialogTitle className="font-black text-slate-900">
                                            Edit Jadwal {editingSchedule?.transport_code}
                                        </DialogTitle>
                                    </DialogHeader>
                                    <form
                                        onSubmit={(e) => {
                                            e.preventDefault();
                                            if (!editingSchedule) return;
                                            editSchedForm.patch(`/admin/schedules/${editingSchedule.id}`, {
                                                onSuccess: () => setEditingSchedule(null),
                                            });
                                        }}
                                        className="space-y-3.5 pt-1"
                                    >
                                        <div>
                                            <Label htmlFor="edit_sched_op" className="text-xs font-bold">Nama Operator</Label>
                                            <Input
                                                id="edit_sched_op"
                                                required
                                                value={editSchedForm.data.operator_name}
                                                onChange={(e) => editSchedForm.setData('operator_name', e.target.value)}
                                                className="mt-1 h-11"
                                            />
                                        </div>
                                        <div className="grid grid-cols-2 gap-3">
                                            <div>
                                                <Label htmlFor="edit_sched_code" className="text-xs font-bold">Kode Jadwal</Label>
                                                <Input
                                                    id="edit_sched_code"
                                                    required
                                                    value={editSchedForm.data.transport_code}
                                                    onChange={(e) => editSchedForm.setData('transport_code', e.target.value)}
                                                    className="mt-1 h-11"
                                                />
                                            </div>
                                            <div>
                                                <Label htmlFor="edit_sched_class" className="text-xs font-bold">Kelas</Label>
                                                <Select
                                                    value={editSchedForm.data.class}
                                                    onValueChange={(val) => editSchedForm.setData('class', val)}
                                                >
                                                    <SelectTrigger id="edit_sched_class" className="mt-1 h-11">
                                                        <SelectValue />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        {TRANSPORT_CLASS_OPTIONS.map((c) => (
                                                            <SelectItem key={c.value} value={c.value}>
                                                                {c.label}
                                                            </SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                        </div>
                                        <div>
                                            <Label htmlFor="edit_sched_price" className="text-xs font-bold">Tarif Baru (IDR)</Label>
                                            <Input
                                                id="edit_sched_price"
                                                type="number"
                                                min={50000}
                                                required
                                                value={editSchedForm.data.price}
                                                onChange={(e) => editSchedForm.setData('price', Number(e.target.value))}
                                                className="mt-1 h-11"
                                            />
                                        </div>
                                        <DialogFooter>
                                            <Button
                                                type="submit"
                                                disabled={editSchedForm.processing}
                                                className="w-full h-11 bg-[#0070BA] hover:bg-[#005B99] text-white font-bold cursor-pointer"
                                            >
                                                {editSchedForm.processing ? 'Memperbarui...' : 'Simpan Perubahan'}
                                            </Button>
                                        </DialogFooter>
                                    </form>
                                </DialogContent>
                            </Dialog>
                        </div>
                    )}

                    {/* TAB 4: KELOLA AKUN PENGGUNA (SUSPEND / REACTIVATE / ROLE / DELETE) */}
                    {activeSection === 'users' && (
                        <div className="space-y-4">
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                                <div>
                                    <h2 className="text-lg font-black text-slate-900">
                                        Kelola Akun Terdaftar ({filteredUsers.length})
                                    </h2>
                                    <p className="text-xs text-slate-600">
                                        Tangguhkan, aktifkan kembali, atur peran, atau hapus akun terdaftar secara permanen.
                                    </p>
                                </div>

                                <div className="flex flex-wrap items-center gap-1.5">
                                    {[
                                        { id: 'ALL' as const, label: 'Semua Akun' },
                                        { id: 'ACTIVE' as const, label: 'Aktif' },
                                        { id: 'SUSPENDED' as const, label: 'Ditangguhkan' },
                                        { id: 'ADMIN' as const, label: 'Admin' },
                                    ].map((f) => (
                                        <button
                                            key={f.id}
                                            type="button"
                                            onClick={() => setUserFilter(f.id)}
                                            className={`min-h-[44px] px-3.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                                                userFilter === f.id
                                                    ? 'bg-[#0070BA] text-white'
                                                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                                            }`}
                                        >
                                            {f.label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <Card className="bg-white border-slate-200 rounded-2xl overflow-hidden">
                                <CardContent className="p-0 overflow-x-auto">
                                    <table className="w-full text-left text-xs">
                                        <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase text-[10px]">
                                            <tr>
                                                <th className="px-4 py-3 font-bold">Akun Pengguna</th>
                                                <th className="px-4 py-3 font-bold">Kontak</th>
                                                <th className="px-4 py-3 font-bold">Peran</th>
                                                <th className="px-4 py-3 font-bold">Riwayat</th>
                                                <th className="px-4 py-3 font-bold">Status</th>
                                                <th className="px-4 py-3 font-bold text-right">Aksi Admin</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {filteredUsers.map((u) => {
                                                const isSelf = currentAdmin?.id === u.id;
                                                return (
                                                    <tr key={u.id} className="hover:bg-slate-50/70">
                                                        <td className="px-4 py-3.5">
                                                            <div className="flex items-center gap-2.5">
                                                                <span className="w-8 h-8 rounded-full bg-[#E8F6FF] text-[#0070BA] font-black flex items-center justify-center shrink-0">
                                                                    {u.name.charAt(0).toUpperCase()}
                                                                </span>
                                                                <div>
                                                                    <p className="font-bold text-slate-900">
                                                                        {u.name}{' '}
                                                                        {isSelf && (
                                                                            <span className="text-[10px] font-bold text-[#0070BA]">(Anda)</span>
                                                                        )}
                                                                    </p>
                                                                    <p className="text-[11px] text-slate-500">{u.email}</p>
                                                                </div>
                                                            </div>
                                                        </td>
                                                        <td className="px-4 py-3.5 text-slate-600">
                                                            <p>{u.phone || 'Belum diisi'}</p>
                                                            <p className="text-[10px] text-slate-400">Gabung {u.created_at}</p>
                                                        </td>
                                                        <td className="px-4 py-3.5">
                                                            <Select
                                                                disabled={isSelf}
                                                                value={u.role}
                                                                onValueChange={(newRole) =>
                                                                    router.patch(`/admin/users/${u.id}/role`, { role: newRole })
                                                                }
                                                            >
                                                                <SelectTrigger className="w-28 h-9 text-[11px] font-bold bg-slate-50 border-slate-200">
                                                                    <SelectValue />
                                                                </SelectTrigger>
                                                                <SelectContent>
                                                                    <SelectItem value="USER">USER</SelectItem>
                                                                    <SelectItem value="PARTNER">PARTNER</SelectItem>
                                                                    <SelectItem value="ADMIN">ADMIN</SelectItem>
                                                                </SelectContent>
                                                            </Select>
                                                        </td>
                                                        <td className="px-4 py-3.5 font-semibold text-slate-700">
                                                            {u.bookings_count} transaksi
                                                        </td>
                                                        <td className="px-4 py-3.5">
                                                            {u.is_suspended ? (
                                                                <div className="space-y-1 max-w-[240px]">
                                                                    <Badge className="bg-rose-700 text-white text-[10px] font-bold">
                                                                        Ditangguhkan
                                                                    </Badge>
                                                                    {u.suspension_reason && (
                                                                        <p
                                                                            className="text-[11px] text-rose-800 leading-snug line-clamp-2"
                                                                            title={u.suspension_reason}
                                                                        >
                                                                            {u.suspension_reason}
                                                                        </p>
                                                                    )}
                                                                    {u.suspended_at && (
                                                                        <p className="text-[10px] text-slate-400">
                                                                            Sejak {u.suspended_at}
                                                                        </p>
                                                                    )}
                                                                </div>
                                                            ) : (
                                                                <Badge className="bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-bold">
                                                                    Aktif
                                                                </Badge>
                                                            )}
                                                        </td>
                                                        <td className="px-4 py-3.5 text-right">
                                                            <div className="inline-flex items-center gap-1.5">
                                                                {u.is_suspended ? (
                                                                    <AlertDialog>
                                                                        <AlertDialogTrigger asChild>
                                                                            <Button
                                                                                type="button"
                                                                                disabled={isSelf}
                                                                                variant="outline"
                                                                                className="h-9 px-3 rounded-lg text-[11px] font-bold cursor-pointer border-emerald-300 text-emerald-800 hover:bg-emerald-50"
                                                                            >
                                                                                <UserCheck className="w-3.5 h-3.5 mr-1" /> Aktifkan
                                                                            </Button>
                                                                        </AlertDialogTrigger>
                                                                        <AlertDialogContent className="bg-white rounded-2xl">
                                                                            <AlertDialogHeader>
                                                                                <AlertDialogTitle className="font-black text-slate-900">
                                                                                    Aktifkan Kembali Akun {u.name}?
                                                                                </AlertDialogTitle>
                                                                                <AlertDialogDescription className="text-xs text-slate-600 space-y-2">
                                                                                    <span className="block">
                                                                                        Pengguna <strong>{u.email}</strong> akan kembali diizinkan masuk ke LokaBook.
                                                                                    </span>
                                                                                    {u.suspension_reason && (
                                                                                        <span className="block rounded-xl bg-slate-50 border border-slate-200 p-2.5 text-slate-700">
                                                                                            <strong>Alasan sebelumnya:</strong> {u.suspension_reason}
                                                                                        </span>
                                                                                    )}
                                                                                </AlertDialogDescription>
                                                                            </AlertDialogHeader>
                                                                            <AlertDialogFooter>
                                                                                <AlertDialogCancel className="h-11 rounded-xl text-xs font-bold">
                                                                                    Batal
                                                                                </AlertDialogCancel>
                                                                                <AlertDialogAction
                                                                                    onClick={() =>
                                                                                        router.patch(`/admin/users/${u.id}/toggle-suspend`)
                                                                                    }
                                                                                    className="h-11 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold"
                                                                                >
                                                                                    Ya, Aktifkan Akun
                                                                                </AlertDialogAction>
                                                                            </AlertDialogFooter>
                                                                        </AlertDialogContent>
                                                                    </AlertDialog>
                                                                ) : (
                                                                    <Button
                                                                        type="button"
                                                                        disabled={isSelf}
                                                                        variant="outline"
                                                                        onClick={() => {
                                                                            suspendForm.reset();
                                                                            suspendForm.clearErrors();
                                                                            setSuspendingUser(u);
                                                                        }}
                                                                        className="h-9 px-3 rounded-lg text-[11px] font-bold cursor-pointer border-amber-300 text-amber-900 hover:bg-amber-50"
                                                                    >
                                                                        <UserMinus className="w-3.5 h-3.5 mr-1" /> Tangguhkan
                                                                    </Button>
                                                                )}

                                                                {!isSelf && (
                                                                    <AlertDialog>
                                                                        <AlertDialogTrigger asChild>
                                                                            <Button
                                                                                type="button"
                                                                                variant="ghost"
                                                                                aria-label={`Hapus akun ${u.email}`}
                                                                                className="h-9 w-9 p-0 text-rose-700 hover:bg-rose-50 cursor-pointer"
                                                                            >
                                                                                <Trash2 className="w-4 h-4" />
                                                                            </Button>
                                                                        </AlertDialogTrigger>
                                                                        <AlertDialogContent className="bg-white rounded-2xl">
                                                                            <AlertDialogHeader>
                                                                                <AlertDialogTitle className="font-black text-slate-900">
                                                                                    Hapus Akun {u.name}?
                                                                                </AlertDialogTitle>
                                                                                <AlertDialogDescription className="text-xs text-slate-600">
                                                                                    Akun <strong>{u.email}</strong> akan dihapus permanen dari sistem dan sesi loginnya akan diputus.
                                                                                </AlertDialogDescription>
                                                                            </AlertDialogHeader>
                                                                            <AlertDialogFooter>
                                                                                <AlertDialogCancel className="h-11 rounded-xl text-xs font-bold">
                                                                                    Batal
                                                                                </AlertDialogCancel>
                                                                                <AlertDialogAction
                                                                                    onClick={() => router.delete(`/admin/users/${u.id}`)}
                                                                                    className="h-11 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs font-bold"
                                                                                >
                                                                                    Ya, Hapus Akun
                                                                                </AlertDialogAction>
                                                                            </AlertDialogFooter>
                                                                        </AlertDialogContent>
                                                                    </AlertDialog>
                                                                )}
                                                            </div>
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </CardContent>
                            </Card>

                            {/* Suspend User Reason Modal */}
                            <Dialog
                                open={!!suspendingUser}
                                onOpenChange={(open) => {
                                    if (!open) {
                                        setSuspendingUser(null);
                                        suspendForm.reset();
                                        suspendForm.clearErrors();
                                    }
                                }}
                            >
                                <DialogContent className="bg-white rounded-2xl max-w-md">
                                    <DialogHeader>
                                        <DialogTitle className="font-black text-slate-900">
                                            Tangguhkan Akun Pengguna
                                        </DialogTitle>
                                        <DialogDescription className="text-xs text-slate-600 leading-relaxed">
                                            Akun <strong>{suspendingUser?.name}</strong> ({suspendingUser?.email}) akan diputus sesinya dan ditolak saat mencoba login. Alasan penangguhan akan ditampilkan kepada pengguna tersebut.
                                        </DialogDescription>
                                    </DialogHeader>
                                    <form
                                        onSubmit={(e) => {
                                            e.preventDefault();
                                            if (!suspendingUser) return;
                                            suspendForm.patch(`/admin/users/${suspendingUser.id}/toggle-suspend`, {
                                                preserveScroll: true,
                                                onSuccess: () => {
                                                    setSuspendingUser(null);
                                                    suspendForm.reset();
                                                },
                                            });
                                        }}
                                        className="space-y-4 pt-1"
                                    >
                                        <div className="space-y-2">
                                            <p className="text-[11px] font-bold text-slate-600">
                                                Pilih Alasan Cepat (Opsional)
                                            </p>
                                            <div className="flex flex-wrap gap-1.5">
                                                {SUSPENSION_REASON_PRESETS.map((preset) => (
                                                    <button
                                                        key={preset}
                                                        type="button"
                                                        onClick={() => suspendForm.setData('suspension_reason', preset)}
                                                        className={`text-left text-[11px] font-semibold px-2.5 py-1.5 rounded-lg border transition-colors cursor-pointer ${
                                                            suspendForm.data.suspension_reason === preset
                                                                ? 'bg-rose-50 border-rose-300 text-rose-800'
                                                                : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                                                        }`}
                                                    >
                                                        {preset}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        <div>
                                            <Label htmlFor="suspend_reason" className="text-xs font-bold text-slate-800">
                                                Alasan Penangguhan <span className="text-rose-700">*</span>
                                            </Label>
                                            <Textarea
                                                id="suspend_reason"
                                                required
                                                minLength={5}
                                                maxLength={500}
                                                rows={3}
                                                value={suspendForm.data.suspension_reason}
                                                onChange={(e) => suspendForm.setData('suspension_reason', e.target.value)}
                                                placeholder="Tuliskan alasan penangguhan akun secara jelas (minimal 5 karakter)..."
                                                className="mt-1.5 text-xs"
                                            />
                                            <div className="mt-1 flex items-center justify-between gap-2 text-[11px]">
                                                {suspendForm.errors.suspension_reason ? (
                                                    <span className="font-semibold text-rose-700">
                                                        {suspendForm.errors.suspension_reason}
                                                    </span>
                                                ) : (
                                                    <span className="text-slate-500">
                                                        Minimal 5 karakter. Wajib diisi.
                                                    </span>
                                                )}
                                                <span className="text-slate-400">
                                                    {suspendForm.data.suspension_reason.trim().length}/500
                                                </span>
                                            </div>
                                        </div>

                                        <DialogFooter className="gap-2">
                                            <Button
                                                type="button"
                                                variant="outline"
                                                onClick={() => setSuspendingUser(null)}
                                                className="h-11 rounded-xl text-xs font-bold cursor-pointer"
                                            >
                                                Batal
                                            </Button>
                                            <Button
                                                type="submit"
                                                disabled={
                                                    suspendForm.processing ||
                                                    suspendForm.data.suspension_reason.trim().length < 5
                                                }
                                                className="h-11 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                                            >
                                                {suspendForm.processing ? 'Menangguhkan...' : 'Tangguhkan Akun'}
                                            </Button>
                                        </DialogFooter>
                                    </form>
                                </DialogContent>
                            </Dialog>
                        </div>
                    )}

                    {/* TAB 5: TRANSAKSI & PEMBAYARAN (FULL CRUD) */}
                    {activeSection === 'transactions' && (
                        <div className="space-y-4">
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                                <div>
                                    <h2 className="text-lg font-black text-slate-900">
                                        Kelola Transaksi & Pembayaran (
                                        {
                                            filteredBookings.filter((b) =>
                                                bookingStatusFilter === 'ALL'
                                                    ? true
                                                    : bookingStatusFilter === 'UNPAID'
                                                      ? isAbandonedUnpaid(b)
                                                      : bookingStatusFilter === 'WAITING_VERIFICATION'
                                                        ? isWaitingVerification(b)
                                                        : bookingStatusFilter === 'PROOF_REJECTED'
                                                          ? b.payment_status === 'PROOF_REJECTED' && b.booking_status !== 'CANCELLED'
                                                          : b.booking_status === bookingStatusFilter
                                            ).length
                                        }
                                        )
                                    </h2>
                                    <p className="text-xs text-slate-600">
                                        Validasi bukti pembayaran Midtrans Snap, kirim QR Check-In ke email pendaftar, atau hentikan transaksi terlantar.
                                    </p>
                                </div>

                                <div className="flex flex-wrap items-center gap-2">
                                    <Select value={bookingStatusFilter} onValueChange={setBookingStatusFilter}>
                                        <SelectTrigger className="w-56 h-11 bg-white text-xs font-bold border-slate-300">
                                            <SelectValue placeholder="Filter Status" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="ALL">Semua Status</SelectItem>
                                            <SelectItem value="WAITING_VERIFICATION">
                                                Perlu Validasi ({waitingVerificationBookings.length})
                                            </SelectItem>
                                            <SelectItem value="PROOF_REJECTED">Bukti Ditolak</SelectItem>
                                            <SelectItem value="UNPAID">Belum Dibayar (UNPAID)</SelectItem>
                                            <SelectItem value="ISSUED">Terbit (ISSUED)</SelectItem>
                                            <SelectItem value="PENDING">Menunggu (PENDING)</SelectItem>
                                            <SelectItem value="BOOKED">Booked</SelectItem>
                                            <SelectItem value="CANCELLED">Dibatalkan</SelectItem>
                                        </SelectContent>
                                    </Select>

                                    <AlertDialog>
                                        <AlertDialogTrigger asChild>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                disabled={unpaidBookings.length === 0 || bulkStopping}
                                                className="h-11 px-4 rounded-xl border-rose-200 bg-rose-50 text-rose-800 hover:bg-rose-700 hover:text-white hover:border-rose-700 font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                                            >
                                                <Ban className="w-4 h-4" />
                                                <span>
                                                    {bulkStopping ? 'Menghentikan...' : `Hentikan Terlantar (${unpaidBookings.length})`}
                                                </span>
                                            </Button>
                                        </AlertDialogTrigger>
                                        <AlertDialogContent className="bg-white rounded-2xl max-w-md">
                                            <AlertDialogHeader>
                                                <AlertDialogTitle className="font-black text-slate-900">
                                                    Hentikan Pembayaran Terlantar?
                                                </AlertDialogTitle>
                                                <AlertDialogDescription className="text-xs text-slate-600 leading-relaxed">
                                                    Transaksi <span className="font-bold text-slate-800">UNPAID</span> yang dipilih akan dibatalkan di payment gateway, diubah menjadi <span className="font-bold text-slate-800">CANCELLED</span>, dan kursi yang ditahan akan dilepaskan kembali.
                                                </AlertDialogDescription>
                                            </AlertDialogHeader>
                                            <div className="space-y-2 py-1">
                                                <Label htmlFor="bulk_stop_age" className="text-xs font-bold text-slate-700">
                                                    Batas Usia Pembayaran Terlantar
                                                </Label>
                                                <Select
                                                    value={stopAllMinAge}
                                                    onValueChange={(val) => setStopAllMinAge(val as '0' | '15' | '30' | '60')}
                                                >
                                                    <SelectTrigger id="bulk_stop_age" className="h-11 text-xs font-semibold">
                                                        <SelectValue />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="0">Semua UNPAID Aktif ({unpaidBookings.length} transaksi)</SelectItem>
                                                        <SelectItem value="15">Terlantar lebih dari 15 menit</SelectItem>
                                                        <SelectItem value="30">Terlantar lebih dari 30 menit</SelectItem>
                                                        <SelectItem value="60">Terlantar lebih dari 1 jam</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                                <p className="text-[11px] font-semibold text-rose-700">
                                                    Ditemukan {matchingStopAllCount} transaksi sesuai filter ini.
                                                </p>
                                            </div>
                                            <AlertDialogFooter>
                                                <AlertDialogCancel className="h-11 rounded-xl text-xs font-bold">
                                                    Batal
                                                </AlertDialogCancel>
                                                <AlertDialogAction
                                                    disabled={matchingStopAllCount === 0 || bulkStopping}
                                                    onClick={handleStopAbandonedBulk}
                                                    className="h-11 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs font-bold disabled:opacity-50"
                                                >
                                                    Hentikan {matchingStopAllCount} Transaksi
                                                </AlertDialogAction>
                                            </AlertDialogFooter>
                                        </AlertDialogContent>
                                    </AlertDialog>

                                    <Dialog open={openAddBooking} onOpenChange={setOpenAddBooking}>
                                        <DialogTrigger asChild>
                                            <Button className="bg-[#0070BA] hover:bg-[#005B99] text-white font-bold text-xs h-11 px-5 rounded-xl inline-flex items-center gap-1.5 cursor-pointer">
                                                <Plus className="w-4 h-4" /> Tambah Transaksi
                                            </Button>
                                        </DialogTrigger>
                                        <DialogContent className="bg-white rounded-2xl max-w-lg max-h-[90vh] overflow-y-auto">
                                            <DialogHeader>
                                                <DialogTitle className="font-black text-slate-900">
                                                    Tambah Transaksi Manual Admin
                                                </DialogTitle>
                                                <DialogDescription className="text-xs text-slate-600">
                                                    Catat transaksi offline/partner atau terbitkan voucher langsung untuk akun pengguna.
                                                </DialogDescription>
                                            </DialogHeader>
                                            <form
                                                onSubmit={(e) => {
                                                    e.preventDefault();
                                                    bookingForm.post('/admin/bookings', {
                                                        onSuccess: () => {
                                                            setOpenAddBooking(false);
                                                            bookingForm.reset();
                                                        },
                                                    });
                                                }}
                                                className="space-y-3.5 pt-2"
                                            >
                                                <div>
                                                    <Label htmlFor="bk_user" className="text-xs font-bold">Akun Pemesan</Label>
                                                    <Select
                                                        value={bookingForm.data.user_id}
                                                        onValueChange={(val) => bookingForm.setData('user_id', val)}
                                                    >
                                                        <SelectTrigger id="bk_user" className="mt-1 h-11">
                                                            <SelectValue placeholder="Pilih akun pengguna..." />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            {users.map((u) => (
                                                                <SelectItem key={u.id} value={String(u.id)}>
                                                                    {u.name} ({u.email})
                                                                </SelectItem>
                                                            ))}
                                                        </SelectContent>
                                                    </Select>
                                                </div>

                                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                                    <div>
                                                        <Label htmlFor="bk_guest_name" className="text-xs font-bold">Nama Tamu / Penumpang</Label>
                                                        <Input
                                                            id="bk_guest_name"
                                                            required
                                                            value={bookingForm.data.guest_name}
                                                            onChange={(e) => bookingForm.setData('guest_name', e.target.value)}
                                                            placeholder="Budi Santoso"
                                                            className="mt-1 h-11"
                                                        />
                                                    </div>
                                                    <div>
                                                        <Label htmlFor="bk_guest_email" className="text-xs font-bold">Email Tamu (Opsional)</Label>
                                                        <Input
                                                            id="bk_guest_email"
                                                            type="email"
                                                            value={bookingForm.data.guest_email}
                                                            onChange={(e) => bookingForm.setData('guest_email', e.target.value)}
                                                            placeholder="tamu@email.com"
                                                            className="mt-1 h-11"
                                                        />
                                                    </div>
                                                </div>

                                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                                    <div>
                                                        <Label htmlFor="bk_type" className="text-xs font-bold">Tipe Layanan</Label>
                                                        <Select
                                                            value={bookingForm.data.booking_type}
                                                            onValueChange={(val) => bookingForm.setData('booking_type', val)}
                                                        >
                                                            <SelectTrigger id="bk_type" className="mt-1 h-11">
                                                                <SelectValue />
                                                            </SelectTrigger>
                                                            <SelectContent>
                                                                <SelectItem value="HOTEL">Hotel</SelectItem>
                                                                <SelectItem value="FLIGHT">Pesawat</SelectItem>
                                                                <SelectItem value="TRAIN">Kereta Api</SelectItem>
                                                                <SelectItem value="WHOOSH">Whoosh</SelectItem>
                                                                <SelectItem value="BUS">Bus & Travel</SelectItem>
                                                                <SelectItem value="SHUTTLE">Shuttle Bandara</SelectItem>
                                                                <SelectItem value="CAR">Rental Mobil</SelectItem>
                                                            </SelectContent>
                                                        </Select>
                                                    </div>
                                                    <div>
                                                        <Label htmlFor="bk_status" className="text-xs font-bold">Status Booking</Label>
                                                        <Select
                                                            value={bookingForm.data.booking_status}
                                                            onValueChange={(val) => bookingForm.setData('booking_status', val)}
                                                        >
                                                            <SelectTrigger id="bk_status" className="mt-1 h-11">
                                                                <SelectValue />
                                                            </SelectTrigger>
                                                            <SelectContent>
                                                                <SelectItem value="ISSUED">ISSUED (Terbit)</SelectItem>
                                                                <SelectItem value="PENDING">PENDING</SelectItem>
                                                                <SelectItem value="BOOKED">BOOKED</SelectItem>
                                                                <SelectItem value="CANCELLED">CANCELLED</SelectItem>
                                                            </SelectContent>
                                                        </Select>
                                                    </div>
                                                    <div>
                                                        <Label htmlFor="bk_pay" className="text-xs font-bold">Pembayaran</Label>
                                                        <Select
                                                            value={bookingForm.data.payment_status}
                                                            onValueChange={(val) => bookingForm.setData('payment_status', val)}
                                                        >
                                                            <SelectTrigger id="bk_pay" className="mt-1 h-11">
                                                                <SelectValue />
                                                            </SelectTrigger>
                                                            <SelectContent>
                                                                <SelectItem value="PAID">PAID (Lunas)</SelectItem>
                                                                <SelectItem value="UNPAID">UNPAID</SelectItem>
                                                                <SelectItem value="REFUNDED">REFUNDED</SelectItem>
                                                            </SelectContent>
                                                        </Select>
                                                    </div>
                                                </div>

                                                {bookingForm.data.booking_type === 'HOTEL' ? (
                                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                                        <div>
                                                            <Label htmlFor="bk_prop" className="text-xs font-bold">Nama Hotel / Properti</Label>
                                                            <Input
                                                                id="bk_prop"
                                                                value={bookingForm.data.property_name}
                                                                onChange={(e) => bookingForm.setData('property_name', e.target.value)}
                                                                placeholder="Hotel Mulia Senayan"
                                                                className="mt-1 h-11"
                                                            />
                                                        </div>
                                                        <div>
                                                            <Label htmlFor="bk_room" className="text-xs font-bold">Tipe Kamar</Label>
                                                            <Input
                                                                id="bk_room"
                                                                value={bookingForm.data.room_name}
                                                                onChange={(e) => bookingForm.setData('room_name', e.target.value)}
                                                                className="mt-1 h-11"
                                                            />
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <div>
                                                        <Label htmlFor="bk_seat" className="text-xs font-bold">Kursi / Unit Armada</Label>
                                                        <Input
                                                            id="bk_seat"
                                                            value={bookingForm.data.seat_number}
                                                            onChange={(e) => bookingForm.setData('seat_number', e.target.value)}
                                                            placeholder="1A"
                                                            className="mt-1 h-11"
                                                        />
                                                    </div>
                                                )}

                                                <div>
                                                    <Label htmlFor="bk_amount" className="text-xs font-bold">Total Tagihan (IDR)</Label>
                                                    <Input
                                                        id="bk_amount"
                                                        type="number"
                                                        min={50000}
                                                        required
                                                        value={bookingForm.data.total_sell_amount}
                                                        onChange={(e) => bookingForm.setData('total_sell_amount', Number(e.target.value))}
                                                        className="mt-1 h-11"
                                                    />
                                                </div>

                                                <div>
                                                    <Label htmlFor="bk_note" className="text-xs font-bold">Catatan / Permintaan Khusus</Label>
                                                    <Textarea
                                                        id="bk_note"
                                                        value={bookingForm.data.special_request}
                                                        onChange={(e) => bookingForm.setData('special_request', e.target.value)}
                                                        placeholder="Catatan transaksi..."
                                                        className="mt-1"
                                                    />
                                                </div>

                                                <DialogFooter>
                                                    <Button
                                                        type="submit"
                                                        disabled={bookingForm.processing}
                                                        className="w-full h-11 bg-[#C83E06] hover:bg-[#A63203] text-white font-bold cursor-pointer"
                                                    >
                                                        {bookingForm.processing ? 'Menyimpan...' : 'Simpan Transaksi'}
                                                    </Button>
                                                </DialogFooter>
                                            </form>
                                        </DialogContent>
                                    </Dialog>
                                </div>
                            </div>

                            {waitingVerificationBookings.length > 0 && (
                                <div className="rounded-2xl border border-sky-200 bg-[#E8F6FF] px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                    <div className="flex items-start sm:items-center gap-2.5 text-xs text-slate-900">
                                        <FileCheck2 className="w-4 h-4 text-[#0070BA] shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
                                        <div>
                                            <span className="font-black">
                                                {waitingVerificationBookings.length} bukti pembayaran menunggu validasi admin
                                            </span>
                                            <span className="text-slate-700">
                                                {' '}(setujui bukti untuk menerbitkan tiket dan mengirim QR Check-In ke Gmail pendaftar).
                                            </span>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2 shrink-0">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={() =>
                                                setBookingStatusFilter(
                                                    bookingStatusFilter === 'WAITING_VERIFICATION' ? 'ALL' : 'WAITING_VERIFICATION'
                                                )
                                            }
                                            className="min-h-[44px] px-3.5 rounded-xl border-[#0070BA] bg-white text-[#0070BA] hover:bg-[#0070BA] hover:text-white text-[11px] font-bold cursor-pointer"
                                        >
                                            {bookingStatusFilter === 'WAITING_VERIFICATION'
                                                ? 'Tampilkan Semua'
                                                : 'Lihat Perlu Validasi'}
                                        </Button>
                                    </div>
                                </div>
                            )}

                            {(mailConfig?.mailer === 'log' || mailConfig?.mailer === 'array') && (
                                <div className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 flex items-center gap-2 text-[11px] text-slate-700">
                                    <MailCheck className="w-4 h-4 text-[#0070BA] shrink-0" aria-hidden="true" />
                                    <span>
                                        Mailer aktif saat ini: <strong className="font-mono">{mailConfig.mailer}</strong>. Saat bukti disetujui, email E-Ticket QR Check-In dicatat di <span className="font-mono">storage/logs/laravel.log</span> (atur kredensial SMTP Gmail di <span className="font-mono">.env</span> untuk pengiriman langsung ke kotak masuk Gmail pendaftar).
                                    </span>
                                </div>
                            )}

                            {unpaidBookings.length > 0 && (
                                <div className="rounded-2xl border border-amber-200 bg-amber-50/90 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                    <div className="flex items-start sm:items-center gap-2.5 text-xs text-amber-950">
                                        <Clock className="w-4 h-4 text-amber-800 shrink-0 mt-0.5 sm:mt-0" />
                                        <div>
                                            <span className="font-black">
                                                {unpaidBookings.length} transaksi menunggu pembayaran
                                            </span>
                                            {staleUnpaidCount > 0 && (
                                                <span className="text-amber-900">
                                                    {' '}({staleUnpaidCount} melewati 15 menit dan berpotensi terlantar).
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2 shrink-0">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={() =>
                                                setBookingStatusFilter(bookingStatusFilter === 'UNPAID' ? 'ALL' : 'UNPAID')
                                            }
                                            className="h-9 px-3 rounded-xl border-amber-300 bg-white text-amber-900 hover:bg-amber-100 text-[11px] font-bold cursor-pointer"
                                        >
                                            {bookingStatusFilter === 'UNPAID' ? 'Tampilkan Semua' : 'Lihat Belum Dibayar'}
                                        </Button>
                                    </div>
                                </div>
                            )}

                            <Card className="bg-white border-slate-200 rounded-2xl overflow-hidden">
                                <CardContent className="p-0 overflow-x-auto">
                                    <table className="w-full text-left text-xs">
                                        <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase text-[10px]">
                                            <tr>
                                                <th className="px-4 py-3 font-bold">Kode Pesanan</th>
                                                <th className="px-4 py-3 font-bold">Pemesan</th>
                                                <th className="px-4 py-3 font-bold">Detail Layanan</th>
                                                <th className="px-4 py-3 font-bold">Pembayaran</th>
                                                <th className="px-4 py-3 font-bold">Status</th>
                                                <th className="px-4 py-3 font-bold text-right">Nominal</th>
                                                <th className="px-4 py-3 font-bold text-right">Aksi CRUD</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {(() => {
                                                const rows = filteredBookings.filter((b) =>
                                                    bookingStatusFilter === 'ALL'
                                                        ? true
                                                        : bookingStatusFilter === 'UNPAID'
                                                          ? isAbandonedUnpaid(b)
                                                          : bookingStatusFilter === 'WAITING_VERIFICATION'
                                                            ? isWaitingVerification(b)
                                                            : bookingStatusFilter === 'PROOF_REJECTED'
                                                              ? b.payment_status === 'PROOF_REJECTED' && b.booking_status !== 'CANCELLED'
                                                              : b.booking_status === bookingStatusFilter
                                                );

                                                if (rows.length === 0) {
                                                    return (
                                                        <tr>
                                                            <td colSpan={7} className="px-4 py-10 text-center text-xs text-slate-500">
                                                                Tidak ada transaksi yang sesuai dengan filter atau pencarian saat ini.
                                                            </td>
                                                        </tr>
                                                    );
                                                }

                                                return rows.map((b) => {
                                                    const canStopAbandoned = isAbandonedUnpaid(b);
                                                    const isStale = canStopAbandoned && getElapsedMinutes(b.created_at) >= 15;
                                                    const hasProof = !!b.payment_proof_path;
                                                    const needsValidation = isWaitingVerification(b);
                                                    const isTicketReady = b.payment_status === 'PAID' || b.booking_status === 'ISSUED';
                                                    return (
                                                        <tr key={b.id} className="hover:bg-slate-50/70">
                                                            <td className="px-4 py-3">
                                                                <p className="font-mono font-bold text-slate-900">{b.partner_booking_id}</p>
                                                                {b.itinerary_id && (
                                                                    <p className="text-[10px] font-mono text-[#0070BA] font-semibold">
                                                                        {b.itinerary_id}
                                                                    </p>
                                                                )}
                                                                <div className="mt-1 flex items-center gap-1.5 text-[10px] text-slate-500">
                                                                    <Clock className="w-3 h-3 shrink-0" aria-hidden="true" />
                                                                    <span>{formatOrderAge(b.created_at)}</span>
                                                                    {isStale && (
                                                                        <span className="px-1.5 py-0.5 rounded bg-rose-100 text-rose-800 font-bold">
                                                                            Terlantar
                                                                        </span>
                                                                    )}
                                                                </div>
                                                            </td>
                                                            <td className="px-4 py-3">
                                                                <p className="font-bold text-slate-900">
                                                                    {b.user?.name ?? (b.guests?.[0] ? `${b.guests[0].first_name} ${b.guests[0].last_name}` : 'Tamu')}
                                                                </p>
                                                                <p className="text-[11px] text-slate-500">{b.user?.email ?? b.guests?.[0]?.email ?? '-'}</p>
                                                            </td>
                                                            <td className="px-4 py-3">
                                                                <p className="font-bold text-slate-800">
                                                                    {b.hotel ? b.hotel.property_name : b.booking_type}
                                                                </p>
                                                                <p className="text-[11px] text-slate-500">
                                                                    {b.hotel ? b.hotel.room_name : 'Tiket Transportasi'}
                                                                </p>
                                                            </td>
                                                            <td className="px-4 py-3 space-y-1">
                                                                {b.payment_status === 'PAID' ? (
                                                                    <Badge className="bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-bold">
                                                                        Lunas
                                                                    </Badge>
                                                                ) : b.payment_status === 'WAITING_VERIFICATION' ? (
                                                                    <Badge className="bg-[#E8F6FF] text-[#0070BA] border border-sky-200 text-[10px] font-bold">
                                                                        Menunggu Validasi
                                                                    </Badge>
                                                                ) : b.payment_status === 'PROOF_REJECTED' ? (
                                                                    <Badge className="bg-rose-50 text-rose-800 border border-rose-200 text-[10px] font-bold">
                                                                        Bukti Ditolak
                                                                    </Badge>
                                                                ) : b.payment_status === 'REFUNDED' ? (
                                                                    <Badge className="bg-slate-100 text-slate-700 border border-slate-200 text-[10px] font-bold">
                                                                        Refunded
                                                                    </Badge>
                                                                ) : b.payment_status === 'CANCELLED' ? (
                                                                    <Badge className="bg-rose-50 text-rose-800 border border-rose-200 text-[10px] font-bold">
                                                                        Dihentikan
                                                                    </Badge>
                                                                ) : (
                                                                    <Badge className="bg-amber-50 text-amber-900 border border-amber-200 text-[10px] font-bold">
                                                                        Belum Bayar
                                                                    </Badge>
                                                                )}
                                                                {b.payment_proof_channel && (
                                                                    <p className="text-[10px] text-slate-500 max-w-[160px] truncate">
                                                                        {b.payment_proof_channel}
                                                                    </p>
                                                                )}
                                                                {b.ticket_email_status && (
                                                                    <p className="text-[10px] font-semibold text-emerald-700">
                                                                        {b.ticket_email_status === 'sent'
                                                                            ? 'QR terkirim ke Gmail'
                                                                            : b.ticket_email_status === 'logged'
                                                                              ? 'QR tercatat di mail log'
                                                                              : 'Email QR gagal kirim'}
                                                                    </p>
                                                                )}
                                                            </td>
                                                            <td className="px-4 py-3">
                                                                <Badge
                                                                    variant="outline"
                                                                    className={`text-[10px] font-bold ${
                                                                        b.booking_status === 'CANCELLED'
                                                                            ? 'border-rose-200 text-rose-800 bg-rose-50/50'
                                                                            : ''
                                                                    }`}
                                                                >
                                                                    {b.booking_status}
                                                                </Badge>
                                                            </td>
                                                            <td className="px-4 py-3 text-right font-black text-[#0070BA]">
                                                                {formatCurrency(b.total_sell_amount)}
                                                            </td>
                                                            <td className="px-4 py-3 text-right">
                                                                <div className="inline-flex flex-wrap items-center justify-end gap-1">
                                                                    {hasProof && (
                                                                        <Button
                                                                            type="button"
                                                                            variant={needsValidation ? 'default' : 'outline'}
                                                                            onClick={() => openPaymentValidation(b)}
                                                                            className={`min-h-[44px] px-3 rounded-lg font-bold text-[11px] inline-flex items-center gap-1 cursor-pointer ${
                                                                                needsValidation
                                                                                    ? 'bg-[#0070BA] hover:bg-[#005B99] text-white'
                                                                                    : 'border-slate-300 text-slate-700 hover:bg-slate-50'
                                                                            }`}
                                                                        >
                                                                            <FileCheck2 className="w-3.5 h-3.5" aria-hidden="true" />
                                                                            <span>{needsValidation ? 'Validasi Bukti' : 'Lihat Bukti'}</span>
                                                                        </Button>
                                                                    )}

                                                                    {isTicketReady && (
                                                                        <Button
                                                                            type="button"
                                                                            variant="outline"
                                                                            disabled={resendingTicketId === b.id}
                                                                            onClick={() => handleResendTicket(b.id)}
                                                                            aria-label={`Kirim e-ticket QR check-in ${b.partner_booking_id}`}
                                                                            className="min-h-[44px] px-3 rounded-lg border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-700 hover:text-white hover:border-emerald-700 font-bold text-[11px] inline-flex items-center gap-1 cursor-pointer"
                                                                        >
                                                                            <Send className="w-3.5 h-3.5" aria-hidden="true" />
                                                                            <span>{resendingTicketId === b.id ? '...' : 'Kirim QR'}</span>
                                                                        </Button>
                                                                    )}

                                                                    {canStopAbandoned && (
                                                                        <AlertDialog>
                                                                            <AlertDialogTrigger asChild>
                                                                                <Button
                                                                                    type="button"
                                                                                    variant="outline"
                                                                                    disabled={stoppingBookingId === b.id}
                                                                                    aria-label={`Hentikan pembayaran terlantar ${b.partner_booking_id}`}
                                                                                    className="h-9 px-2.5 rounded-lg border-rose-200 bg-rose-50 text-rose-800 hover:bg-rose-700 hover:text-white hover:border-rose-700 font-bold text-[11px] inline-flex items-center gap-1 cursor-pointer"
                                                                                >
                                                                                    <Ban className="w-3.5 h-3.5" aria-hidden="true" />
                                                                                    <span>{stoppingBookingId === b.id ? '...' : 'Hentikan'}</span>
                                                                                </Button>
                                                                            </AlertDialogTrigger>
                                                                            <AlertDialogContent className="bg-white rounded-2xl">
                                                                                <AlertDialogHeader>
                                                                                    <AlertDialogTitle className="font-black text-slate-900">
                                                                                        Hentikan Pembayaran {b.partner_booking_id}?
                                                                                    </AlertDialogTitle>
                                                                                    <AlertDialogDescription className="text-xs text-slate-600 leading-relaxed">
                                                                                        Tagihan akan dibatalkan di payment gateway, status pembayaran & pesanan diubah menjadi <span className="font-bold text-slate-800">CANCELLED</span>, dan alokasi kursi transportasi (jika ada) langsung dilepaskan.
                                                                                    </AlertDialogDescription>
                                                                                </AlertDialogHeader>
                                                                                <AlertDialogFooter>
                                                                                    <AlertDialogCancel className="h-11 rounded-xl text-xs font-bold">
                                                                                        Batal
                                                                                    </AlertDialogCancel>
                                                                                    <AlertDialogAction
                                                                                        onClick={() => handleStopSingleBooking(b.id)}
                                                                                        className="h-11 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs font-bold"
                                                                                    >
                                                                                        Ya, Hentikan Pembayaran
                                                                                    </AlertDialogAction>
                                                                                </AlertDialogFooter>
                                                                            </AlertDialogContent>
                                                                        </AlertDialog>
                                                                    )}

                                                                    <Button
                                                                        type="button"
                                                                        variant="ghost"
                                                                        onClick={() => handleStartEditBooking(b)}
                                                                        aria-label={`Edit transaksi ${b.partner_booking_id}`}
                                                                        className="h-9 w-9 p-0 text-[#0070BA] hover:bg-[#E8F6FF] cursor-pointer"
                                                                    >
                                                                        <Edit3 className="w-4 h-4" />
                                                                    </Button>

                                                                    <a
                                                                        href={`/bookings/${b.id}/pdf`}
                                                                        aria-label={`Unduh PDF transaksi ${b.partner_booking_id}`}
                                                                        className="inline-flex items-center justify-center h-9 px-2.5 rounded-lg bg-[#E8F6FF] text-[#0070BA] hover:bg-[#0070BA] hover:text-white font-bold text-[11px] transition-colors"
                                                                    >
                                                                        <Download className="w-3.5 h-3.5 mr-1" /> PDF
                                                                    </a>

                                                                    <AlertDialog>
                                                                        <AlertDialogTrigger asChild>
                                                                            <Button
                                                                                type="button"
                                                                                variant="ghost"
                                                                                aria-label={`Hapus transaksi ${b.partner_booking_id}`}
                                                                                className="h-9 w-9 p-0 text-rose-700 hover:bg-rose-50 cursor-pointer"
                                                                            >
                                                                                <Trash2 className="w-4 h-4" />
                                                                            </Button>
                                                                        </AlertDialogTrigger>
                                                                        <AlertDialogContent className="bg-white rounded-2xl">
                                                                            <AlertDialogHeader>
                                                                                <AlertDialogTitle className="font-black text-slate-900">
                                                                                    Hapus Transaksi {b.partner_booking_id}?
                                                                                </AlertDialogTitle>
                                                                                <AlertDialogDescription className="text-xs text-slate-600">
                                                                                    Catatan pesanan, detail tamu, dan alokasi kursinya akan dihapus permanen.
                                                                                </AlertDialogDescription>
                                                                            </AlertDialogHeader>
                                                                            <AlertDialogFooter>
                                                                                <AlertDialogCancel className="h-11 rounded-xl text-xs font-bold">
                                                                                    Batal
                                                                                </AlertDialogCancel>
                                                                                <AlertDialogAction
                                                                                    onClick={() => router.delete(`/admin/bookings/${b.id}`)}
                                                                                    className="h-11 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs font-bold"
                                                                                >
                                                                                    Hapus Transaksi
                                                                                </AlertDialogAction>
                                                                            </AlertDialogFooter>
                                                                        </AlertDialogContent>
                                                                    </AlertDialog>
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    );
                                                });
                                            })()}
                                        </tbody>
                                    </table>
                                </CardContent>
                            </Card>

                            {/* Edit Transaction Dialog */}
                            <Dialog open={!!editingBooking} onOpenChange={(open) => !open && setEditingBooking(null)}>
                                <DialogContent className="bg-white rounded-2xl max-w-md">
                                    <DialogHeader>
                                        <DialogTitle className="font-black text-slate-900">
                                            Edit Transaksi {editingBooking?.partner_booking_id}
                                        </DialogTitle>
                                    </DialogHeader>
                                    <form
                                        onSubmit={(e) => {
                                            e.preventDefault();
                                            if (!editingBooking) return;
                                            editBookingForm.patch(`/admin/bookings/${editingBooking.id}`, {
                                                onSuccess: () => setEditingBooking(null),
                                            });
                                        }}
                                        className="space-y-3.5 pt-1"
                                    >
                                        <div className="grid grid-cols-2 gap-3">
                                            <div>
                                                <Label htmlFor="edit_bk_status" className="text-xs font-bold">Status Booking</Label>
                                                <Select
                                                    value={editBookingForm.data.booking_status}
                                                    onValueChange={(val) => editBookingForm.setData('booking_status', val)}
                                                >
                                                    <SelectTrigger id="edit_bk_status" className="mt-1 h-11">
                                                        <SelectValue />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="PENDING">PENDING</SelectItem>
                                                        <SelectItem value="BOOKED">BOOKED</SelectItem>
                                                        <SelectItem value="ISSUED">ISSUED (Terbit)</SelectItem>
                                                        <SelectItem value="CANCELLED">CANCELLED</SelectItem>
                                                        <SelectItem value="FAILED">FAILED</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                            <div>
                                                <Label htmlFor="edit_bk_pay" className="text-xs font-bold">Status Pembayaran</Label>
                                                <Select
                                                    value={editBookingForm.data.payment_status}
                                                    onValueChange={(val) => editBookingForm.setData('payment_status', val)}
                                                >
                                                    <SelectTrigger id="edit_bk_pay" className="mt-1 h-11">
                                                        <SelectValue />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="UNPAID">UNPAID</SelectItem>
                                                        <SelectItem value="WAITING_VERIFICATION">WAITING_VERIFICATION</SelectItem>
                                                        <SelectItem value="PROOF_REJECTED">PROOF_REJECTED</SelectItem>
                                                        <SelectItem value="PAID">PAID (Lunas)</SelectItem>
                                                        <SelectItem value="REFUNDED">REFUNDED</SelectItem>
                                                        <SelectItem value="CANCELLED">CANCELLED</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-2 gap-3">
                                            <div>
                                                <Label htmlFor="edit_bk_amount" className="text-xs font-bold">Nominal (IDR)</Label>
                                                <Input
                                                    id="edit_bk_amount"
                                                    type="number"
                                                    min={50000}
                                                    required
                                                    value={editBookingForm.data.total_sell_amount}
                                                    onChange={(e) => editBookingForm.setData('total_sell_amount', Number(e.target.value))}
                                                    className="mt-1 h-11"
                                                />
                                            </div>
                                            <div>
                                                <Label htmlFor="edit_bk_itn" className="text-xs font-bold">Nomor Itinerary</Label>
                                                <Input
                                                    id="edit_bk_itn"
                                                    value={editBookingForm.data.itinerary_id}
                                                    onChange={(e) => editBookingForm.setData('itinerary_id', e.target.value)}
                                                    placeholder="Otomatis jika ISSUED"
                                                    className="mt-1 h-11 font-mono"
                                                />
                                            </div>
                                        </div>

                                        <div>
                                            <Label htmlFor="edit_bk_note" className="text-xs font-bold">Catatan Transaksi</Label>
                                            <Textarea
                                                id="edit_bk_note"
                                                value={editBookingForm.data.special_request}
                                                onChange={(e) => editBookingForm.setData('special_request', e.target.value)}
                                                className="mt-1"
                                            />
                                        </div>

                                        <DialogFooter>
                                            <Button
                                                type="submit"
                                                disabled={editBookingForm.processing}
                                                className="w-full h-11 bg-[#0070BA] hover:bg-[#005B99] text-white font-bold cursor-pointer"
                                            >
                                                {editBookingForm.processing ? 'Memperbarui...' : 'Simpan Perubahan'}
                                            </Button>
                                        </DialogFooter>
                                    </form>
                                </DialogContent>
                            </Dialog>

                            {/* Payment Proof Validation Modal */}
                            <Dialog
                                open={!!validatingBooking}
                                onOpenChange={(open) => {
                                    if (!open) {
                                        setValidatingBooking(null);
                                        setShowRejectInput(false);
                                        rejectProofForm.reset();
                                        rejectProofForm.clearErrors();
                                    }
                                }}
                            >
                                <DialogContent className="bg-white rounded-2xl max-w-xl max-h-[90vh] overflow-y-auto">
                                    <DialogHeader>
                                        <DialogTitle className="font-black text-slate-900 flex items-center gap-2">
                                            <FileCheck2 className="w-5 h-5 text-[#0070BA]" aria-hidden="true" />
                                            Validasi Bukti Pembayaran {validatingBooking?.partner_booking_id}
                                        </DialogTitle>
                                        <DialogDescription className="text-xs text-slate-600">
                                            Periksa kesesuaian nominal dan bukti pembayaran Midtrans Snap sebelum menerbitkan E-Ticket dan mengirim QR Check-In ke Gmail pendaftar.
                                        </DialogDescription>
                                    </DialogHeader>

                                    {validatingBooking && (
                                        <div className="space-y-4 pt-1">
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs rounded-xl bg-slate-50 border border-slate-200 p-3.5">
                                                <div>
                                                    <p className="text-[11px] text-slate-500 font-semibold">Pemesan &amp; Gmail Penerima QR</p>
                                                    <p className="font-bold text-slate-900">
                                                        {validatingBooking.user?.name ?? 'Tamu'}
                                                    </p>
                                                    <p className="text-[11px] text-[#0070BA] font-semibold break-all">
                                                        {validatingBooking.user?.email ?? validatingBooking.guests?.[0]?.email ?? '-'}
                                                    </p>
                                                </div>
                                                <div>
                                                    <p className="text-[11px] text-slate-500 font-semibold">Nominal Tagihan &amp; Metode</p>
                                                    <p className="font-black text-[#0070BA] text-sm">
                                                        {formatCurrency(validatingBooking.total_sell_amount)}
                                                    </p>
                                                    <p className="text-[11px] text-slate-700 font-medium">
                                                        {validatingBooking.payment_proof_channel || 'Midtrans Snap'}
                                                    </p>
                                                </div>
                                                <div>
                                                    <p className="text-[11px] text-slate-500 font-semibold">Nama Pengirim</p>
                                                    <p className="font-semibold text-slate-800">
                                                        {validatingBooking.payment_proof_payer_name || '-'}
                                                    </p>
                                                </div>
                                                <div>
                                                    <p className="text-[11px] text-slate-500 font-semibold">Catatan Pengirim</p>
                                                    <p className="text-slate-700">
                                                        {validatingBooking.payment_proof_note || 'Tidak ada catatan'}
                                                    </p>
                                                </div>
                                            </div>

                                            {/* Proof File Viewer */}
                                            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-2">
                                                <div className="flex items-center justify-between gap-2">
                                                    <span className="text-xs font-bold text-slate-800">Lampiran Bukti Pembayaran</span>
                                                    <a
                                                        href={`/admin/bookings/${validatingBooking.id}/proof`}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="inline-flex items-center gap-1 text-xs font-bold text-[#0070BA] hover:underline"
                                                    >
                                                        <span>Buka Penuh</span>
                                                        <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                                                    </a>
                                                </div>

                                                {validatingBooking.payment_proof_path?.toLowerCase().endsWith('.pdf') ? (
                                                    <iframe
                                                        src={`/admin/bookings/${validatingBooking.id}/proof`}
                                                        title={`Bukti PDF ${validatingBooking.partner_booking_id}`}
                                                        className="w-full h-72 rounded-lg border border-slate-200 bg-white"
                                                    />
                                                ) : (
                                                    <div className="rounded-lg border border-slate-200 bg-white p-2 flex justify-center">
                                                        <img
                                                            src={`/admin/bookings/${validatingBooking.id}/proof`}
                                                            alt={`Bukti pembayaran ${validatingBooking.partner_booking_id}`}
                                                            className="max-h-72 w-auto object-contain rounded"
                                                        />
                                                    </div>
                                                )}
                                            </div>

                                            {validatingBooking.payment_status === 'PROOF_REJECTED' && validatingBooking.payment_rejection_reason && (
                                                <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-900">
                                                    <strong>Alasan Penolakan Terakhir:</strong> {validatingBooking.payment_rejection_reason}
                                                </div>
                                            )}

                                            {showRejectInput ? (
                                                <form onSubmit={handleRejectPayment} className="space-y-3 rounded-xl border border-rose-200 bg-rose-50/60 p-3.5">
                                                    <div>
                                                        <Label htmlFor="proof_rejection_reason" className="text-xs font-bold text-rose-900">
                                                            Alasan Penolakan Bukti Pembayaran <span className="text-rose-700">*</span>
                                                        </Label>
                                                        <Textarea
                                                            id="proof_rejection_reason"
                                                            required
                                                            minLength={5}
                                                            maxLength={500}
                                                            rows={3}
                                                            value={rejectProofForm.data.rejection_reason}
                                                            onChange={(e) => rejectProofForm.setData('rejection_reason', e.target.value)}
                                                            placeholder="Contoh: Nominal transfer kurang Rp 50.000 atau gambar buram."
                                                            className="mt-1.5 bg-white text-xs"
                                                        />
                                                        {rejectProofForm.errors.rejection_reason && (
                                                            <p className="text-[11px] font-semibold text-rose-700 mt-1">
                                                                {rejectProofForm.errors.rejection_reason}
                                                            </p>
                                                        )}
                                                    </div>
                                                    <div className="flex flex-wrap items-center justify-end gap-2">
                                                        <Button
                                                            type="button"
                                                            variant="outline"
                                                            onClick={() => setShowRejectInput(false)}
                                                            className="min-h-[44px] rounded-xl text-xs font-bold cursor-pointer"
                                                        >
                                                            Kembali
                                                        </Button>
                                                        <Button
                                                            type="submit"
                                                            disabled={rejectProofForm.processing || rejectProofForm.data.rejection_reason.trim().length < 5}
                                                            className="min-h-[44px] rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                                                        >
                                                            {rejectProofForm.processing ? 'Menolak...' : 'Konfirmasi Tolak Bukti'}
                                                        </Button>
                                                    </div>
                                                </form>
                                            ) : (
                                                <DialogFooter className="flex-col sm:flex-row gap-2 pt-1">
                                                    {validatingBooking.payment_status !== 'PAID' && (
                                                        <Button
                                                            type="button"
                                                            variant="outline"
                                                            onClick={() => setShowRejectInput(true)}
                                                            className="min-h-[44px] rounded-xl border-rose-300 text-rose-800 hover:bg-rose-50 text-xs font-bold cursor-pointer"
                                                        >
                                                            Tolak Bukti
                                                        </Button>
                                                    )}

                                                    {validatingBooking.payment_status !== 'PAID' ? (
                                                        <Button
                                                            type="button"
                                                            disabled={approvingBookingId === validatingBooking.id}
                                                            onClick={() => handleApprovePayment(validatingBooking.id)}
                                                            className="min-h-[44px] rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold cursor-pointer inline-flex items-center justify-center gap-1.5"
                                                        >
                                                            <MailCheck className="w-4 h-4" aria-hidden="true" />
                                                            <span>
                                                                {approvingBookingId === validatingBooking.id
                                                                    ? 'Memvalidasi & Mengirim QR...'
                                                                    : 'Setujui & Kirim E-Ticket QR'}
                                                            </span>
                                                        </Button>
                                                    ) : (
                                                        <Button
                                                            type="button"
                                                            disabled={resendingTicketId === validatingBooking.id}
                                                            onClick={() => handleResendTicket(validatingBooking.id)}
                                                            className="min-h-[44px] rounded-xl bg-[#0070BA] hover:bg-[#005B99] text-white text-xs font-bold cursor-pointer inline-flex items-center justify-center gap-1.5"
                                                        >
                                                            <Send className="w-4 h-4" aria-hidden="true" />
                                                            <span>
                                                                {resendingTicketId === validatingBooking.id
                                                                    ? 'Mengirim...'
                                                                    : 'Kirim Ulang E-Ticket QR ke Gmail'}
                                                            </span>
                                                        </Button>
                                                    )}
                                                </DialogFooter>
                                            )}
                                        </div>
                                    )}
                                </DialogContent>
                            </Dialog>
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
}
