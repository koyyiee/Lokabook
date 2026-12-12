<?php

declare(strict_types=1);

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class EnsureNotSuspended
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if ($user && $user->isSuspended() && !$request->routeIs('logout')) {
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
                ->withErrors(['email' => $payload['message']]);
        }

        return $next($request);
    }
}
