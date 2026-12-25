<?php

namespace App\Http\Controllers\Demandeur;

use App\Http\Controllers\Controller;
use App\Models\NotificationHemora;
use Illuminate\Http\Request;
use Inertia\Inertia;

class NotificationDemandeurController extends Controller
{
    /**
     * Afficher les notifications du demandeur connecté.
     */
    public function index()
    {
        $utilisateurId = auth()->id();

        $notifications = NotificationHemora::where('utilisateur_id', $utilisateurId)
            ->with('demandeSang:id,nom_beneficiaire,groupe_sanguin,rhesus')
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
                    'demande' => $notification->demandeSang ? [
                        'id' => $notification->demandeSang->id,
                        'nom_beneficiaire' => $notification->demandeSang->nom_beneficiaire,
                        'groupe_sanguin' => $notification->demandeSang->groupe_sanguin,
                        'rhesus' => $notification->demandeSang->rhesus,
                    ] : null,
                ];
            });

        return Inertia::render('demandeur/notifications/index', [
            'notifications' => $notifications,
            'statistiques' => [
                'total' => NotificationHemora::where('utilisateur_id', $utilisateurId)->count(),
                'non_lues' => NotificationHemora::where('utilisateur_id', $utilisateurId)
                    ->where('lue', false)->count(),
                'lues' => NotificationHemora::where('utilisateur_id', $utilisateurId)
                    ->where('lue', true)->count(),
            ],
        ]);
    }

    /**
     * Marquer une notification comme lue.
     */
    public function markAsRead(NotificationHemora $notification)
    {
        abort_unless(
            $notification->utilisateur_id === auth()->id(),
            403
        );

        if (!$notification->lue) {
            $notification->update([
                'lue' => true,
                'lue_le' => now(),
            ]);
        }

        return back()->with('success', 'Notification marquée comme lue.');
    }

    /**
     * Marquer toutes les notifications comme lues.
     */
    public function markAllAsRead()
    {
        NotificationHemora::where('utilisateur_id', auth()->id())
            ->where('lue', false)
            ->update([
                'lue' => true,
                'lue_le' => now(),
            ]);

        return back()->with('success', 'Toutes les notifications ont été marquées comme lues.');
    }
}
