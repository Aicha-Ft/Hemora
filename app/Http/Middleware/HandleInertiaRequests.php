<?php

namespace App\Http\Middleware;

use App\Models\NotificationHemora;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    public function share(Request $request): array
    {
        return [
            ...parent::share($request),

            'name' => config('app.name'),

            'auth' => [
                'user' => fn () => $request->user()
                    ? (function () use ($request) {
                        $utilisateur = $request->user()->fresh();

                        return [
                            'id' => $utilisateur->id,
                            'nom' => $utilisateur->nom,
                            'prenom' => $utilisateur->prenom,
                            'email' => $utilisateur->email,
                            'telephone' => $utilisateur->telephone,

                            'photo_profil' => $utilisateur->photo_profil
                                ? Storage::disk('public')->url(
                                    $utilisateur->photo_profil
                                )
                                : null,

                            'role' => $utilisateur->role,
                            'actif' => $utilisateur->actif,
                            'email_verified_at' => $utilisateur->email_verified_at,
                        ];
                    })()
                    : null,
            ],

            'notificationsNonLues' => fn () => $request->user()
                ? NotificationHemora::query()
                    ->where('utilisateur_id', $request->user()->id)
                    ->where('lue', false)
                    ->count()
                : 0,

            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'info' => fn () => $request->session()->get('info'),
                'error' => fn () => $request->session()->get('error'),
            ],

            'sidebarOpen' => ! $request->hasCookie('sidebar_state')
                || $request->cookie('sidebar_state') === 'true',
        ];
    }
}
