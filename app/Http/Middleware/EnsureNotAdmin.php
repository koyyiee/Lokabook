<?php

declare(strict_types=1);

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureNotAdmin
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if ($user && $user->isAdmin()) {
            $msg = 'Akun Administrator hanya dapat melihat katalog dan mengelola data di Panel Admin (tidak dapat melakukan pemesanan).';

            if ($request->expectsJson() || $request->is('api/*') || !$request->isMethod('GET')) {
                return response()->json([
                    'success' => false,
                    'message' => $msg,
                    'admin_blocked' => true,
                    'redirect_url' => route('admin.dashboard'),
                ], 403);
            }

            return redirect()->route('admin.dashboard')->with('error', $msg);
        }

        return $next($request);
    }
}
