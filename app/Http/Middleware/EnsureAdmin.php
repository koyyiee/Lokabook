<?php

declare(strict_types=1);

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class EnsureAdmin
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if (!$user) {
            if ($request->expectsJson()) {
                return response()->json(['message' => 'Silakan masuk sebagai Administrator LokaBook.'], 401);
            }

            return redirect()->route('admin.login');
        }

        if ($user->isSuspended()) {
            $payload = $user->suspensionNoticePayload();
            Auth::guard('web')->logout();
            if ($request->hasSession()) {
                $request->session()->invalidate();
                $request->session()->regenerateToken();
            }

            if ($request->expectsJson()) {
                return response()->json([
                    'message' => $payload['message'],
                    'reason' => $payload['reason'],
                ], 403);
            }

            return redirect()
                ->route('login')
                ->with('suspension_notice', $payload)
                ->with('error', $payload['message'])
                ->withErrors(['email' => $payload['message']]);
        }

        if (!$user->isAdmin()) {
            if ($request->expectsJson()) {
                return response()->json(['message' => 'Akses ditolak. Fitur ini khusus Administrator.'], 403);
            }

            return redirect()
                ->route('partners.index')
                ->with('error', 'Halaman pengelolaan hanya tersedia untuk Administrator LokaBook. Anda melihat portal Loka Partners dalam mode baca.');
        }

        return $next($request);
    }
}
