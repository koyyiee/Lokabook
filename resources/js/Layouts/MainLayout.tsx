import React, { useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import { PageProps } from '@/types';
import ApplicationLogo from '@/components/ApplicationLogo';
import LiveChatWidget from '@/components/LiveChatWidget';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { usePwaInstall } from '@/hooks/usePwaInstall';
import {
    ArrowUp,
    Menu,
    LogOut,
    ChevronDown,
    Download,
    CheckCircle2,
    Share,
    PlusSquare,
    Smartphone,
} from 'lucide-react';

interface MainLayoutProps {
    children: React.ReactNode;
    activeNav?: 'hotel' | 'flight' | 'train' | 'whoosh' | 'bookings' | 'passengers';
}

export default function MainLayout({ children, activeNav }: MainLayoutProps) {
    const { auth } = usePage<PageProps>().props;
    const user = auth?.user;
    const [mobileOpen, setMobileOpen] = useState(false);
    const { canInstallNatively, isInstalled, installApp } = usePwaInstall();
    const [installGuideOpen, setInstallGuideOpen] = useState<
        false | 'ios' | 'manual' | 'insecure'
    >(false);

    const handleInstallClick = async () => {
        const outcome = await installApp();
        if (outcome === 'ios' || outcome === 'manual' || outcome === 'insecure') {
            setInstallGuideOpen(outcome);
        }
    };

    return (
        <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800 antialiased selection:bg-[#0194F3]/20 selection:text-[#0194F3]">
            {/* Main Navbar */}
            <header className="sticky top-0 z-50 bg-white border-b border-slate-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16">
                        {/* Brand & Main Category Links */}
                        <div className="flex items-center gap-8">
                            <Link href="/" className="flex items-center gap-2">
                                <ApplicationLogo className="w-8 h-8 shrink-0" />
                                <span className="text-xl font-black tracking-tight text-slate-900">
                                    LokaBook
                                </span>
                            </Link>
                        </div>

                        {/* Right Utility Navigation */}
                        <div className="hidden md:flex items-center space-x-2.5">
                            {user?.role === 'ADMIN' && (
                                <Link
                                    href="/admin/dashboard"
                                    className="px-3 min-h-[44px] text-xs font-bold text-white bg-[#0070BA] hover:bg-[#005B99] rounded-xl transition-colors flex items-center gap-1.5 shadow-2xs"
                                >
                                    Panel Admin
                                </Link>
                            )}
                            <Link
                                href="/partners"
                                className="px-3 min-h-[44px] text-xs font-bold text-slate-700 hover:text-[#0070BA] rounded-xl hover:bg-slate-100 transition-colors flex items-center gap-1.5"
                            >
                                <span className="w-2 h-2 rounded-full bg-emerald-600"></span>
                                Loka Partners
                            </Link>
                            <Link
                                href="/bookings"
                                className={`px-3.5 min-h-[44px] flex items-center text-xs font-semibold rounded-xl border transition-colors ${
                                    activeNav === 'bookings'
                                        ? 'border-[#0070BA] text-[#0070BA] bg-[#E8F6FF]'
                                        : 'border-slate-200 text-slate-700 hover:bg-slate-100'
                                }`}
                            >
                                Cek Pesanan
                            </Link>

                            {user ? (
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <button className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-full border border-slate-200 bg-white hover:bg-slate-50 transition-colors">
                                            <div className="w-6 h-6 rounded-full bg-[#E8F6FF] text-[#0194F3] font-bold text-xs flex items-center justify-center">
                                                {user.name.charAt(0).toUpperCase()}
                                            </div>
                                            <span className="text-xs font-semibold text-slate-800 max-w-[120px] truncate">
                                                {user.name}
                                            </span>
                                            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                                        </button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end" className="w-52 p-1.5">
                                        <DropdownMenuLabel className="font-normal px-2 py-1.5">
                                            <p className="text-xs font-bold text-slate-900 leading-tight">{user.name}</p>
                                            <p className="text-[11px] text-slate-500 truncate mt-0.5">{user.email}</p>
                                            <p className="text-[11px] font-semibold text-[#0194F3] mt-1">
                                                Saldo Poin: {user.loyalty_points ?? 0}
                                            </p>
                                        </DropdownMenuLabel>
                                        <DropdownMenuSeparator />
                                        {user.role === 'ADMIN' && (
                                            <DropdownMenuItem asChild>
                                                <Link href="/admin/dashboard" className="text-xs font-bold text-[#0070BA] cursor-pointer">
                                                    Dashboard Admin
                                                </Link>
                                            </DropdownMenuItem>
                                        )}
                                        <DropdownMenuItem asChild>
                                            <Link href="/bookings" className="text-xs cursor-pointer">
                                                Pesanan Saya
                                            </Link>
                                        </DropdownMenuItem>
                                        <DropdownMenuItem asChild>
                                            <Link href="/saved-passengers" className="text-xs cursor-pointer">
                                                Daftar Penumpang
                                            </Link>
                                        </DropdownMenuItem>
                                        <DropdownMenuItem asChild>
                                            <Link href="/profile" className="text-xs cursor-pointer">
                                                Pengaturan Akun
                                            </Link>
                                        </DropdownMenuItem>
                                        <DropdownMenuSeparator />
                                        <DropdownMenuItem asChild>
                                            <Link
                                                href="/logout"
                                                method="post"
                                                as="button"
                                                className="w-full text-xs text-rose-600 cursor-pointer flex items-center gap-2"
                                            >
                                                <LogOut className="w-3.5 h-3.5" />
                                                <span>Keluar</span>
                                            </Link>
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            ) : (
                                <div className="flex items-center space-x-2">
                                    <Button variant="ghost" size="sm" asChild className="text-xs font-semibold text-slate-700">
                                        <Link href="/login">Masuk</Link>
                                    </Button>
                                    <Button
                                        size="sm"
                                        asChild
                                        className="text-xs font-semibold bg-[#0194F3] hover:bg-[#007ecc] text-white"
                                    >
                                        <Link href="/register">Daftar</Link>
                                    </Button>
                                </div>
                            )}

                            {!isInstalled && (
                                <>
                                    <div className="h-5 w-px bg-slate-200 mx-0.5" aria-hidden="true" />
                                    <button
                                        type="button"
                                        onClick={() => void handleInstallClick()}
                                        title={
                                            canInstallNatively
                                                ? 'Install aplikasi LokaBook ke perangkat Anda'
                                                : 'Unduh Aplikasi LokaBook (PWA)'
                                        }
                                        className="px-3.5 min-h-[44px] text-xs font-bold text-[#0070BA] bg-[#E8F6FF] hover:bg-[#d6eeff] border border-sky-200 rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070BA]"
                                    >
                                        <Download className="w-3.5 h-3.5 shrink-0" />
                                        <span>Unduh Aplikasi</span>
                                    </button>
                                </>
                            )}
                        </div>

                        {/* Mobile Top-Right Actions (App Download + Hamburger) */}
                        <div className="flex md:hidden items-center gap-1.5">
                            {!isInstalled && (
                                <button
                                    type="button"
                                    onClick={() => void handleInstallClick()}
                                    aria-label="Unduh Aplikasi LokaBook"
                                    className="px-2.5 h-9 rounded-lg bg-[#E8F6FF] text-[#0070BA] border border-sky-200 text-xs font-bold flex items-center gap-1 cursor-pointer"
                                >
                                    <Download className="w-3.5 h-3.5 shrink-0" />
                                    <span>Aplikasi</span>
                                </button>
                            )}
                            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
                                <SheetTrigger asChild>
                                    <Button variant="ghost" size="icon" className="h-9 w-9">
                                        <Menu className="w-5 h-5 text-slate-700" />
                                    </Button>
                                </SheetTrigger>
                                <SheetContent side="right" className="w-[280px] p-0 flex flex-col">
                                    <SheetHeader className="p-4 border-b border-slate-100">
                                        <SheetTitle className="text-left font-black text-slate-900 flex items-center gap-2">
                                            <ApplicationLogo className="w-6 h-6 shrink-0" />
                                            <span>Loka<span className="text-[#0194F3]">Book</span></span>
                                        </SheetTitle>
                                    </SheetHeader>

                                    <div className="p-4 flex-1 space-y-4">
                                        {user ? (
                                            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                                                <p className="font-bold text-sm text-slate-900">{user.name}</p>
                                                <p className="text-xs text-slate-500">{user.email}</p>
                                                <p className="text-xs font-semibold text-[#0194F3] mt-1">
                                                    Poin: {user.loyalty_points ?? 0}
                                                </p>
                                            </div>
                                        ) : (
                                            <div className="grid grid-cols-2 gap-2">
                                                <Button variant="outline" asChild size="sm">
                                                    <Link href="/login" onClick={() => setMobileOpen(false)}>Masuk</Link>
                                                </Button>
                                                <Button asChild size="sm" className="bg-[#0194F3] hover:bg-[#007ecc] text-white">
                                                    <Link href="/register" onClick={() => setMobileOpen(false)}>Daftar</Link>
                                                </Button>
                                            </div>
                                        )}

                                        <nav className="space-y-1">
                                            <Link
                                                href="/"
                                                onClick={() => setMobileOpen(false)}
                                                className="block px-3 py-2 rounded-lg text-sm font-semibold text-slate-700 hover:bg-slate-100"
                                            >
                                                Hotel
                                            </Link>
                                            <Link
                                                href="/transports?type=FLIGHT"
                                                onClick={() => setMobileOpen(false)}
                                                className="block px-3 py-2 rounded-lg text-sm font-semibold text-slate-700 hover:bg-slate-100"
                                            >
                                                Tiket Pesawat
                                            </Link>
                                            <Link
                                                href="/transports?type=TRAIN"
                                                onClick={() => setMobileOpen(false)}
                                                className="block px-3 py-2 rounded-lg text-sm font-semibold text-slate-700 hover:bg-slate-100"
                                            >
                                                Tiket Kereta
                                            </Link>
                                            <Link
                                                href="/transports?type=WHOOSH"
                                                onClick={() => setMobileOpen(false)}
                                                className="block px-3 py-2 rounded-lg text-sm font-semibold text-[#FF5E1F] hover:bg-amber-50"
                                            >
                                                Kereta Cepat Whoosh
                                            </Link>
                                            <Link
                                                href="/partners"
                                                onClick={() => setMobileOpen(false)}
                                                className="block px-3 py-2.5 rounded-lg text-sm font-semibold text-slate-700 hover:bg-slate-100"
                                            >
                                                Loka Partners
                                            </Link>
                                            {user?.role === 'ADMIN' && (
                                                <Link
                                                    href="/admin/dashboard"
                                                    onClick={() => setMobileOpen(false)}
                                                    className="block px-3 py-2.5 rounded-lg text-sm font-bold text-[#0070BA] bg-[#E8F6FF]"
                                                >
                                                    Dashboard Admin
                                                </Link>
                                            )}
                                            <Link
                                                href="/bookings"
                                                onClick={() => setMobileOpen(false)}
                                                className="block px-3 py-2.5 rounded-lg text-sm font-semibold text-slate-700 hover:bg-slate-100"
                                            >
                                                Cek Pesanan
                                            </Link>
                                            {!isInstalled && (
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setMobileOpen(false);
                                                        void handleInstallClick();
                                                    }}
                                                    className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-bold text-[#0070BA] bg-[#E8F6FF] hover:bg-[#d6eeff] flex items-center gap-2 transition-colors cursor-pointer"
                                                >
                                                    <Download className="w-4 h-4 shrink-0" />
                                                    <span>Download Aplikasi LokaBook</span>
                                                </button>
                                            )}
                                            {user && (
                                                <>
                                                    <Link
                                                        href="/saved-passengers"
                                                        onClick={() => setMobileOpen(false)}
                                                        className="block px-3 py-2 rounded-lg text-sm font-semibold text-slate-700 hover:bg-slate-100"
                                                    >
                                                        Daftar Penumpang
                                                    </Link>
                                                    <Link
                                                        href="/profile"
                                                        onClick={() => setMobileOpen(false)}
                                                        className="block px-3 py-2 rounded-lg text-sm font-semibold text-slate-700 hover:bg-slate-100"
                                                    >
                                                        Pengaturan Akun
                                                    </Link>
                                                    <Link
                                                        href="/logout"
                                                        method="post"
                                                        as="button"
                                                        onClick={() => setMobileOpen(false)}
                                                        className="w-full text-left px-3 py-2 rounded-lg text-sm font-semibold text-rose-600 hover:bg-rose-50"
                                                    >
                                                        Keluar
                                                    </Link>
                                                </>
                                            )}
                                        </nav>
                                    </div>
                                </SheetContent>
                            </Sheet>
                        </div>
                    </div>
                </div>
            </header>

            {/* Administrator Read-Only Storefront Notice */}
            {user?.role === 'ADMIN' && (
                <div className="bg-[#0A193C] text-white border-b border-blue-900/60">
                    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                        <p className="font-medium text-sky-100">
                            <strong className="text-white">Mode Pratinjau Administrator:</strong> Akun admin hanya dapat melihat katalog dan mengelola data di Panel Admin (tidak dapat memesan).
                        </p>
                        <Link
                            href="/admin/dashboard"
                            className="inline-flex items-center justify-center px-3 py-1.5 rounded-lg bg-[#0070BA] hover:bg-[#005B99] text-white font-bold text-[11px] whitespace-nowrap shrink-0 transition-colors"
                        >
                            Kembali ke Panel Admin
                        </Link>
                    </div>
                </div>
            )}

            {/* Main Surface */}
            <main className="flex-1">{children}</main>

            {/* Rich Dark Navy-Blue Footer inspired by modern OTA layout */}
            <footer className="relative bg-[#0B3278] text-white mt-16 overflow-hidden">
                {/* Subtle Geometric Circular Arc Decoration on bottom right */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-24 -bottom-28 w-[340px] h-[340px] rounded-full border-[44px] border-white/[0.06]"
                />

                <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-10">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-8">
                        {/* Column 1 (Left): Brand Intro LokaBook */}
                        <div className="lg:col-span-3 space-y-4">
                            <div className="flex items-center gap-3">
                                <div className="w-11 h-11 rounded-xl bg-white shadow-sm flex items-center justify-center p-2 shrink-0">
                                    <ApplicationLogo className="w-full h-full" />
                                </div>
                                <div>
                                    <div className="flex items-baseline leading-none">
                                        <span className="text-2xl font-black tracking-tight text-white">
                                            LokaBook
                                        </span>
                                        <span
                                            className="inline-block w-1.5 h-1.5 bg-[#FF5E1F] ml-1"
                                            aria-hidden="true"
                                        />
                                    </div>
                                    <p className="text-[10px] font-bold tracking-[0.12em] uppercase text-sky-200 mt-1.5 leading-snug">
                                        Platform Pemesanan Hotel &amp; Perjalanan
                                    </p>
                                </div>
                            </div>
                            <p className="text-xs sm:text-sm text-sky-100/90 leading-relaxed max-w-sm">
                                Platform reservasi akomodasi dan tiket transportasi berbasis ketersediaan nyata. Memastikan setiap pemesanan kamar, pilihan kursi, dan transaksi Anda terkonfirmasi akurat, aman, dan terdokumentasi rapi.
                            </p>
                        </div>

                        {/* Column 2: Tentang LokaBook & Akses Akun */}
                        <div className="lg:col-span-2 space-y-6">
                            <div className="space-y-4">
                                <h3 className="text-sm font-extrabold tracking-wide text-white">
                                    Tentang LokaBook
                                </h3>
                                <ul className="space-y-2.5 text-xs sm:text-sm text-sky-100/90">
                                    <li>
                                        <Link href="/" className="hover:text-white hover:underline transition-colors">
                                            Beranda & Pencarian
                                        </Link>
                                    </li>
                                    <li>
                                        <Link href="/hotels" className="hover:text-white hover:underline transition-colors">
                                            Hotel & Penginapan
                                        </Link>
                                    </li>
                                    <li>
                                        <Link href="/bookings" className="hover:text-white hover:underline transition-colors">
                                            Cek Pesanan Saya
                                        </Link>
                                    </li>
                                    <li>
                                        <Link href="/saved-passengers" className="hover:text-white hover:underline transition-colors">
                                            Daftar Penumpang Tersimpan
                                        </Link>
                                    </li>
                                </ul>
                            </div>

                            <div className="space-y-3">
                                <h3 className="text-sm font-extrabold tracking-wide text-white">
                                    Akses Akun
                                </h3>
                                <ul className="space-y-2 text-xs sm:text-sm text-sky-100/90">
                                    <li>
                                        <Link href="/login" className="hover:text-white hover:underline transition-colors">
                                            Masuk Pengguna
                                        </Link>
                                    </li>
                                    <li>
                                        <Link href="/register" className="hover:text-white hover:underline transition-colors">
                                            Daftar Akun Baru
                                        </Link>
                                    </li>
                                </ul>
                            </div>
                        </div>

                        {/* Column 3: Layanan Transportasi */}
                        <div className="lg:col-span-2 space-y-4">
                            <h3 className="text-sm font-extrabold tracking-wide text-white">
                                Layanan Perjalanan
                            </h3>
                            <ul className="space-y-2.5 text-xs sm:text-sm text-sky-100/90">
                                <li>
                                    <Link href="/transports?type=FLIGHT" className="hover:text-white hover:underline transition-colors">
                                        Tiket Pesawat Domestik
                                    </Link>
                                </li>
                                <li>
                                    <Link href="/transports?type=TRAIN" className="hover:text-white hover:underline transition-colors">
                                        Tiket Kereta Api KAI
                                    </Link>
                                </li>
                                <li>
                                    <Link href="/transports?type=WHOOSH" className="hover:text-white hover:underline transition-colors">
                                        Kereta Cepat Whoosh
                                    </Link>
                                </li>
                                <li>
                                    <Link href="/transports?type=BUS" className="hover:text-white hover:underline transition-colors">
                                        Tiket Bus & Travel
                                    </Link>
                                </li>
                                <li>
                                    <Link href="/transports?type=SHUTTLE" className="hover:text-white hover:underline transition-colors">
                                        Antar Jemput Bandara
                                    </Link>
                                </li>
                                <li>
                                    <Link href="/transports?type=CAR" className="hover:text-white hover:underline transition-colors">
                                        Rental Mobil Harian
                                    </Link>
                                </li>
                            </ul>
                        </div>

                        {/* Column 4: Hubungi Kami */}
                        <div className="lg:col-span-2 space-y-4">
                            <h3 className="text-sm font-extrabold tracking-wide text-white">
                                Hubungi Kami
                            </h3>
                            <ul className="space-y-2.5 text-xs sm:text-sm text-sky-100/90">
                                <li>
                                    <Link
                                        href="/hubungi-kami"
                                        className="hover:text-white hover:underline transition-colors font-semibold text-white"
                                    >
                                        Cara Hubungi Kami
                                    </Link>
                                </li>
                                <li>
                                    <button
                                        type="button"
                                        onClick={() => window.dispatchEvent(new Event('lokabook:open-chat'))}
                                        className="hover:text-white hover:underline transition-colors text-left cursor-pointer"
                                    >
                                        Live Chat Loka Service
                                    </button>
                                </li>
                            </ul>
                        </div>

                        {/* Column 5 (Right): Partner Pembayaran, Download Aplikasi & Back-to-top */}
                        <div className="lg:col-span-3 space-y-6 flex flex-col justify-between">
                            <div className="space-y-6">
                                <div className="space-y-3">
                                    <h3 className="text-sm font-extrabold tracking-wide text-white">
                                        Partner Pembayaran
                                    </h3>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="px-3 py-1.5 rounded-md bg-white text-[#0B3278] font-black text-xs shadow-xs">
                                            Midtrans
                                        </span>
                                        <span className="px-3 py-1.5 rounded-md bg-white text-red-700 font-black text-xs shadow-xs">
                                            QRIS
                                        </span>
                                        <span className="px-3 py-1.5 rounded-md bg-white text-[#1434CB] font-black text-xs tracking-wider shadow-xs">
                                            VISA
                                        </span>
                                        <span className="px-3 py-1.5 rounded-md bg-white text-slate-900 font-extrabold text-xs inline-flex items-center gap-1 shadow-xs">
                                            <span className="w-2.5 h-2.5 rounded-full bg-red-600 inline-block" />
                                            <span className="w-2.5 h-2.5 rounded-full bg-amber-500 -ml-1.5 inline-block" />
                                            <span>Mastercard</span>
                                        </span>
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    <h3 className="text-sm font-extrabold tracking-wide text-white">
                                        Download Aplikasi
                                    </h3>
                                    {isInstalled ? (
                                        <div className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl bg-white/15 border border-white/20 text-white">
                                            <CheckCircle2 className="w-5 h-5 text-emerald-300 shrink-0" />
                                            <div>
                                                <p className="text-xs font-extrabold leading-tight">
                                                    Aplikasi Terpasang
                                                </p>
                                                <p className="text-[11px] text-sky-100/90 mt-0.5">
                                                    LokaBook berjalan dalam mode aplikasi.
                                                </p>
                                            </div>
                                        </div>
                                    ) : (
                                        <button
                                            type="button"
                                            onClick={() => void handleInstallClick()}
                                            className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-white text-[#0B3278] hover:bg-sky-50 transition-colors shadow-sm cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white text-left"
                                        >
                                            <div className="flex items-center gap-2.5 min-w-0">
                                                <span className="w-9 h-9 rounded-lg bg-[#E8F6FF] flex items-center justify-center shrink-0">
                                                    <ApplicationLogo className="w-5 h-5" />
                                                </span>
                                                <div className="min-w-0">
                                                    <p className="text-xs font-black text-[#0B3278] leading-tight">
                                                        Install LokaBook App
                                                    </p>
                                                    <p className="text-[11px] text-slate-600 truncate mt-0.5">
                                                        Simpan ke HP &amp; Desktop (PWA)
                                                    </p>
                                                </div>
                                            </div>
                                            <Download className="w-4 h-4 text-[#0070BA] shrink-0" />
                                        </button>
                                    )}
                                </div>
                            </div>

                            <div className="pt-2 flex flex-wrap items-center gap-3">
                                <button
                                    type="button"
                                    onClick={() => {
                                        window.scrollTo({ top: 0, behavior: 'smooth' });
                                        document.documentElement.scrollTo?.({ top: 0, behavior: 'smooth' });
                                        document.body.scrollTo?.({ top: 0, behavior: 'smooth' });
                                    }}
                                    aria-label="Kembali ke bagian atas halaman"
                                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white text-xs font-bold shadow-sm transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                                >
                                    <ArrowUp className="w-4 h-4 shrink-0" />
                                    <span>Kembali ke atas</span>
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Bottom Copyright Divider (extra right padding on mobile/tablet avoids fixed LiveChat button overlap) */}
                    <div className="mt-10 pt-6 pb-8 sm:pb-0 border-t border-white/15 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-sky-100/90 sm:pr-16">
                        <p>
                            &copy; 2026 LokaBook Indonesia. Seluruh hak cipta dilindungi.
                        </p>
                        <p className="text-sky-200/90">
                            Pemesanan Hotel &amp; Transportasi Resmi Seluruh Indonesia
                        </p>
                    </div>
                </div>
            </footer>

            {/* Device-Specific PWA Install Instruction Dialog */}
            <Dialog
                open={Boolean(installGuideOpen)}
                onOpenChange={(open) => {
                    if (!open) setInstallGuideOpen(false);
                }}
            >
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <div className="flex items-center gap-3 mb-1">
                            <div className="w-11 h-11 rounded-xl bg-[#E8F6FF] border border-sky-100 flex items-center justify-center shrink-0">
                                <ApplicationLogo className="w-6 h-6" />
                            </div>
                            <div>
                                <DialogTitle className="text-base font-black text-slate-900">
                                    Install Aplikasi LokaBook
                                </DialogTitle>
                                <DialogDescription className="text-xs text-slate-600">
                                    Pasang LokaBook sebagai aplikasi tanpa lewat Play Store / App Store.
                                </DialogDescription>
                            </div>
                        </div>
                    </DialogHeader>

                    {installGuideOpen === 'ios' && (
                        <ol className="space-y-3 text-sm text-slate-700 pt-2">
                            <li className="flex items-start gap-2.5">
                                <span className="w-6 h-6 rounded-full bg-[#E8F6FF] text-[#0070BA] font-bold text-xs flex items-center justify-center shrink-0">
                                    1
                                </span>
                                <span>
                                    Pastikan halaman ini dibuka menggunakan browser <strong>Safari</strong>.
                                </span>
                            </li>
                            <li className="flex items-start gap-2.5">
                                <span className="w-6 h-6 rounded-full bg-[#E8F6FF] text-[#0070BA] font-bold text-xs flex items-center justify-center shrink-0">
                                    2
                                </span>
                                <span className="flex items-center flex-wrap gap-1">
                                    Ketuk ikon <Share className="w-4 h-4 text-[#0070BA] inline" /> <strong>Bagikan (Share)</strong> di bilah browser.
                                </span>
                            </li>
                            <li className="flex items-start gap-2.5">
                                <span className="w-6 h-6 rounded-full bg-[#E8F6FF] text-[#0070BA] font-bold text-xs flex items-center justify-center shrink-0">
                                    3
                                </span>
                                <span className="flex items-center flex-wrap gap-1">
                                    Pilih <PlusSquare className="w-4 h-4 text-[#0070BA] inline" /> <strong>Tambah ke Layar Utama</strong>, lalu ketuk <strong>Tambah</strong>.
                                </span>
                            </li>
                        </ol>
                    )}

                    {installGuideOpen === 'manual' && (
                        <div className="space-y-3 text-sm text-slate-700 pt-2">
                            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                                <p className="font-bold text-xs text-slate-900 flex items-center gap-1.5">
                                    <Smartphone className="w-4 h-4 text-[#0070BA]" />
                                    <span>Chrome / Edge (Desktop &amp; Android)</span>
                                </p>
                                <p className="text-xs text-slate-600 leading-relaxed">
                                    Klik ikon <strong>Install</strong> di sisi kanan kolom alamat browser, atau buka menu titik tiga (<strong>&#8942;</strong>) lalu pilih <strong>Install LokaBook</strong> / <strong>Tambahkan ke layar utama</strong>.
                                </p>
                            </div>
                        </div>
                    )}

                    {installGuideOpen === 'insecure' && (
                        <div className="space-y-2 text-xs text-slate-700 pt-2 leading-relaxed">
                            <p className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900">
                                Pemasangan PWA otomatis hanya diizinkan browser pada alamat <strong>HTTPS</strong> (seperti link Cloudflare) atau <strong>localhost</strong>. Buka LokaBook lewat link HTTPS agar tombol install muncul langsung.
                            </p>
                        </div>
                    )}

                    <div className="pt-2 flex justify-end">
                        <Button
                            type="button"
                            onClick={() => setInstallGuideOpen(false)}
                            className="bg-[#0070BA] hover:bg-[#005B99] text-white text-xs font-bold"
                        >
                            Mengerti
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>

            {/* Floating Persistent Live Chat Widget */}
            <LiveChatWidget />
        </div>
    );
}
