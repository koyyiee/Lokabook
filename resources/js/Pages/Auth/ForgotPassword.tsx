import ApplicationLogo from '@/components/ApplicationLogo';
import InputError from '@/components/InputError';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, MailCheck } from 'lucide-react';
import { FormEventHandler } from 'react';

export default function ForgotPassword({ status }: { status?: string }) {
    const { data, setData, post, processing, errors } = useForm({
        email: '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();

        post(route('password.email'));
    };

    return (
        <div className="relative min-h-screen w-full flex items-center justify-center p-4 sm:p-6 lg:p-10 antialiased selection:bg-[#0194F3]/20 selection:text-[#0070BA]">
            <Head title="Lupa Kata Sandi - LokaBook" />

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
                {/* Left Scenic Panel */}
                <section
                    aria-label="Pemulihan Akun LokaBook"
                    className="lg:col-span-6 relative min-h-[250px] sm:min-h-[290px] lg:min-h-[540px] rounded-2xl overflow-hidden flex flex-col justify-between p-7 sm:p-9 text-white bg-[#021B36]"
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
                            PULIHKAN
                            <br />
                            AKSES AKUN
                            <br />
                            DENGAN AMAN
                        </h2>
                        <p className="text-xs sm:text-sm text-sky-100 leading-relaxed max-w-sm">
                            Masukkan alamat email yang terdaftar di LokaBook agar kami dapat mengirimkan tautan aman untuk mengatur ulang kata sandi Anda.
                        </p>
                        <p className="text-xs font-bold text-sky-200 pt-1">
                            Data transaksi dan penumpang tersimpan tetap aman.
                        </p>
                    </div>
                </section>

                {/* Right Reset Link Form */}
                <section className="lg:col-span-6 bg-white flex items-center justify-center px-4 py-8 sm:px-10 lg:px-12">
                    <div className="w-full max-w-sm space-y-6">
                        <div>
                            <h1 className="text-2xl sm:text-[26px] font-black tracking-tight text-slate-900 uppercase">
                                LUPA KATA SANDI?
                            </h1>
                            <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">
                                Masukkan email akun LokaBook Anda. Kami akan mengirimkan tautan pemulihan kata sandi ke kotak masuk Anda.
                            </p>
                        </div>

                        {status && (
                            <div
                                role="status"
                                className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-3 text-xs font-semibold text-emerald-800 flex items-start gap-2"
                            >
                                <MailCheck className="w-4 h-4 shrink-0 mt-0.5 text-emerald-700" />
                                <span>{status}</span>
                            </div>
                        )}

                        <form onSubmit={submit} className="space-y-4">
                            <div>
                                <label
                                    htmlFor="email"
                                    className="block text-xs font-bold text-slate-700 mb-1.5"
                                >
                                    Email Terdaftar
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
                                <InputError message={errors.email} className="mt-1.5" />
                            </div>

                            <div className="space-y-2.5 pt-1">
                                <Button
                                    type="submit"
                                    disabled={processing}
                                    className="w-full h-11 rounded-xl bg-[#0070BA] hover:bg-[#005B99] text-white font-bold text-sm shadow-sm transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070BA] focus-visible:ring-offset-2"
                                >
                                    {processing
                                        ? 'Mengirim Tautan...'
                                        : 'Kirim Tautan Reset Sandi'}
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
                            Sudah ingat kata sandi?{' '}
                            <Link
                                href={route('login')}
                                className="inline-flex items-center min-h-[44px] font-bold text-[#C83E06] hover:text-[#A63203] hover:underline px-1 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C83E06]"
                            >
                                Kembali ke Masuk
                            </Link>
                        </p>
                    </div>
                </section>
            </main>
        </div>
    );
}
