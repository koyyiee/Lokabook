import React, { useEffect, useState } from 'react';
import ApplicationLogo from '@/components/ApplicationLogo';

// Persists across client-side Inertia navigation so clicking back to '/' stays instant,
// while every fresh browser visit or page reload displays the kinetic BookCabin-style splash.
let hasPlayedInPageLoad = false;

const WORDMARK_LETTERS = [
    { char: 'L', isBrandAccent: false },
    { char: 'O', isBrandAccent: false },
    { char: 'K', isBrandAccent: false },
    { char: 'A', isBrandAccent: false },
    { char: 'B', isBrandAccent: true },
    { char: 'O', isBrandAccent: true },
    { char: 'O', isBrandAccent: true },
    { char: 'K', isBrandAccent: true },
];

export default function SplashIntro() {
    const [phase, setPhase] = useState<'visible' | 'fading' | 'done'>(() =>
        hasPlayedInPageLoad ? 'done' : 'visible'
    );

    useEffect(() => {
        if (hasPlayedInPageLoad || typeof window === 'undefined') {
            setPhase('done');
            return;
        }

        const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        const fadeDelay = reducedMotion ? 250 : 2400;
        const hideDelay = reducedMotion ? 450 : 2900;

        const fadeTimer = window.setTimeout(() => {
            hasPlayedInPageLoad = true;
            setPhase('fading');
        }, fadeDelay);

        const doneTimer = window.setTimeout(() => {
            hasPlayedInPageLoad = true;
            setPhase('done');
        }, hideDelay);

        return () => {
            window.clearTimeout(fadeTimer);
            window.clearTimeout(doneTimer);
        };
    }, []);

    if (phase === 'done') {
        return null;
    }

    const handleSkip = () => {
        hasPlayedInPageLoad = true;
        setPhase('done');
    };

    return (
        <div
            role="presentation"
            onClick={handleSkip}
            className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-white/95 backdrop-blur-md transition-opacity duration-400 cursor-pointer select-none ${
                phase === 'fading' ? 'opacity-0 pointer-events-none' : 'opacity-100'
            }`}
        >
            <div className="flex flex-col items-center gap-5 px-6 text-center">
                {/* Floating LokaBook Mark Emblem */}
                <div className="animate-loka-logo w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white border border-slate-200/80 shadow-lg flex items-center justify-center p-3.5">
                    <ApplicationLogo className="w-full h-full" />
                </div>

                {/* Kinetic Sequential Wave-Fill LOKABOOK Wordmark (BookCabin-inspired) */}
                <div
                    aria-label="LokaBook"
                    className="flex items-center justify-center gap-0.5 sm:gap-1 font-black text-4xl sm:text-6xl tracking-[0.14em]"
                >
                    {WORDMARK_LETTERS.map((item, idx) => (
                        <span
                            key={`${item.char}-${idx}`}
                            style={{ animationDelay: `${idx * 100}ms` }}
                            className={`animate-loka-letter ${
                                item.isBrandAccent ? 'text-[#0070BA]' : 'text-[#0B2559]'
                            }`}
                        >
                            {item.char}
                        </span>
                    ))}
                </div>

                {/* Sleek Sweeping Progress Bar + Tagline */}
                <div className="space-y-2.5 flex flex-col items-center">
                    <div className="w-44 sm:w-52 h-1.5 rounded-full bg-slate-200/90 overflow-hidden">
                        <div className="animate-loka-bar h-full w-1/2 rounded-full bg-gradient-to-r from-[#0194F3] via-[#0070BA] to-[#FF5E1F]" />
                    </div>
                    <p className="text-[11px] sm:text-xs font-bold tracking-wider uppercase text-slate-600">
                        Hotel, Penerbangan &amp; Transportasi Indonesia
                    </p>
                </div>
            </div>
        </div>
    );
}
