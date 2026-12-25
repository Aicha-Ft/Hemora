<?php

namespace App\Http\Controllers\Donneur;

use App\Http\Controllers\Controller;
use App\Models\NotificationHemora;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class NotificationDonneurController extends Controller
{
    /**
     * Afficher les notifications du donneur connecté.
     */
    public function index(): Response
    {
        $utilisateurId = auth()->id();

        $notifications = NotificationHemora::query()
            ->where('utilisateur_id', $utilisateurId)
            ->latest()
            ->paginate(10)
            ->through(function ($notification) {
                return [
                    'id' => $notification->id,
                    'titre' => $notification->titre,
                    'contenu' => $notification->contenu,
                    'type' => $notification->type,
                    'lue' => $notification->lue,
                    'lue_le' => $notification->lue_le?->format('d/m/Y H:i'),
                    'created_at' => $notification->created_at?->format('d/m/Y H:i'),
                ];
            });

        return Inertia::render('donneur/notifications/index', [
            'notifications' => $notifications,
            'statistiques' => [
                'total' => NotificationHemora::where('utilisateur_id', $utilisateurId)
                    ->count(),

                'non_lues' => NotificationHemora::where('utilisateur_id', $utilisateurId)
                    ->where('lue', false)
                    ->count(),

                'lues' => NotificationHemora::where('utilisateur_id', $utilisateurId)
                    ->where('lue', true)
                    ->count(),
            ],
        ]);
    }

    /**
     * Marquer une notification comme lue.
     */
    public function markAsRead(
        NotificationHemora $notification
    ): RedirectResponse {
        abort_unless(
            (int) $notification->utilisateur_id === (int) auth()->id(),
            403
        );

        if (!$notification->lue) {
            $notification->update([
                'lue' => true,
                'lue_le' => now(),
            ]);
        }

        return back()->with(
            'success',
            'Notification marquée comme lue.'
        );
    }

    /**
     * Marquer toutes les notifications comme lues.
     */
    public function markAllAsRead(): RedirectResponse
    {
        NotificationHemora::where('utilisateur_id', auth()->id())
            ->where('lue', false)
            ->update([
                'lue' => true,
                'lue_le' => now(),
            ]);

        return back()->with(
            'success',
            'Toutes les notifications ont été marquées comme lues.'
        );
    }
}
