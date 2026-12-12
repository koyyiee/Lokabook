import React from 'react';
import { Head } from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';
import { Clock, Mail, MapPin, MessageCircle } from 'lucide-react';

export default function Contact() {
    const handleOpenLiveChat = () => {
        window.dispatchEvent(new Event('lokabook:open-chat'));
    };

    return (
        <MainLayout>
            <Head title="Cara Hubungi Kami - Customer Service LokaBook" />

            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-12">
                {/* Hero Customer Service Banner matching reference photo */}
                <div className="relative rounded-2xl overflow-hidden shadow-md border border-slate-200 bg-[#EAF5FB] h-48 sm:h-64">
                    <img
                        src="/images/banners/cs-support.jpg"
                        alt="Customer Service LokaBook siap membantu Anda"
                        className="w-full h-full object-cover object-left"
                    />
                    <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-white/85"
                    />
                    <div className="absolute inset-0 flex items-center justify-end px-6 sm:px-12">
                        <p className="max-w-[56%] sm:max-w-md text-right text-base sm:text-2xl font-light tracking-tight text-slate-700 leading-snug">
                            Kami Siap Membantu Perjalanan Anda Setiap Saat
                        </p>
                    </div>
                </div>

                {/* Two-Column Sidebar + Center-Right Customer Service Content */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-10 mt-10">
                    {/* Left Navigation Menu: Hubungi Kami */}
                    <aside className="md:col-span-3 space-y-4">
                        <h1 className="text-lg font-extrabold text-slate-900">
                            Hubungi Kami
                        </h1>

                        <nav aria-label="Menu Layanan Bantuan" className="flex md:flex-col gap-2">
                            <span className="text-sm font-extrabold text-[#0070BA] py-1">
                                Customer Service
                            </span>
                        </nav>
                    </aside>

                    {/* Right Primary Content */}
                    <section className="md:col-span-9">
                        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-10 text-center space-y-7 shadow-2xs">
                            <div className="space-y-3">
                                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                                    Customer Service
                                </h2>
                                <p className="text-sm text-slate-600 max-w-xl mx-auto leading-relaxed">
                                    Di mana pun Anda berada di seluruh Indonesia, tim LokaBook siap membantu perjalanan Anda. Hubungi pusat layanan kami melalui Live Chat AI atau email resmi di bawah ini.
                                </p>
                            </div>

                            <div className="space-y-4 py-2">
                                <div className="flex flex-wrap items-center justify-center gap-1.5 text-base font-bold text-slate-900">
                                    <span>Live Chat:</span>
                                    <button
                                        type="button"
                                        onClick={handleOpenLiveChat}
                                        className="inline-flex items-center gap-1.5 underline underline-offset-4 text-[#0070BA] hover:text-[#0B3278] transition-colors cursor-pointer"
                                    >
                                        <MessageCircle className="w-4 h-4" />
                                        <span>Chat dengan Customer Service</span>
                                    </button>
                                </div>

                                <div className="space-y-1">
                                    <h3 className="text-base font-bold text-slate-900">
                                        Email Kami
                                    </h3>
                                    <a
                                        href="mailto:loka@lokabook.id"
                                        className="inline-flex items-center gap-1.5 text-sm sm:text-base font-semibold text-slate-800 underline underline-offset-4 hover:text-[#0070BA]"
                                    >
                                        <Mail className="w-4 h-4 text-[#0070BA]" aria-hidden="true" />
                                        <span>loka@lokabook.id</span>
                                    </a>
                                </div>
                            </div>

                            {/* Official LokaBook Office & Operating Hours */}
                            <div className="pt-6 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-4 text-left max-w-2xl mx-auto">
                                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5">
                                    <p className="text-xs font-extrabold text-[#0B3278] flex items-center gap-1.5">
                                        <MapPin className="w-4 h-4 text-[#FF5E1F]" />
                                        <span>Kantor Pusat</span>
                                    </p>
                                    <p className="text-xs text-slate-700 leading-relaxed">
                                        Gedung Pusat LokaBook, Jl. Nusantara No. 88, Jakarta, Indonesia
                                    </p>
                                </div>

                                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5">
                                    <p className="text-xs font-extrabold text-[#0B3278] flex items-center gap-1.5">
                                        <Clock className="w-4 h-4 text-[#FF5E1F]" />
                                        <span>Jam Layanan</span>
                                    </p>
                                    <p className="text-xs text-slate-700 leading-relaxed">
                                        Senin - Jumat: 08.00 - 17.00 WIB
                                    </p>
                                </div>
                            </div>
                        </div>
                    </section>
                </div>
            </div>
        </MainLayout>
    );
}
