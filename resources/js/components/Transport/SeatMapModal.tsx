import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link, usePage } from '@inertiajs/react';
import { PageProps } from '@/types';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from '@/components/ui/tooltip';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Check, Armchair, AlertCircle, Loader2 } from 'lucide-react';

interface SeatItem {
    id: number;
    seatNumber: string;
    isBooked: boolean;
}

interface CarriageGroup {
    carriage: string;
    seats: SeatItem[];
}

interface SeatMapModalProps {
    isOpen: boolean;
    onClose: () => void;
    scheduleId: number | null;
    transportType?: string;
    operatorName: string;
    transportCode: string;
    transportClass: string;
    price: number;
    onConfirmSeat: (selectedSeat: { id: number; seatNumber: string; carriage: string }) => void;
}

export default function SeatMapModal({
    isOpen,
    onClose,
    scheduleId,
    transportType = 'TRAIN',
    operatorName,
    transportCode,
    transportClass,
    price,
    onConfirmSeat,
}: SeatMapModalProps) {
    const { auth } = usePage<PageProps>().props;
    const isAdmin = auth?.user?.role === 'ADMIN';
    const [loading, setLoading] = useState(false);
    const [carriages, setCarriages] = useState<CarriageGroup[]>([]);
    const [activeCarriage, setActiveCarriage] = useState<string>('');
    const [selectedSeat, setSelectedSeat] = useState<{
        id: number;
        seatNumber: string;
        carriage: string;
    } | null>(null);

    useEffect(() => {
        if (isOpen && scheduleId) {
            setLoading(true);
            setSelectedSeat(null);
            axios
                .get(`/api/transports/${scheduleId}/seats`)
                .then((res) => {
                    const data = res.data.carriages as CarriageGroup[];
                    setCarriages(data);
                    if (data.length > 0) {
                        setActiveCarriage(data[0].carriage);
                    }
                })
                .catch((err) => {
                    console.error('Failed to load seats', err);
                })
                .finally(() => {
                    setLoading(false);
                });
        }
    }, [isOpen, scheduleId]);

    const formatCurrency = (val: number) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            maximumFractionDigits: 0,
        }).format(val);
    };

    const handleSeatClick = (seat: SeatItem, carriageName: string) => {
        if (seat.isBooked) return;

        if (selectedSeat?.id === seat.id) {
            setSelectedSeat(null);
        } else {
            setSelectedSeat({
                id: seat.id,
                seatNumber: seat.seatNumber,
                carriage: carriageName,
            });
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl p-6">
                <DialogHeader>
                    <div className="flex items-center gap-2">
                        <Badge className="bg-[#E8F6FF] text-[#0194F3] border-[#0194F3]/20 hover:bg-[#E8F6FF] font-bold text-xs">
                            {transportClass}
                        </Badge>
                        <span className="text-xs text-slate-400 font-semibold">{transportCode}</span>
                    </div>
                    <DialogTitle className="text-xl font-black text-slate-900 mt-1">
                        {transportType === 'CAR'
                            ? `Pilih Unit & Paket Sewa: ${operatorName}`
                            : transportType === 'BUS'
                                ? `Pilih Kursi Bus & Travel: ${operatorName}`
                                : transportType === 'SHUTTLE'
                                    ? `Pilih Kursi Antar Jemput: ${operatorName}`
                                    : transportType === 'FLIGHT'
                                        ? `Pilih Kursi Kabin: ${operatorName}`
                                        : `Pilih Kursi: ${operatorName}`}
                    </DialogTitle>
                    <DialogDescription className="text-xs text-slate-600">
                        {transportType === 'CAR'
                            ? 'Klik unit atau paket layanan yang tersedia untuk melanjutkan ke pembayaran.'
                            : 'Klik pada nomor kursi yang tersedia untuk memilih tempat duduk Anda.'}
                    </DialogDescription>
                </DialogHeader>

                {/* Seat Legend */}
                <div className="flex items-center justify-center gap-6 py-3 px-4 bg-slate-50 rounded-xl border border-slate-200 text-xs font-semibold">
                    <div className="flex items-center gap-2">
                        <div className="w-5 h-5 rounded-md border-2 border-slate-300 bg-white" />
                        <span className="text-slate-600">Tersedia</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-5 h-5 rounded-md bg-[#0194F3] border-2 border-[#0194F3] text-white flex items-center justify-center">
                            <Check className="w-3.5 h-3.5" />
                        </div>
                        <span className="text-slate-800 font-bold">Pilihan Anda</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-5 h-5 rounded-md bg-slate-200 border-2 border-slate-300" />
                        <span className="text-slate-400">Sudah Terisi</span>
                    </div>
                </div>

                {loading ? (
                    <div className="py-20 flex flex-col items-center justify-center space-y-3">
                        <Loader2 className="w-8 h-8 text-[#0194F3] animate-spin" />
                        <p className="text-xs font-semibold text-slate-500">Memuat denah kursi interaktif...</p>
                    </div>
                ) : carriages.length === 0 ? (
                    <div className="py-12 text-center text-xs text-slate-500">
                        Tidak ada data kursi untuk jadwal ini.
                    </div>
                ) : (
                    <Tabs value={activeCarriage} onValueChange={setActiveCarriage} className="w-full mt-2">
                        <TabsList className="w-full flex justify-start overflow-x-auto bg-slate-100 p-1 rounded-xl">
                            {carriages.map((c) => (
                                <TabsTrigger
                                    key={c.carriage}
                                    value={c.carriage}
                                    className="text-xs font-bold px-4 py-2 data-[state=active]:bg-white data-[state=active]:text-[#0194F3] data-[state=active]:shadow-xs rounded-lg"
                                >
                                    {c.carriage}
                                </TabsTrigger>
                            ))}
                        </TabsList>

                        <TooltipProvider delayDuration={100}>
                            {carriages.map((group) => (
                                <TabsContent key={group.carriage} value={group.carriage} className="pt-4">
                                    <div className="p-6 bg-slate-50/70 border border-slate-200 rounded-2xl">
                                        <div className="text-center mb-6">
                                            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-widest bg-white px-3 py-1 rounded-full border border-slate-200 shadow-2xs">
                                                {transportType === 'FLIGHT'
                                                    ? 'Depan / Kokpit Pesawat'
                                                    : transportType === 'BUS'
                                                        ? 'Depan / Pengemudi Bus'
                                                        : transportType === 'SHUTTLE'
                                                            ? 'Depan / Area Shuttle'
                                                            : transportType === 'CAR'
                                                                ? 'Daftar Unit & Paket Armada'
                                                                : 'Depan / Kabin Masinis'}
                                            </span>
                                        </div>

                                        {/* Seat Grid: Dynamic Left Seats - Aisle - Right Seats */}
                                        <div className="max-w-md mx-auto space-y-3">
                                            {(() => {
                                                const rowsMap: { [rowNum: string]: SeatItem[] } = {};
                                                group.seats.forEach((seat) => {
                                                    const rowMatch = seat.seatNumber.match(/^(\d+)/);
                                                    const rowNum = rowMatch ? rowMatch[1] : '1';
                                                    if (!rowsMap[rowNum]) rowsMap[rowNum] = [];
                                                    rowsMap[rowNum].push(seat);
                                                });
                                                const rowKeys = Object.keys(rowsMap).sort((a, b) => Number(a) - Number(b));

                                                return rowKeys.map((rowKey) => {
                                                    const rowSeats = rowsMap[rowKey];
                                                    const hasFiveCols = rowSeats.some((s) => /[BE]/i.test(s.seatNumber));
                                                    let leftSeats: SeatItem[] = [];
                                                    let rightSeats: SeatItem[] = [];

                                                    if (hasFiveCols) {
                                                        leftSeats = rowSeats.filter((s) => /[ABC]/i.test(s.seatNumber));
                                                        rightSeats = rowSeats.filter((s) => /[DF]/i.test(s.seatNumber));
                                                    } else if (rowSeats.length === 3) {
                                                        leftSeats = rowSeats.filter((s) => /[A]/i.test(s.seatNumber));
                                                        rightSeats = rowSeats.filter((s) => /[CD]/i.test(s.seatNumber));
                                                    } else {
                                                        const mid = Math.ceil(rowSeats.length / 2);
                                                        leftSeats = rowSeats.slice(0, mid);
                                                        rightSeats = rowSeats.slice(mid);
                                                    }

                                                    return (
                                                        <div key={rowKey} className="flex items-center justify-between gap-4">
                                                            {/* Left Side */}
                                                            <div className="flex gap-2">
                                                                {leftSeats.map((seat) => {
                                                                    const isSelected = selectedSeat?.id === seat.id;
                                                                    return (
                                                                        <Tooltip key={seat.id}>
                                                                            <TooltipTrigger asChild>
                                                                                <button
                                                                                    type="button"
                                                                                    disabled={seat.isBooked}
                                                                                    onClick={() => handleSeatClick(seat, group.carriage)}
                                                                                    className={`w-11 h-11 rounded-xl font-bold text-xs flex flex-col items-center justify-center transition-all ${
                                                                                        seat.isBooked
                                                                                            ? 'bg-slate-200 text-slate-400 cursor-not-allowed border border-slate-300'
                                                                                            : isSelected
                                                                                            ? 'bg-[#0194F3] text-white shadow-md shadow-[#0194F3]/30 scale-105 border-2 border-[#0194F3]'
                                                                                            : 'bg-white text-slate-700 hover:border-[#0194F3] hover:text-[#0194F3] border border-slate-300 shadow-2xs'
                                                                                    }`}
                                                                                >
                                                                                    {isSelected ? (
                                                                                        <Check className="w-4 h-4" />
                                                                                    ) : (
                                                                                        seat.seatNumber
                                                                                    )}
                                                                                </button>
                                                                            </TooltipTrigger>
                                                                            <TooltipContent className="text-xs">
                                                                                <p className="font-bold">Kursi {seat.seatNumber}</p>
                                                                                <p className="text-[11px] text-slate-300">
                                                                                    {seat.isBooked ? 'Sudah Terisi' : 'Tersedia'}
                                                                                </p>
                                                                            </TooltipContent>
                                                                        </Tooltip>
                                                                    );
                                                                })}
                                                            </div>

                                                            {/* Aisle Indicator */}
                                                            <div className="text-[10px] font-bold text-slate-300 tracking-wider">
                                                                LORONG
                                                            </div>

                                                            {/* Right Side */}
                                                            <div className="flex gap-2">
                                                                {rightSeats.map((seat) => {
                                                                    const isSelected = selectedSeat?.id === seat.id;
                                                                    return (
                                                                        <Tooltip key={seat.id}>
                                                                            <TooltipTrigger asChild>
                                                                                <button
                                                                                    type="button"
                                                                                    disabled={seat.isBooked}
                                                                                    onClick={() => handleSeatClick(seat, group.carriage)}
                                                                                    className={`w-11 h-11 rounded-xl font-bold text-xs flex flex-col items-center justify-center transition-all ${
                                                                                        seat.isBooked
                                                                                            ? 'bg-slate-200 text-slate-400 cursor-not-allowed border border-slate-300'
                                                                                            : isSelected
                                                                                            ? 'bg-[#0194F3] text-white shadow-md shadow-[#0194F3]/30 scale-105 border-2 border-[#0194F3]'
                                                                                            : 'bg-white text-slate-700 hover:border-[#0194F3] hover:text-[#0194F3] border border-slate-300 shadow-2xs'
                                                                                    }`}
                                                                                >
                                                                                    {isSelected ? (
                                                                                        <Check className="w-4 h-4" />
                                                                                    ) : (
                                                                                        seat.seatNumber
                                                                                    )}
                                                                                </button>
                                                                            </TooltipTrigger>
                                                                            <TooltipContent className="text-xs">
                                                                                <p className="font-bold">Kursi {seat.seatNumber}</p>
                                                                                <p className="text-[11px] text-slate-300">
                                                                                    {seat.isBooked ? 'Sudah Terisi' : 'Tersedia'}
                                                                                </p>
                                                                            </TooltipContent>
                                                                        </Tooltip>
                                                                    );
                                                                })}
                                                            </div>
                                                        </div>
                                                    );
                                                });
                                            })()}
                                        </div>

                                        <div className="text-center mt-6">
                                            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest bg-white px-3 py-1 rounded-full border border-slate-200 shadow-2xs">
                                                Pintu Belakang
                                            </span>
                                        </div>
                                    </div>
                                </TabsContent>
                            ))}
                        </TooltipProvider>
                    </Tabs>
                )}

                <DialogFooter className="mt-4 pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        {isAdmin ? (
                            <p className="text-xs font-semibold text-slate-600">
                                Mode Pratinjau Administrator: pemesanan hanya untuk akun pengguna.
                            </p>
                        ) : selectedSeat ? (
                            <div className="flex items-center gap-2">
                                <div className="w-8 h-8 rounded-lg bg-[#E8F6FF] text-[#0194F3] flex items-center justify-center font-black text-xs">
                                    {selectedSeat.seatNumber}
                                </div>
                                <div className="text-left">
                                    <p className="text-xs font-bold text-slate-900">
                                        {selectedSeat.carriage} • Kursi {selectedSeat.seatNumber}
                                    </p>
                                    <p className="text-[11px] text-[#0194F3] font-extrabold">
                                        {formatCurrency(price)}
                                    </p>
                                </div>
                            </div>
                        ) : (
                            <p className="text-xs text-slate-400 italic">Belum ada kursi yang dipilih</p>
                        )}
                    </div>

                    <div className="flex items-center gap-2">
                        <Button variant="outline" onClick={onClose} className="h-11 px-4 text-xs font-semibold">
                            Tutup
                        </Button>
                        {isAdmin ? (
                            <Link
                                href="/admin/dashboard"
                                onClick={onClose}
                                className="inline-flex items-center justify-center bg-[#0070BA] hover:bg-[#005B99] text-white font-bold h-11 px-5 rounded-xl text-xs transition-colors"
                            >
                                Kelola di Panel Admin
                            </Link>
                        ) : (
                            <Button
                                disabled={!selectedSeat}
                                onClick={() => {
                                    if (selectedSeat) {
                                        onConfirmSeat(selectedSeat);
                                        onClose();
                                    }
                                }}
                                className="bg-[#C83E06] hover:bg-[#A63203] text-white font-bold h-11 px-6 rounded-xl shadow-md shadow-[#C83E06]/20 text-xs transition-transform active:scale-95 disabled:opacity-50"
                            >
                                {transportType === 'CAR' ? 'Konfirmasi Unit' : 'Konfirmasi Kursi'}
                            </Button>
                        )}
                    </div>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
