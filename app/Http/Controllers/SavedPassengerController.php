<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\SavedPassenger;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SavedPassengerController extends Controller
{
    public function index(Request $request): Response
    {
        $passengers = $request->user()->savedPassengers()->latest()->get();

        return Inertia::render('SavedPassengers/Index', [
            'passengers' => $passengers,
        ]);
    }

    public function listApi(Request $request): JsonResponse
    {
        $passengers = $request->user() ? $request->user()->savedPassengers()->latest()->get() : [];

        return response()->json($passengers);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'in:MR,MRS,MISS'],
            'first_name' => ['required', 'string', 'max:100'],
            'last_name' => ['required', 'string', 'max:100'],
            'id_type' => ['required', 'in:KTP,PASSPORT'],
            'id_number' => ['required', 'string', 'max:50'],
            'email' => ['nullable', 'email', 'max:150'],
            'phone' => ['nullable', 'string', 'max:30'],
        ]);

        $request->user()->savedPassengers()->create($validated);

        return back()->with('success', 'Data penumpang tersimpan berhasil ditambahkan.');
    }

    public function update(Request $request, SavedPassenger $savedPassenger): RedirectResponse
    {
        if ($savedPassenger->user_id !== $request->user()->id) {
            abort(403);
        }

        $validated = $request->validate([
            'title' => ['required', 'in:MR,MRS,MISS'],
            'first_name' => ['required', 'string', 'max:100'],
            'last_name' => ['required', 'string', 'max:100'],
            'id_type' => ['required', 'in:KTP,PASSPORT'],
            'id_number' => ['required', 'string', 'max:50'],
            'email' => ['nullable', 'email', 'max:150'],
            'phone' => ['nullable', 'string', 'max:30'],
        ]);

        $savedPassenger->update($validated);

        return back()->with('success', 'Data penumpang tersimpan berhasil diperbarui.');
    }

    public function destroy(Request $request, SavedPassenger $savedPassenger): RedirectResponse
    {
        if ($savedPassenger->user_id !== $request->user()->id) {
            abort(403);
        }

        $savedPassenger->delete();

        return back()->with('success', 'Data penumpang tersimpan berhasil dihapus.');
    }
}
