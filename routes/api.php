<?php

use App\Http\Controllers\CheckoutController;
use App\Http\Controllers\CravePayWebhookController;
use App\Http\Controllers\HotelController;
use App\Http\Controllers\TransportController;
use Illuminate\Support\Facades\Route;

Route::get('/hotels/geo', [HotelController::class, 'geo'])->name('api.hotels.geo');
Route::get('/transports/{schedule}/seats', [TransportController::class, 'seats'])->name('api.transports.seats');

Route::middleware(['auth:sanctum', 'customer.only'])->group(function () {
    Route::post('/checkout', [CheckoutController::class, 'process'])->name('api.checkout.process');
    Route::post('/checkout/{orderId}/cancel', [CheckoutController::class, 'cancel'])->name('api.checkout.cancel');
});

// Allow session-authenticated non-admin users to call checkout endpoints
Route::middleware(['web', 'customer.only'])->group(function () {
    Route::post('/checkout', [CheckoutController::class, 'process'])->name('web.checkout.process');
    Route::post('/checkout/{orderId}/cancel', [CheckoutController::class, 'cancel'])->name('web.checkout.cancel');
});

Route::post('/webhooks/crave-pay', [CravePayWebhookController::class, 'handle'])->name('api.webhooks.cravepay');
Route::post('/webhooks/midtrans', [\App\Http\Controllers\MidtransWebhookController::class, 'handle'])->name('api.webhooks.midtrans');
