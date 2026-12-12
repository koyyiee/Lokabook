import ApplicationLogo from '@/components/ApplicationLogo';
import InputError from '@/components/InputError';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { FormEventHandler, useState } from 'react';

export default function Register() {
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        phone: '',
        email: '',
        password: '',
        password_confirmation: '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();

        post(route('register'), {
            onFinish: () => reset('password', 'password_confirmation'),
        });
    };

    return (
        <div className="relative min-h-screen w-full flex items-center justify-center p-4 sm:p-6 lg:p-10 antialiased selection:bg-[#0194F3]/20 selection:text-[#0070BA]">
            <Head title="Daftar Akun - LokaBook" />

            {/* Full-Viewport Ocean Backdrop */}
            <div className="fixed inset-0 -z-10 overflow-hidden bg-[#021933]">
                <img
                    src="/images/banners/login-ocean.jpg"
                    alt=""
                    aria-hidden="true"
                    className="w-full h-full object-cover object-center opacity-85"
                />
                <div className="absolute inset-0 bg-[#021B36]/50 backdrop-blur-[1px]" />
            </div>

            <main className="relative z-10 w-full max-w-5xl bg-white rounded-[28px] shadow-2xl p-3 sm:p-4 grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
                {/* Left Scenic Window */}
                <section
                    aria-label="Keunggulan Akun LokaBook"
                    className="lg:col-span-6 relative min-h-[260px] sm:min-h-[300px] lg:min-h-[620px] rounded-2xl overflow-hidden flex flex-col justify-between p-7 sm:p-9 text-white bg-[#021B36]"
                >
                    <img
                        src="/images/banners/login-ocean.jpg"
                        alt="Gelombang laut biru LokaBook"
                        width={1920}
                        height={1080}
                        fetchPriority="high"
                        decoding="async"
                        className="absolute inset-0 w-full h-full object-cover object-[68%_center]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#021830]/95 via-[#03264D]/45 to-[#021830]/40" />

                    <div className="relative z-10">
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
                    </div>

                    <div className="relative z-10 space-y-3 pt-10">
                        <h2 className="text-3xl sm:text-4xl font-black tracking-tight uppercase leading-[1.08] text-white">
                            MULAI
                            <br />
                            PERJALANAN
                            <br />
                            BARU HARI INI
                        </h2>
                        <p className="text-xs sm:text-sm text-sky-100 leading-relaxed max-w-sm">
                            Buat akun gratis untuk menyimpan data penumpang favorit, memantau riwayat e-voucher, dan checkout lebih cepat di LokaBook.
                        </p>
                        <p className="text-xs font-bold text-sky-200 pt-1">
                            Proses pendaftaran cepat dan terlindungi.
                        </p>
                    </div>
                </section>

                {/* Right Register Form */}
                <section className="lg:col-span-6 bg-white flex items-center justify-center px-4 py-8 sm:px-10 lg:px-12">
                    <div className="w-full max-w-sm space-y-5">
                        <div>
                            <h1 className="text-2xl sm:text-[26px] font-black tracking-tight text-slate-900 uppercase">
                                BUAT AKUN BARU
                            </h1>
                            <p className="text-xs sm:text-sm text-slate-600 mt-1">
                                Lengkapi data di bawah untuk bergabung dengan LokaBook.
                            </p>
                        </div>

                        <form onSubmit={submit} className="space-y-3.5">
                            <div>
                                <label
                                    htmlFor="name"
                                    className="block text-xs font-bold text-slate-700 mb-1"
                                >
                                    Nama Lengkap
                                </label>
                                <Input
                                    id="name"
                                    type="text"
                                    name="name"
                                    value={data.name}
                                    autoComplete="name"
                                    autoFocus
                                    required
                                    placeholder="Nama lengkap Anda"
                                    onChange={(e) => setData('name', e.target.value)}
                                    className="h-11 rounded-xl border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus-visible:ring-[#0070BA]"
                                />
                                <InputError message={errors.name} className="mt-1" />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label
                                        htmlFor="email"
                                        className="block text-xs font-bold text-slate-700 mb-1"
                                    >
                                        Email
                                    </label>
                                    <Input
                                        id="email"
                                        type="email"
                                        name="email"
                                        value={data.email}
                                        autoComplete="email"
                                        required
                                        placeholder="nama@email.com"
                                        onChange={(e) => setData('email', e.target.value)}
                                        className="h-11 rounded-xl border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus-visible:ring-[#0070BA]"
                                    />
                                    <InputError message={errors.email} className="mt-1" />
                                </div>

                                <div>
                                    <label
                                        htmlFor="phone"
                                        className="block text-xs font-bold text-slate-700 mb-1"
                                    >
                                        Nomor HP (Opsional)
                                    </label>
                                    <Input
                                        id="phone"
                                        type="tel"
                                        name="phone"
                                        value={data.phone}
                                        autoComplete="tel"
                                        placeholder="0812..."
                                        onChange={(e) => setData('phone', e.target.value)}
                                        className="h-11 rounded-xl border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus-visible:ring-[#0070BA]"
                                    />
                                    <InputError message={errors.phone} className="mt-1" />
                                </div>
                            </div>

                            <div>
                                <label
                                    htmlFor="password"
                                    className="block text-xs font-bold text-slate-700 mb-1"
                                >
                                    Kata Sandi
                                </label>
                                <div className="relative">
                                    <Input
                                        id="password"
                                        type={showPassword ? 'text' : 'password'}
                                        name="password"
                                        value={data.password}
                                        autoComplete="new-password"
                                        required
                                        placeholder="Minimal 8 karakter"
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
                                <InputError message={errors.password} className="mt-1" />
                            </div>

                            <div>
                                <label
                                    htmlFor="password_confirmation"
                                    className="block text-xs font-bold text-slate-700 mb-1"
                                >
                                    Konfirmasi Kata Sandi
                                </label>
                                <div className="relative">
                                    <Input
                                        id="password_confirmation"
                                        type={showConfirm ? 'text' : 'password'}
                                        name="password_confirmation"
                                        value={data.password_confirmation}
                                        autoComplete="new-password"
                                        required
                                        placeholder="Ulangi kata sandi"
                                        onChange={(e) =>
                                            setData('password_confirmation', e.target.value)
                                        }
                                        className="h-11 pr-11 rounded-xl border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus-visible:ring-[#0070BA]"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowConfirm((prev) => !prev)}
                                        aria-label={
                                            showConfirm
                                                ? 'Sembunyikan konfirmasi kata sandi'
                                                : 'Tampilkan konfirmasi kata sandi'
                                        }
                                        className="absolute right-0.5 top-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center rounded-xl text-slate-500 hover:text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070BA] cursor-pointer"
                                    >
                                        {showConfirm ? (
                                            <EyeOff className="w-4 h-4" />
                                        ) : (
                                            <Eye className="w-4 h-4" />
                                        )}
                                    </button>
                                </div>
                                <InputError message={errors.password_confirmation} className="mt-1" />
                            </div>

                            <div className="space-y-2.5 pt-2">
                                <Button
                                    type="submit"
                                    disabled={processing}
                                    className="w-full h-11 rounded-xl bg-[#0070BA] hover:bg-[#005B99] text-white font-bold text-sm shadow-sm transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070BA] focus-visible:ring-offset-2"
                                >
                                    {processing ? 'Mendaftarkan...' : 'Daftar Sekarang'}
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

                        <p className="text-center text-xs text-slate-600">
                            Sudah punya akun?{' '}
                            <Link
                                href={route('login')}
                                className="inline-flex items-center min-h-[44px] font-bold text-[#C83E06] hover:text-[#A63203] hover:underline px-1 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C83E06]"
                            >
                                Masuk di sini
                            </Link>
                        </p>
                    </div>
                </section>
            </main>
        </div>
    );
}
