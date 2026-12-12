import React, { useState } from 'react';
import { Head, useForm, router } from '@inertiajs/react';
import MainLayout from '@/Layouts/MainLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from '@/components/ui/dialog';
import {
    Bookmark,
    Plus,
    Trash2,
    Edit2,
    User,
    CreditCard,
    Phone,
    Mail,
    CheckCircle2,
} from 'lucide-react';
import { SavedPassenger } from '@/types';

interface SavedPassengersProps {
    passengers: SavedPassenger[];
}

export default function Index({ passengers }: SavedPassengersProps) {
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editingPassenger, setEditingPassenger] = useState<SavedPassenger | null>(null);

    const { data, setData, post, patch, reset, errors, processing } = useForm({
        title: 'MR',
        first_name: '',
        last_name: '',
        id_type: 'KTP',
        id_number: '',
        email: '',
        phone: '',
    });

    const openAddModal = () => {
        setEditingPassenger(null);
        reset();
        setIsDialogOpen(true);
    };

    const openEditModal = (p: SavedPassenger) => {
        setEditingPassenger(p);
        setData({
            title: p.title,
            first_name: p.first_name,
            last_name: p.last_name,
            id_type: p.id_type,
            id_number: p.id_number,
            email: p.email ?? '',
            phone: p.phone ?? '',
        });
        setIsDialogOpen(true);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (editingPassenger) {
            patch(`/saved-passengers/${editingPassenger.id}`, {
                onSuccess: () => {
                    setIsDialogOpen(false);
                    reset();
                },
            });
        } else {
            post('/saved-passengers', {
                onSuccess: () => {
                    setIsDialogOpen(false);
                    reset();
                },
            });
        }
    };

    const handleDelete = (id: number) => {
        if (confirm('Apakah Anda yakin ingin menghapus data penumpang ini?')) {
            router.delete(`/saved-passengers/${id}`);
        }
    };

    return (
        <MainLayout activeNav="passengers">
            <Head title="Saved Passengers - LokaBook" />

            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2">
                            <Bookmark className="w-6 h-6 text-[#0194F3]" />
                            Saved Passengers (Daftar Penumpang Tersimpan)
                        </h1>
                        <p className="text-xs text-slate-500 mt-1">
                            Simpan data identitas Anda & keluarga untuk pengisian form checkout 1-klik cepat tanpa salah ketik.
                        </p>
                    </div>

                    <Button
                        onClick={openAddModal}
                        className="bg-[#0194F3] hover:bg-[#007ecc] text-white font-bold h-10 px-4 rounded-xl shadow-xs text-xs flex items-center gap-2"
                    >
                        <Plus className="w-4 h-4" />
                        Tambah Penumpang
                    </Button>
                </div>

                {passengers.length === 0 ? (
                    <Card className="bg-white border-slate-200 text-center py-16 px-4 rounded-2xl">
                        <CardContent className="space-y-4">
                            <div className="w-16 h-16 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                                <User className="w-8 h-8" />
                            </div>
                            <h3 className="text-base font-bold text-slate-900">
                                Belum Ada Penumpang Tersimpan
                            </h3>
                            <p className="text-xs text-slate-500 max-w-sm mx-auto">
                                Tambahkan data KTP/Paspor Anda untuk mempermudah pemesanan tiket penerbangan dan kereta api.
                            </p>
                            <Button
                                onClick={openAddModal}
                                className="bg-[#0194F3] hover:bg-[#007ecc] text-white font-bold text-xs"
                            >
                                <Plus className="w-4 h-4 mr-1.5" />
                                Tambah Penumpang Pertama
                            </Button>
                        </CardContent>
                    </Card>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {passengers.map((p) => (
                            <Card key={p.id} className="bg-white border-slate-200 shadow-xs hover:shadow-md transition-shadow rounded-2xl">
                                <CardContent className="p-5 flex flex-col justify-between h-full space-y-4">
                                    <div className="flex items-start justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-xl bg-[#E8F6FF] text-[#0194F3] font-bold text-xs flex items-center justify-center">
                                                {p.title}
                                            </div>
                                            <div>
                                                <h3 className="font-extrabold text-slate-900 text-sm">
                                                    {p.first_name} {p.last_name}
                                                </h3>
                                                <Badge variant="outline" className="text-[10px] font-bold border-slate-300 mt-1">
                                                    {p.id_type}: {p.id_number}
                                                </Badge>
                                            </div>
                                        </div>

                                        <div className="flex items-center space-x-1">
                                            <button
                                                type="button"
                                                onClick={() => openEditModal(p)}
                                                className="p-1.5 text-slate-400 hover:text-[#0194F3] transition-colors rounded-lg hover:bg-slate-50"
                                            >
                                                <Edit2 className="w-4 h-4" />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleDelete(p.id)}
                                                className="p-1.5 text-slate-400 hover:text-rose-500 transition-colors rounded-lg hover:bg-slate-50"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>

                                    <div className="text-xs text-slate-500 space-y-1 pt-2 border-t border-slate-100">
                                        {p.email && (
                                            <p className="flex items-center gap-2">
                                                <Mail className="w-3.5 h-3.5 text-slate-400" />
                                                <span>{p.email}</span>
                                            </p>
                                        )}
                                        {p.phone && (
                                            <p className="flex items-center gap-2">
                                                <Phone className="w-3.5 h-3.5 text-slate-400" />
                                                <span>{p.phone}</span>
                                            </p>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )}
            </div>

            {/* Add / Edit Dialog */}
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogContent className="max-w-md bg-white rounded-2xl p-6">
                    <DialogHeader>
                        <DialogTitle className="text-lg font-black text-slate-900">
                            {editingPassenger ? 'Edit Penumpang Tersimpan' : 'Tambah Penumpang Tersimpan'}
                        </DialogTitle>
                    </DialogHeader>

                    <form onSubmit={handleSubmit} className="space-y-4 mt-2">
                        <div className="grid grid-cols-3 gap-2">
                            <div className="space-y-1">
                                <Label className="text-xs font-bold">Gelar</Label>
                                <select
                                    value={data.title}
                                    onChange={(e) => setData('title', e.target.value)}
                                    className="w-full h-10 rounded-lg border border-slate-300 text-xs px-2 bg-white focus:outline-none focus:ring-2 focus:ring-[#0194F3]/20"
                                >
                                    <option value="MR">Tuan (Mr.)</option>
                                    <option value="MRS">Nyonya (Mrs.)</option>
                                    <option value="MISS">Nona (Miss)</option>
                                </select>
                            </div>
                            <div className="space-y-1 col-span-2">
                                <Label className="text-xs font-bold">Jenis Identitas</Label>
                                <select
                                    value={data.id_type}
                                    onChange={(e) => setData('id_type', e.target.value)}
                                    className="w-full h-10 rounded-lg border border-slate-300 text-xs px-2 bg-white focus:outline-none focus:ring-2 focus:ring-[#0194F3]/20"
                                >
                                    <option value="KTP">KTP (e-KTP Indonesia)</option>
                                    <option value="PASSPORT">Paspor Internasional</option>
                                </select>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                            <div className="space-y-1">
                                <Label className="text-xs font-bold">Nama Depan</Label>
                                <Input
                                    value={data.first_name}
                                    onChange={(e) => setData('first_name', e.target.value)}
                                    placeholder="Contoh: Aditya"
                                    className="h-10 text-xs"
                                    required
                                />
                            </div>
                            <div className="space-y-1">
                                <Label className="text-xs font-bold">Nama Belakang</Label>
                                <Input
                                    value={data.last_name}
                                    onChange={(e) => setData('last_name', e.target.value)}
                                    placeholder="Contoh: Pratama"
                                    className="h-10 text-xs"
                                    required
                                />
                            </div>
                        </div>

                        <div className="space-y-1">
                            <Label className="text-xs font-bold">Nomor Identitas ({data.id_type})</Label>
                            <Input
                                value={data.id_number}
                                onChange={(e) => setData('id_number', e.target.value)}
                                placeholder={data.id_type === 'KTP' ? '16 digit NIK KTP' : 'Nomor Paspor'}
                                className="h-10 text-xs font-mono"
                                required
                            />
                        </div>

                        <div className="space-y-1">
                            <Label className="text-xs font-bold">Email (Opsional)</Label>
                            <Input
                                type="email"
                                value={data.email}
                                onChange={(e) => setData('email', e.target.value)}
                                placeholder="aditya@example.com"
                                className="h-10 text-xs"
                            />
                        </div>

                        <div className="space-y-1">
                            <Label className="text-xs font-bold">Nomor Telepon / WhatsApp (Opsional)</Label>
                            <Input
                                type="tel"
                                value={data.phone}
                                onChange={(e) => setData('phone', e.target.value)}
                                placeholder="081234567890"
                                className="h-10 text-xs"
                            />
                        </div>

                        <DialogFooter className="pt-2">
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => setIsDialogOpen(false)}
                                className="text-xs"
                            >
                                Batal
                            </Button>
                            <Button
                                type="submit"
                                disabled={processing}
                                size="sm"
                                className="bg-[#0194F3] hover:bg-[#007ecc] text-white font-bold text-xs"
                            >
                                Simpan Penumpang
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </MainLayout>
    );
}
