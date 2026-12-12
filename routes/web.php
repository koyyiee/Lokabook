<?php

use App\Http\Controllers\BookingController;
use App\Http\Controllers\CheckoutController;
use App\Http\Controllers\HotelController;
use App\Http\Controllers\PartnerDashboardController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\SavedPassengerController;
use App\Http\Controllers\SupportController;
use App\Http\Controllers\TransportController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    $featuredHotels = [];
    try {
        $result = app(\App\Services\LokaStayService::class)->searchProperties([
            'location' => 'Semua Hotel Indonesia',
            'checkInDate' => now()->addDay()->format('Y-m-d'),
            'checkOutDate' => now()->addDays(2)->format('Y-m-d'),
            'sort' => 'POPULARITY',
        ]);
        $featuredHotels = array_slice($result['hotels'] ?? [], 0, 6);
    } catch (\Throwable $e) {
        $featuredHotels = [];
    }

    return Inertia::render('Welcome', [
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
        'laravelVersion' => Application::VERSION,
        'phpVersion' => PHP_VERSION,
        'featuredHotels' => $featuredHotels,
    ]);
});

// Hotel Discovery & Details (Loka Stays)
Route::get('/hotels', [HotelController::class, 'index'])->name('hotels.index');
Route::get('/hotels/{propertyId}', [HotelController::class, 'show'])->name('hotels.show');

// Transport (Loka Flight & Train)
Route::get('/transports', [TransportController::class, 'index'])->name('transports.index');

// Checkout & Midtrans Payment Gateway (Requires Login & Non-Admin Customer Account)
Route::middleware(['auth', 'customer.only'])->group(function () {
    Route::get('/checkout', [CheckoutController::class, 'show'])->name('checkout.show');
    Route::post('/checkout/{orderId}/cancel', [CheckoutController::class, 'cancel'])->name('checkout.cancel');
    Route::post('/checkout/{orderId}/confirm-client', [CheckoutController::class, 'confirmClientPayment'])->name('checkout.confirm-client');
    Route::post('/checkout/{orderId}/upload-proof', [CheckoutController::class, 'uploadPaymentProof'])->name('checkout.upload-proof');
    Route::get('/checkout/payment/{bookingId}', [CheckoutController::class, 'payment'])->name('checkout.payment');
    Route::post('/checkout/payment/{bookingId}/simulate', [CheckoutController::class, 'simulateSuccess'])->name('checkout.payment.simulate');
});

// My Bookings & Smart Trip Timeline (accessible by search or auth)
Route::get('/bookings', [BookingController::class, 'index'])->name('bookings.index');
Route::get('/bookings/{booking}/pdf', [BookingController::class, 'downloadPdf'])->name('bookings.pdf');
Route::get('/bookings/{booking}/proof', [BookingController::class, 'showProof'])->middleware('auth')->name('bookings.proof');
Route::post('/bookings/{booking}/cancel', [BookingController::class, 'cancel'])->name('bookings.cancel');

// Public & User Read-Only Loka Partners Portal (shows own transactions only)
Route::get('/partners', [PartnerDashboardController::class, 'partners'])->name('partners.index');

// Cara Hubungi Kami & Live Chat AI LokaCare
Route::get('/hubungi-kami', [SupportController::class, 'index'])->name('support.contact');
Route::get('/support/chat', [SupportController::class, 'chatHistory'])->name('support.chat.history');
Route::post('/support/chat', [SupportController::class, 'sendMessage'])->name('support.chat.send');
Route::post('/support/chat/reset', [SupportController::class, 'resetChat'])->name('support.chat.reset');

// Administrator Operations Dashboard & CRUD (Protected by EnsureAdmin middleware)
Route::middleware(['admin'])->group(function () {
    Route::get('/admin/dashboard', [PartnerDashboardController::class, 'index'])->name('admin.dashboard');
    Route::post('/admin/properties', [PartnerDashboardController::class, 'storeProperty'])->name('admin.properties.store');
    Route::patch('/admin/properties/{property}', [PartnerDashboardController::class, 'updateProperty'])->name('admin.properties.update');
    Route::patch('/admin/properties/{property}/toggle', [PartnerDashboardController::class, 'toggleProperty'])->name('admin.properties.toggle');
    Route::delete('/admin/properties/{property}', [PartnerDashboardController::class, 'destroyProperty'])->name('admin.properties.destroy');
    Route::post('/admin/schedules', [PartnerDashboardController::class, 'storeSchedule'])->name('admin.schedules.store');
    Route::patch('/admin/schedules/{schedule}', [PartnerDashboardController::class, 'updateSchedule'])->name('admin.schedules.update');
    Route::delete('/admin/schedules/{schedule}', [PartnerDashboardController::class, 'destroySchedule'])->name('admin.schedules.destroy');
    Route::patch('/admin/users/{user}/toggle-suspend', [PartnerDashboardController::class, 'toggleUserSuspension'])->name('admin.users.toggle-suspend');
    Route::patch('/admin/users/{user}/role', [PartnerDashboardController::class, 'updateUserRole'])->name('admin.users.role');
    Route::delete('/admin/users/{user}', [PartnerDashboardController::class, 'destroyUser'])->name('admin.users.destroy');
    Route::post('/admin/bookings', [PartnerDashboardController::class, 'storeBooking'])->name('admin.bookings.store');
    Route::post('/admin/bookings/stop-abandoned', [PartnerDashboardController::class, 'stopAllAbandonedPayments'])->name('admin.bookings.stop-abandoned');
    Route::post('/admin/bookings/{booking}/stop-payment', [PartnerDashboardController::class, 'stopAbandonedPayment'])->name('admin.bookings.stop-payment');
    Route::get('/admin/bookings/{booking}/proof', [PartnerDashboardController::class, 'showPaymentProof'])->name('admin.bookings.proof');
    Route::post('/admin/bookings/{booking}/approve-payment', [PartnerDashboardController::class, 'approvePaymentProof'])->name('admin.bookings.approve-payment');
    Route::post('/admin/bookings/{booking}/reject-payment', [PartnerDashboardController::class, 'rejectPaymentProof'])->name('admin.bookings.reject-payment');
    Route::post('/admin/bookings/{booking}/resend-ticket', [PartnerDashboardController::class, 'resendCheckInTicket'])->name('admin.bookings.resend-ticket');
    Route::patch('/admin/bookings/{booking}', [PartnerDashboardController::class, 'updateBooking'])->name('admin.bookings.update');
    Route::delete('/admin/bookings/{booking}', [PartnerDashboardController::class, 'destroyBooking'])->name('admin.bookings.destroy');
});

// Saved Passengers (Auth Only)
Route::middleware('auth')->group(function () {
    Route::get('/saved-passengers', [SavedPassengerController::class, 'index'])->name('saved-passengers.index');
    Route::post('/saved-passengers', [SavedPassengerController::class, 'store'])->name('saved-passengers.store');
    Route::patch('/saved-passengers/{savedPassenger}', [SavedPassengerController::class, 'update'])->name('saved-passengers.update');
    Route::delete('/saved-passengers/{savedPassenger}', [SavedPassengerController::class, 'destroy'])->name('saved-passengers.destroy');
});

Route::get('/dashboard', function () {
    return redirect('/');
})->name('dashboard');

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

require __DIR__.'/auth.php';
