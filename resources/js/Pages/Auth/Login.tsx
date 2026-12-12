import ApplicationLogo from '@/components/ApplicationLogo';
import Checkbox from '@/components/Checkbox';
import InputError from '@/components/InputError';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { ArrowLeft, Eye, EyeOff, ShieldAlert } from 'lucide-react';
import { PageProps } from '@/types';
import { FormEventHandler, useState } from 'react';

export default function Login({
    status,
    canResetPassword,
    isAdminPortal = false,
}: {
    status?: string;
    canResetPassword: boolean;
    isAdminPortal?: boolean;
}) {
    const [showPassword, setShowPassword] = useState(false);
    const { flash } = usePage<PageProps>().props;

    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false as boolean,
    });

    const suspensionNotice = (() => {
        if (flash?.suspension_notice) {
            return flash.suspension_notice;
        }
        if (errors.email && errors.email.toLowerCase().includes('ditangguhkan')) {
            const parts = errors.email.split('Alasan:');
            return {
                message: errors.email,
                reason: parts[1]?.trim() || null,
                suspended_at: null,
            };
        }
        return null;
    })();

    const submit: FormEventHandler = (e) => {
        e.preventDefault();

        post(isAdminPortal ? route('admin.login.store') : route('login'), {
            onFinish: () => reset('password'),
        });
    };

    return (
        <div className="relative min-h-screen w-full flex items-center justify-center p-4 sm:p-6 lg:p-10 antialiased selection:bg-[#0194F3]/20 selection:text-[#0070BA]">
            <Head title={isAdminPortal ? 'Masuk Admin - LokaBook' : 'Masuk - LokaBook'} />

            {/* Full-Viewport Cohesive Ocean Backdrop */}
            <div className="fixed inset-0 -z-10 overflow-hidden bg-[#021933]">
                <img
                    src="/images/banners/login-ocean.jpg"
                    alt=""
                    aria-hidden="true"
                    className="w-full h-full object-cover object-center opacity-85"
                />
                <div
                    className={`absolute inset-0 backdrop-blur-[1px] ${
                        isAdminPortal ? 'bg-[#081536]/75' : 'bg-[#021B36]/50'
                    }`}
                />
            </div>

            {/* Centered Framed White Split Card */}
            <main className="relative z-10 w-full max-w-5xl bg-white rounded-[28px] shadow-2xl p-3 sm:p-4 grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
                {/* Left Scenic Window Panel */}
                <section
                    aria-label="Pengenalan LokaBook"
                    className={`lg:col-span-6 relative min-h-[270px] sm:min-h-[320px] lg:min-h-[580px] rounded-2xl overflow-hidden flex flex-col justify-between p-7 sm:p-9 text-white ${
                        isAdminPortal ? 'bg-[#0A193C]' : 'bg-[#021B36]'
                    }`}
                >
                    <img
                        src="/images/banners/login-ocean.jpg"
                        alt="Gelombang laut biru LokaBook dengan burung laut melintas dari atas"
                        width={1920}
                        height={1080}
                        fetchPriority="high"
                        decoding="async"
                        className="absolute inset-0 w-full h-full object-cover object-[68%_center]"
                    />
                    <div
                        className={`absolute inset-0 bg-gradient-to-t ${
                            isAdminPortal
                                ? 'from-[#081536]/95 via-[#0B1D4A]/70 to-[#081536]/55'
                                : 'from-[#021830]/95 via-[#03264D]/45 to-[#021830]/40'
                        }`}
                    />

                    {/* Top-Left Brand Logo */}
                    <div className="relative z-10 flex items-center justify-between gap-2">
                        <Link
                            href="/"
                            className="inline-flex items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white p-1 -m-1"
                        >
                            <span className="w-9 h-9 rounded-xl bg-white flex items-center justify-center shadow-sm shrink-0">
                                <ApplicationLogo className="w-6 h-6" />
                            </span>
                            <span className="text-xl font-black tracking-tight text-white">
                                LokaBook
                            </span>
                        </Link>
                        {isAdminPortal && (
                            <span className="px-2.5 py-1 rounded-lg bg-white/15 border border-white/25 text-[11px] font-bold tracking-wide text-white">
                                ADMIN PORTAL
                            </span>
                        )}
                    </div>

                    {/* Bottom-Left Display Message */}
                    <div className="relative z-10 space-y-3 pt-10">
                        <h2 className="text-3xl sm:text-4xl font-black tracking-tight uppercase leading-[1.08] text-white">
                            {isAdminPortal ? (
                                <>
                                    KELOLA
                                    <br />
                                    EKOSISTEM
                                    <br />
                                    LOKABOOK
                                </>
                            ) : (
                                <>
                                    PERJALANAN
                                    <br />
                                    BERIKUTNYA
                                    <br />
                                    MENANTIMU!
                                </>
                            )}
                        </h2>
                        <p className="text-xs sm:text-sm text-sky-100 leading-relaxed max-w-sm">
                            {isAdminPortal
                                ? 'Akses pusat kendali administrator untuk mengelola seluruh properti akomodasi, jadwal transportasi, transaksi, dan akun pengguna terdaftar.'
                                : 'Masuk untuk mengelola pemesanan hotel, tiket pesawat, kereta api, Whoosh, bus, hingga rental mobil dengan konfirmasi instan dan pembayaran aman.'}
                        </p>
                        <p className="text-xs font-bold text-sky-200 pt-1">
                            {isAdminPortal
                                ? 'Khusus Administrator terverifikasi LokaBook.'
                                : 'Semua kebutuhan perjalanan dalam satu aplikasi.'}
                        </p>
                    </div>
                </section>

                {/* Right Authentication Form Panel */}
                <section className="lg:col-span-6 bg-white flex items-center justify-center px-4 py-8 sm:px-10 lg:px-12">
                    <div className="w-full max-w-sm space-y-6">
                        <div>
                            <h1 className="text-2xl sm:text-[26px] font-black tracking-tight text-slate-900 uppercase">
                                {isAdminPortal ? 'LOGIN ADMIN' : 'SELAMAT DATANG!'}
                            </h1>
                            <p className="text-xs sm:text-sm text-slate-600 mt-1">
                                {isAdminPortal
                                    ? 'Masukkan kredensial Administrator LokaBook Anda.'
                                    : 'Masuk ke akun LokaBook Anda untuk melanjutkan.'}
                            </p>
                        </div>

                        {status && (
                            <div
                                role="status"
                                className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs font-semibold text-emerald-800"
                            >
                                {status}
                            </div>
                        )}

                        {suspensionNotice && (
                            <div
                                role="alert"
                                aria-live="assertive"
                                className="rounded-2xl border border-rose-200 bg-rose-50 p-4 space-y-2.5 text-rose-950"
                            >
                                <div className="flex items-start gap-2.5">
                                    <ShieldAlert className="w-5 h-5 text-rose-700 shrink-0 mt-0.5" />
                                    <div className="space-y-1 min-w-0">
                                        <p className="text-xs sm:text-sm font-black text-rose-900">
                                            Akun Anda Ditangguhkan
                                        </p>
                                        <p className="text-xs text-rose-800 leading-relaxed">
                                            Akses masuk dibatasi sementara oleh administrator LokaBook.
                                        </p>
                                    </div>
                                </div>

                                <div className="rounded-xl bg-white border border-rose-200 px-3 py-2.5 space-y-1">
                                    <p className="text-[11px] font-bold uppercase tracking-wide text-rose-700">
                                        Alasan Penangguhan
                                    </p>
                                    <p className="text-xs font-semibold text-slate-900 leading-relaxed break-words">
                                        {suspensionNotice.reason || 'Pelanggaran kebijakan atau verifikasi keamanan akun.'}
                                    </p>
                                    {suspensionNotice.suspended_at && (
                                        <p className="text-[11px] text-slate-500">
                                            Ditangguhkan pada {suspensionNotice.suspended_at}
                                        </p>
                                    )}
                                </div>

                                <div className="flex items-center justify-between gap-2 text-[11px]">
                                    <span className="text-rose-800 font-medium">
                                        Butuh bantuan atau banding?
                                    </span>
                                    <Link
                                        href="/hubungi-kami"
                                        className="font-bold text-[#0070BA] hover:text-[#005B99] hover:underline"
                                    >
                                        Hubungi Loka Service
                                    </Link>
                                </div>
                            </div>
                        )}

                        <form onSubmit={submit} className="space-y-4">
                            <div>
                                <label
                                    htmlFor="email"
                                    className="block text-xs font-bold text-slate-700 mb-1.5"
                                >
                                    Email
                                </label>
                                <Input
                                    id="email"
                                    type="email"
                                    name="email"
                                    value={data.email}
                                    autoComplete="email"
                                    autoFocus
                                    required
                                    placeholder="nama@email.com"
                                    onChange={(e) => setData('email', e.target.value)}
                                    className="h-11 rounded-xl border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus-visible:ring-[#0070BA]"
                                />
                                <InputError
                                    message={
                                        suspensionNotice
                                            ? 'Akun untuk email ini sedang ditangguhkan (lihat alasan di atas).'
                                            : errors.email
                                    }
                                    className="mt-1.5"
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="password"
                                    className="block text-xs font-bold text-slate-700 mb-1.5"
                                >
                                    Kata Sandi
                                </label>
                                <div className="relative">
                                    <Input
                                        id="password"
                                        type={showPassword ? 'text' : 'password'}
                                        name="password"
                                        value={data.password}
                                        autoComplete="current-password"
                                        required
                                        placeholder="Masukkan kata sandi"
                                        onChange={(e) => setData('password', e.target.value)}
                                        className="h-11 pr-11 rounded-xl border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus-visible:ring-[#0070BA]"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword((prev) => !prev)}
                                        aria-label={
                                            showPassword
                                                ? 'Sembunyikan kata sandi'
                                                : 'Tampilkan kata sandi'
                                        }
                                        className="absolute right-0.5 top-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center rounded-xl text-slate-500 hover:text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070BA] cursor-pointer"
                                    >
                                        {showPassword ? (
                                            <EyeOff className="w-4 h-4" />
                                        ) : (
                                            <Eye className="w-4 h-4" />
                                        )}
                                    </button>
                                </div>
                                <InputError message={errors.password} className="mt-1.5" />
                            </div>

                            <div className="flex items-center justify-between gap-2">
                                <label
                                    htmlFor="remember"
                                    className="inline-flex items-center gap-2 min-h-[44px] cursor-pointer select-none"
                                >
                                    <Checkbox
                                        id="remember"
                                        name="remember"
                                        checked={data.remember}
                                        onChange={(e) =>
                                            setData(
                                                'remember',
                                                (e.target.checked || false) as false,
                                            )
                                        }
                                        className="w-4 h-4 rounded border-slate-300 accent-[#0070BA] text-[#0070BA] focus:ring-[#0070BA]"
                                    />
                                    <span className="text-xs font-medium text-slate-700">
                                        Ingat saya
                                    </span>
                                </label>

                                {canResetPassword && (
                                    <Link
                                        href={route('password.request')}
                                        className="min-h-[44px] inline-flex items-center text-xs font-bold text-[#0070BA] hover:text-[#005B99] hover:underline rounded-md px-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070BA]"
                                    >
                                        Lupa kata sandi?
                                    </Link>
                                )}
                            </div>

                            <div className="space-y-2.5 pt-1">
                                <Button
                                    type="submit"
                                    disabled={processing}
                                    className="w-full h-11 rounded-xl bg-[#0070BA] hover:bg-[#005B99] text-white font-bold text-sm shadow-sm transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070BA] focus-visible:ring-offset-2"
                                >
                                    {processing ? 'Memproses...' : 'Masuk'}
                                </Button>

                                <Link
                                    href="/"
                                    className="w-full h-11 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 font-bold text-xs inline-flex items-center justify-center gap-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070BA]"
                                >
                                    <ArrowLeft className="w-4 h-4 text-[#0070BA]" />
                                    <span>Kembali ke Beranda LokaBook</span>
                                </Link>
                            </div>
                        </form>

                        <div className="text-center text-xs text-slate-600 pt-1 space-y-1">
                            {isAdminPortal ? (
                                <p>
                                    Bukan administrator?{' '}
                                    <Link
                                        href={route('login')}
                                        className="inline-flex items-center min-h-[44px] font-bold text-[#0070BA] hover:text-[#005B99] hover:underline px-1 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070BA]"
                                    >
                                        Masuk sebagai Pengguna
                                    </Link>
                                </p>
                            ) : (
                                <>
                                    <p>
                                        Belum punya akun?{' '}
                                        <Link
                                            href={route('register')}
                                            className="inline-flex items-center min-h-[44px] font-bold text-[#C83E06] hover:text-[#A63203] hover:underline px-1 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C83E06]"
                                        >
                                            Daftar sekarang
                                        </Link>
                                    </p>
                                    <p>
                                        <Link
                                            href={route('admin.login')}
                                            className="inline-flex items-center min-h-[44px] font-semibold text-slate-500 hover:text-[#0070BA] hover:underline px-2 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070BA]"
                                        >
                                            Masuk Portal Administrator
                                        </Link>
                                    </p>
                                </>
                            )}
                        </div>
                    </div>
                </section>
            </main>
        </div>
    );
}
