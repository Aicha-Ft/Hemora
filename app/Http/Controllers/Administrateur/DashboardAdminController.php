<?php

namespace App\Http\Controllers\Administrateur;

use App\Http\Controllers\Controller;
use App\Models\DemandeSang;
use App\Models\ReponseDon;
use App\Models\User;
use Inertia\Inertia;
use Inertia\Response;

class DashboardAdminController extends Controller
{
    /**
     * Tableau de bord global de l'administrateur.
     */
    public function index(): Response
    {
        $statistiques = [
            'totalDonneurs' => User::where('role', 'donneur')->count(),

            'totalDemandeurs' => User::where('role', 'demandeur')->count(),

            'totalUtilisateurs' => User::whereIn('role', [
                'donneur',
                'demandeur',
                'administrateur',
            ])->count(),

            'totalDemandes' => DemandeSang::count(),

            'demandesEnAttente' => DemandeSang::where(
                'statut',
                'en_attente'
            )->count(),

            'demandesEnCours' => DemandeSang::where(
                'statut',
                'en_cours'
            )->count(),

            'demandesSatisfaites' => DemandeSang::where(
                'statut',
                'satisfaite'
            )->count(),

            'demandesAnnulees' => DemandeSang::where(
                'statut',
                'annulee'
            )->count(),

            'donsRealises' => ReponseDon::where('statut', 'acceptee')
                ->where('don_confirme_par_donneur', true)
                ->where('don_confirme_par_demandeur', true)
                ->whereHas('demandeSang', function ($query) {
                    $query->where('statut', 'satisfaite');
                })
                ->count(),
        ];

        $dernieresDemandes = DemandeSang::with([
            'demandeur:id,nom,prenom,email',
        ])
            ->latest()
            ->take(5)
            ->get();

        $derniersUtilisateurs = User::select([
            'id',
            'nom',
            'prenom',
            'email',
            'role',
            'actif',
            'created_at',
        ])
            ->whereIn('role', ['donneur', 'demandeur'])
            ->latest()
            ->take(5)
            ->get();

        return Inertia::render('administrateur/dashboard', [
            'statistiques' => $statistiques,
            'dernieresDemandes' => $dernieresDemandes,
            'derniersUtilisateurs' => $derniersUtilisateurs,
        ]);
    }
}
