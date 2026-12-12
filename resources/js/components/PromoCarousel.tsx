import React, { useEffect, useMemo, useState } from 'react';
import { Link } from '@inertiajs/react';
import {
    Carousel,
    CarouselApi,
    CarouselContent,
    CarouselItem,
} from '@/components/ui/carousel';
import {
    LOKA_PROMOS,
    LokaPromo,
    PROMO_STORAGE_KEY,
    PromoCategory,
} from '@/lib/promos';
import { Check, ChevronLeft, ChevronRight, Copy, Tag } from 'lucide-react';

export type { PromoCategory };

interface PromoCarouselProps {
    activeCategory?: PromoCategory;
    className?: string;
}

export default function PromoCarousel({
    activeCategory = 'all',
    className = '',
}: PromoCarouselProps) {
    const [api, setApi] = useState<CarouselApi>();
    const [selectedIndex, setSelectedIndex] = useState(0);
    const [isPaused, setIsPaused] = useState(false);
    const [copiedId, setCopiedId] = useState<string | null>(null);

    const orderedSlides = useMemo(() => {
        if (activeCategory === 'all') {
            return LOKA_PROMOS;
        }
        const prioritized = LOKA_PROMOS.filter(
            (slide) => slide.category === activeCategory
        );
        const others = LOKA_PROMOS.filter(
            (slide) => slide.category !== activeCategory
        );
        return [...prioritized, ...others];
    }, [activeCategory]);

    useEffect(() => {
        if (!api) {
            return;
        }

        const handleSelect = () => {
            setSelectedIndex(api.selectedScrollSnap());
        };

        handleSelect();
        api.on('select', handleSelect);
        api.on('reInit', handleSelect);

        return () => {
            api.off('select', handleSelect);
            api.off('reInit', handleSelect);
        };
    }, [api]);

    useEffect(() => {
        if (!api || activeCategory === 'all') {
            return;
        }
        api.scrollTo(0);
    }, [api, activeCategory]);

    // Auto-advance every 4 seconds; pauses smoothly on hover, touch/drag, focus, or reduced-motion
    useEffect(() => {
        if (!api || isPaused || typeof window === 'undefined') {
            return;
        }

        const prefersReduced =
            window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ===
            true;
        if (prefersReduced) {
            return;
        }

        const timer = window.setInterval(() => {
            api.scrollNext();
        }, 4000);

        return () => {
            window.clearInterval(timer);
        };
    }, [api, isPaused]);

    const savePromoClaim = (promo: LokaPromo) => {
        if (typeof window === 'undefined') {
            return;
        }
        try {
            window.localStorage.setItem(
                PROMO_STORAGE_KEY,
                JSON.stringify({
                    code: promo.code,
                    bookingType: promo.bookingType,
                })
            );
        } catch {
            // Ignore storage quota errors
        }
    };

    const handleCopyCode = (
        e: React.MouseEvent,
        promo: LokaPromo
    ) => {
        e.preventDefault();
        e.stopPropagation();
        savePromoClaim(promo);
        if (typeof navigator !== 'undefined' && navigator.clipboard) {
            void navigator.clipboard.writeText(promo.code);
        }
        setCopiedId(promo.id);
        window.setTimeout(() => {
            setCopiedId((current) => (current === promo.id ? null : current));
        }, 2000);
    };

    return (
        <div
            className={`space-y-4 ${className}`}
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            onPointerDown={() => setIsPaused(true)}
            onPointerUp={() => setIsPaused(false)}
            onFocusCapture={() => setIsPaused(true)}
            onBlurCapture={() => setIsPaused(false)}
        >
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                    <span className="w-8 h-8 rounded-xl bg-[#FF5E1F]/10 text-[#C83E06] flex items-center justify-center shrink-0">
                        <Tag className="w-4 h-4" />
                    </span>
                    <h2 className="text-xl sm:text-2xl font-extrabold text-[#0B3278] tracking-tight">
                        Promo Spesial &amp; Penawaran Perjalanan
                    </h2>
                </div>
                <span className="hidden sm:inline-flex text-xs font-semibold text-slate-600">
                    Klik kode voucher untuk salin &amp; gunakan otomatis di checkout
                </span>
            </div>

            <div className="relative">
                <Carousel
                    setApi={setApi}
                    opts={{
                        align: 'start',
                        loop: true,
                    }}
                    className="w-full"
                >
                    <CarouselContent className="-ml-4">
                        {orderedSlides.map((slide) => {
                            const isCopied = copiedId === slide.id;
                            return (
                                <CarouselItem
                                    key={slide.id}
                                    className="pl-4 basis-[90%] sm:basis-1/2 lg:basis-[34%]"
                                >
                                    <div className="group relative h-[196px] sm:h-[206px] rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow border border-slate-200/70 select-none">
                                        {/* Full-bleed Travel Artwork */}
                                        <img
                                            src={slide.image}
                                            alt={slide.imageAlt}
                                            loading="lazy"
                                            className="absolute inset-0 w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                                        />

                                        {/* Soft Left Contrast Scrim preserving right-side artwork */}
                                        <div
                                            aria-hidden="true"
                                            style={{
                                                background: `linear-gradient(90deg, rgba(${slide.scrimColor}, 0.96) 0%, rgba(${slide.scrimColor}, 0.85) 48%, rgba(${slide.scrimColor}, 0.22) 78%, rgba(${slide.scrimColor}, 0) 100%)`,
                                            }}
                                            className="absolute inset-0"
                                        />

                                        {/* Left Promo Offer Badges, Copy, Voucher Code & CTA */}
                                        <div className="relative z-10 w-[72%] h-full p-4 sm:p-5 flex flex-col justify-between">
                                            <div className="space-y-1.5">
                                                {/* Explicit Promo Discount Sticker + Cap */}
                                                <div className="flex flex-wrap items-center gap-1.5">
                                                    <span className="inline-block px-2 py-0.5 rounded-md bg-[#FFDE59] text-[#0B2559] font-black text-[11px] tracking-tight shadow-xs">
                                                        {slide.discountBadge}
                                                    </span>
                                                    <span className="text-[10px] font-extrabold text-white/95 tracking-wide">
                                                        {slide.discountCapLabel}
                                                    </span>
                                                </div>

                                                <h3 className="text-sm sm:text-base font-black text-white leading-snug line-clamp-2 drop-shadow-xs">
                                                    {slide.title}
                                                </h3>
                                                <p className="text-[11px] text-white/95 leading-snug line-clamp-2 drop-shadow-xs">
                                                    {slide.subtitle}
                                                </p>
                                            </div>

                                            {/* Voucher Code Copy Chip + Claim CTA */}
                                            <div className="flex flex-wrap items-center gap-2 pt-1">
                                                <button
                                                    type="button"
                                                    onClick={(e) => handleCopyCode(e, slide)}
                                                    title={`Salin & klaim kode promo ${slide.code}`}
                                                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-dashed border-white/75 bg-black/25 hover:bg-black/40 text-white text-[10px] font-mono font-bold transition-colors cursor-pointer"
                                                >
                                                    {isCopied ? (
                                                        <>
                                                            <Check className="w-3 h-3 text-emerald-300" />
                                                            <span className="font-sans">Tersalin!</span>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <span>{slide.code}</span>
                                                            <Copy className="w-3 h-3 opacity-85" />
                                                        </>
                                                    )}
                                                </button>

                                                {slide.href === '/' ? (
                                                    <button
                                                        type="button"
                                                        onClick={(e) => handleCopyCode(e, slide)}
                                                        className={`inline-flex items-center px-3 py-1.5 rounded-full text-[11px] font-extrabold shadow-xs transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${slide.ctaClassName}`}
                                                    >
                                                        {isCopied ? 'Kode Siap Pakai' : slide.ctaLabel}
                                                    </button>
                                                ) : (
                                                    <Link
                                                        href={slide.href}
                                                        onClick={() => savePromoClaim(slide)}
                                                        className={`inline-flex items-center px-3 py-1.5 rounded-full text-[11px] font-extrabold shadow-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${slide.ctaClassName}`}
                                                    >
                                                        {slide.ctaLabel}
                                                    </Link>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </CarouselItem>
                            );
                        })}
                    </CarouselContent>
                </Carousel>

                {/* Left Circular Navigation Arrow */}
                <button
                    type="button"
                    onClick={() => api?.scrollPrev()}
                    aria-label="Promo sebelumnya"
                    className="hidden sm:flex items-center justify-center absolute -left-3.5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white border border-slate-200 text-slate-700 shadow-md hover:bg-slate-50 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070BA]"
                >
                    <ChevronLeft className="w-4 h-4" />
                </button>

                {/* Right Circular Navigation Arrow */}
                <button
                    type="button"
                    onClick={() => api?.scrollNext()}
                    aria-label="Promo berikutnya"
                    className="hidden sm:flex items-center justify-center absolute -right-3.5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white border border-slate-200 text-slate-700 shadow-md hover:bg-slate-50 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070BA]"
                >
                    <ChevronRight className="w-4 h-4" />
                </button>
            </div>

            {/* Interactive Pagination Indicators */}
            <div className="flex items-center justify-center gap-1.5 pt-1">
                {orderedSlides.map((slide, index) => {
                    const isActive = index === selectedIndex;
                    return (
                        <button
                            key={slide.id}
                            type="button"
                            onClick={() => api?.scrollTo(index)}
                            aria-label={`Tampilkan promo ${index + 1}: ${slide.code}`}
                            className={`h-1.5 rounded-full transition-all cursor-pointer ${
                                isActive
                                    ? 'w-6 bg-[#0194F3]'
                                    : 'w-1.5 bg-slate-300 hover:bg-slate-400'
                            }`}
                        />
                    );
                })}
            </div>
        </div>
    );
}
