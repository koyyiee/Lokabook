import React, { useEffect, useRef, useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import axios from 'axios';
import ApplicationLogo from '@/components/ApplicationLogo';
import { PageProps } from '@/types';
import {
    ArrowUpRight,
    ChevronRight,
    RotateCcw,
    Send,
    X,
} from 'lucide-react';

interface QuickAction {
    label: string;
    prompt?: string;
    href?: string;
}

interface ChatMessage {
    id: number;
    sender: 'user' | 'agent';
    message: string;
    quickActions?: QuickAction[];
    time?: string;
}

/**
 * Formats lightweight bold (`**text**`) and line breaks cleanly in AI chat bubbles.
 */
function FormattedMessage({ text }: { text: string }) {
    const lines = text.split('\n');
    return (
        <div className="space-y-1.5">
            {lines.map((line, lineIdx) => {
                const trimmed = line.trim();
                if (!trimmed) {
                    return null;
                }
                const isBullet = /^[-*]\s+/.test(trimmed);
                const cleanLine = isBullet ? trimmed.replace(/^[-*]\s+/, '') : trimmed;
                const segments = cleanLine.split(/(\*\*[^*]+\*\*)/g);

                const rendered = segments.map((seg, segIdx) => {
                    if (seg.startsWith('**') && seg.endsWith('**')) {
                        return (
                            <strong key={segIdx} className="font-bold">
                                {seg.slice(2, -2)}
                            </strong>
                        );
                    }
                    return <React.Fragment key={segIdx}>{seg}</React.Fragment>;
                });

                if (isBullet) {
                    return (
                        <div key={lineIdx} className="flex items-start gap-2 pl-0.5">
                            <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#0194F3] shrink-0" />
                            <span>{rendered}</span>
                        </div>
                    );
                }

                return <p key={lineIdx}>{rendered}</p>;
            })}
        </div>
    );
}

export default function LiveChatWidget() {
    const { auth } = usePage<PageProps>().props;
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [sending, setSending] = useState(false);
    const [input, setInput] = useState('');
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const bottomRef = useRef<HTMLDivElement | null>(null);
    const inputRef = useRef<HTMLInputElement | null>(null);

    const fetchHistory = async () => {
        setLoading(true);
        try {
            const res = await axios.get<{ messages: ChatMessage[] }>('/support/chat');
            setMessages(res.data.messages || []);
        } catch {
            setMessages([
                {
                    id: 1,
                    sender: 'agent',
                    message:
                        'Halo! Saya asisten **Loka Service** dari LokaBook. Ada yang bisa saya bantu hari ini?',
                    quickActions: [
                        { label: 'Cara Hubungi Kami', href: '/hubungi-kami' },
                    ],
                },
            ]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const handleOpenChat = () => {
            setOpen(true);
        };

        window.addEventListener('lokabook:open-chat', handleOpenChat);
        return () => {
            window.removeEventListener('lokabook:open-chat', handleOpenChat);
        };
    }, []);

    useEffect(() => {
        if (!open) {
            return;
        }
        if (messages.length === 0) {
            void fetchHistory();
        }
        const timer = window.setTimeout(() => {
            inputRef.current?.focus();
        }, 120);
        return () => window.clearTimeout(timer);
    }, [open]);

    useEffect(() => {
        if (!open) {
            return;
        }
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, sending, open]);

    const sendText = async (textToSend: string) => {
        const trimmed = textToSend.trim();
        if (!trimmed || sending) {
            return;
        }

        const tempId = Date.now();
        setMessages((prev) => [
            ...prev,
            {
                id: tempId,
                sender: 'user',
                message: trimmed,
                time: new Date().toLocaleTimeString('id-ID', {
                    hour: '2-digit',
                    minute: '2-digit',
                }),
            },
        ]);
        setInput('');
        setSending(true);

        try {
            const res = await axios.post<{
                userMessage: ChatMessage;
                agentMessage: ChatMessage;
            }>('/support/chat', {
                message: trimmed,
            });

            setMessages((prev) => [
                ...prev.filter((m) => m.id !== tempId),
                res.data.userMessage,
                res.data.agentMessage,
            ]);
        } catch {
            setMessages((prev) => [
                ...prev,
                {
                    id: Date.now() + 1,
                    sender: 'agent',
                    message:
                        'Maaf, koneksi **Loka Service** sedang terganggu sesaat. Anda tetap dapat menghubungi kami melalui email **loka@lokabook.id**.',
                },
            ]);
        } finally {
            setSending(false);
        }
    };

    const handleReset = async () => {
        if (loading || sending) {
            return;
        }
        setLoading(true);
        try {
            const res = await axios.post<{ messages: ChatMessage[] }>('/support/chat/reset');
            setMessages(res.data.messages || []);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-[60] flex flex-col items-end">
            {open && (
                <section
                    aria-label="Live Chat Loka Service LokaBook"
                    className="mb-3 w-[calc(100vw-2rem)] sm:w-[400px] h-[540px] max-h-[82vh] bg-white border border-slate-200/90 rounded-2xl shadow-[0_24px_60px_-15px_rgba(11,50,120,0.35)] flex flex-col overflow-hidden"
                >
                    {/* Gradient Brand Header */}
                    <header className="relative bg-gradient-to-r from-[#0B3278] via-[#0070BA] to-[#0194F3] text-white px-4 py-3.5 flex items-center justify-between gap-3 shrink-0">
                        <div className="flex items-center gap-3 min-w-0">
                            <div className="relative w-10 h-10 rounded-xl bg-white shadow-sm flex items-center justify-center p-2 shrink-0">
                                <ApplicationLogo className="w-full h-full" />
                                <span
                                    aria-hidden="true"
                                    className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-400 border-2 border-[#0070BA]"
                                />
                            </div>
                            <div className="min-w-0">
                                <h2 className="text-sm font-black tracking-tight leading-tight truncate">
                                    Loka Service
                                </h2>
                                <p className="text-[11px] text-sky-100 truncate mt-0.5">
                                    {auth?.user
                                        ? `Halo ${auth.user.name} • Online 24/7`
                                        : 'Asisten Travel LokaBook • Online 24/7'}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-1">
                            <button
                                type="button"
                                onClick={() => void handleReset()}
                                title="Mulai percakapan baru"
                                aria-label="Mulai percakapan baru"
                                className="w-8 h-8 rounded-lg hover:bg-white/15 flex items-center justify-center text-sky-100 hover:text-white transition-colors cursor-pointer"
                            >
                                <RotateCcw className="w-4 h-4" />
                            </button>
                            <button
                                type="button"
                                onClick={() => setOpen(false)}
                                title="Tutup Live Chat"
                                aria-label="Tutup Live Chat"
                                className="w-8 h-8 rounded-lg hover:bg-white/15 flex items-center justify-center text-sky-100 hover:text-white transition-colors cursor-pointer"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                    </header>

                    {/* Chat Messages Stream (min-h-0 ensures footer is never clipped inside flex-col) */}
                    <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-3.5 bg-slate-50/90">
                        {loading && messages.length === 0 ? (
                            <div className="py-12 flex flex-col items-center justify-center gap-2 text-slate-500">
                                <div className="w-8 h-8 rounded-full border-2 border-[#0194F3] border-t-transparent animate-spin" />
                                <p className="text-xs font-medium">Menghubungkan ke Loka Service...</p>
                            </div>
                        ) : (
                            messages.map((msg) => (
                                <div
                                    key={msg.id}
                                    className={`flex flex-col ${
                                        msg.sender === 'user' ? 'items-end' : 'items-start'
                                    }`}
                                >
                                    <div
                                        className={`flex items-end gap-2 max-w-[90%] ${
                                            msg.sender === 'user' ? 'flex-row-reverse' : 'flex-row'
                                        }`}
                                    >
                                        {msg.sender === 'agent' && (
                                            <div className="w-7 h-7 rounded-lg bg-[#E8F6FF] border border-sky-200 flex items-center justify-center p-1 shrink-0 mb-0.5">
                                                <ApplicationLogo className="w-full h-full" />
                                            </div>
                                        )}

                                        <div
                                            className={`px-3.5 py-2.5 text-xs sm:text-[13px] leading-relaxed rounded-2xl ${
                                                msg.sender === 'user'
                                                    ? 'bg-[#0070BA] text-white rounded-br-xs shadow-xs'
                                                    : 'bg-white border border-slate-200/90 text-slate-800 rounded-bl-xs shadow-2xs'
                                            }`}
                                        >
                                            <FormattedMessage text={msg.message} />
                                        </div>
                                    </div>

                                    {msg.sender === 'agent' &&
                                        msg.quickActions &&
                                        msg.quickActions.length > 0 && (
                                            <div className="mt-2 ml-9 flex flex-wrap gap-1.5 max-w-[85%]">
                                                {msg.quickActions.map((action, idx) =>
                                                    action.href ? (
                                                        <Link
                                                            key={`${msg.id}-act-${idx}`}
                                                            href={action.href}
                                                            onClick={() => setOpen(false)}
                                                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#E8F6FF] hover:bg-[#0070BA] text-[#0070BA] hover:text-white border border-sky-200 text-[11px] font-bold transition-colors"
                                                        >
                                                            <span>{action.label}</span>
                                                            <ArrowUpRight className="w-3 h-3" />
                                                        </Link>
                                                    ) : (
                                                        <button
                                                            key={`${msg.id}-act-${idx}`}
                                                            type="button"
                                                            onClick={() =>
                                                                action.prompt && void sendText(action.prompt)
                                                            }
                                                            className="inline-flex items-center px-2.5 py-1 rounded-full bg-white hover:bg-[#E8F6FF] text-[#0070BA] border border-sky-200 text-[11px] font-bold transition-colors cursor-pointer shadow-2xs"
                                                        >
                                                            <span>{action.label}</span>
                                                        </button>
                                                    )
                                                )}
                                            </div>
                                        )}

                                    {msg.time && (
                                        <span
                                            className={`mt-1 text-[10px] text-slate-400 tabular-nums ${
                                                msg.sender === 'user' ? 'px-1' : 'ml-9 px-1'
                                            }`}
                                        >
                                            {msg.time}
                                        </span>
                                    )}
                                </div>
                            ))
                        )}

                        {sending && (
                            <div className="flex items-end gap-2">
                                <div className="w-7 h-7 rounded-lg bg-[#E8F6FF] border border-sky-200 flex items-center justify-center p-1 shrink-0">
                                    <ApplicationLogo className="w-full h-full" />
                                </div>
                                <div className="px-4 py-3 rounded-2xl rounded-bl-xs bg-white border border-slate-200 flex items-center gap-1.5 shadow-2xs">
                                    <span className="w-1.5 h-1.5 rounded-full bg-[#0194F3] animate-pulse [animation-delay:0ms]" />
                                    <span className="w-1.5 h-1.5 rounded-full bg-[#0194F3] animate-pulse [animation-delay:200ms]" />
                                    <span className="w-1.5 h-1.5 rounded-full bg-[#0194F3] animate-pulse [animation-delay:400ms]" />
                                </div>
                            </div>
                        )}
                        <div ref={bottomRef} />
                    </div>

                    {/* Input Footer */}
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            void sendText(input);
                        }}
                        className="px-3.5 pt-3 pb-3.5 bg-white border-t border-slate-200 space-y-2 shrink-0"
                    >
                        <div className="flex items-center gap-2">
                            <input
                                ref={inputRef}
                                type="text"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                placeholder="Tanya Loka Service soal hotel, tiket, atau pesanan..."
                                className="flex-1 h-10 px-3.5 rounded-xl border border-slate-300 bg-slate-50 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0194F3] focus:bg-white"
                            />
                            <button
                                type="submit"
                                disabled={sending || !input.trim()}
                                aria-label="Kirim pesan"
                                className="h-10 w-10 rounded-xl bg-gradient-to-br from-[#0194F3] to-[#0070BA] hover:brightness-105 disabled:opacity-45 text-white flex items-center justify-center transition-all cursor-pointer shrink-0 shadow-xs"
                            >
                                <Send className="w-4 h-4" />
                            </button>
                        </div>
                        <div className="flex items-center justify-between text-[11px] text-slate-500 px-0.5 leading-normal">
                            <span>Email: loka@lokabook.id</span>
                            <Link
                                href="/hubungi-kami"
                                onClick={() => setOpen(false)}
                                className="font-bold text-[#0070BA] hover:underline"
                            >
                                Cara Hubungi Kami
                            </Link>
                        </div>
                    </form>
                </section>
            )}

            {/* Sleek Morphing Floating Launcher (compact icon badge -> expands smoothly on hover) */}
            {open ? (
                <button
                    type="button"
                    onClick={() => setOpen(false)}
                    aria-label="Tutup Live Chat"
                    className="w-12 h-12 rounded-2xl bg-[#0B3278] hover:bg-[#0070BA] text-white shadow-lg border border-white/20 flex items-center justify-center transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0194F3]"
                >
                    <X className="w-5 h-5" />
                </button>
            ) : (
                <button
                    type="button"
                    onClick={() => setOpen(true)}
                    aria-label="Buka Live Chat Loka Service"
                    className="group h-14 max-w-[56px] sm:hover:max-w-[248px] px-2 rounded-2xl bg-gradient-to-r from-[#0B3278] via-[#0070BA] to-[#0194F3] text-white shadow-[0_12px_30px_-8px_rgba(0,112,186,0.55)] border border-white/25 flex items-center gap-2.5 overflow-hidden transition-all duration-300 ease-out cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0194F3] focus-visible:ring-offset-2"
                >
                    <span className="relative w-10 h-10 rounded-xl bg-white shadow-xs flex items-center justify-center p-2 shrink-0">
                        <ApplicationLogo className="w-full h-full" />
                        <span
                            aria-hidden="true"
                            className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-400 border-2 border-white"
                        />
                    </span>

                    <span className="hidden sm:flex items-center gap-2 pr-2 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                        <span className="text-left leading-tight">
                            <span className="block text-xs font-black text-white">
                                Loka Service
                            </span>
                            <span className="block text-[10px] font-medium text-sky-100">
                                Customer Service
                            </span>
                        </span>
                        <ChevronRight className="w-4 h-4 text-sky-100 shrink-0" />
                    </span>
                </button>
            )}
        </div>
    );
}
