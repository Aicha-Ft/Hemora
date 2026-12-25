<?php

namespace App\Http\Controllers\Demandeur;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(Request $request): Response
    {
        $demandes = $request->user()->demandesSang();

        // Statistiques générales
        $total = (clone $demandes)->count();

        $enAttente = (clone $demandes)
            ->where('statut', 'en_attente')
            ->count();

        $enCours = (clone $demandes)
            ->where('statut', 'en_cours')
            ->count();

        $satisfaites = (clone $demandes)
            ->where('statut', 'satisfaite')
            ->count();

        $annulees = (clone $demandes)
            ->where('statut', 'annulee')
            ->count();

        $expirees = (clone $demandes)
            ->where('statut', 'expiree')
            ->count();

        // Demandes urgentes encore actives
        $critiques = (clone $demandes)
            ->where('niveau_urgence', 'critique')
            ->whereNotIn('statut', ['annulee', 'expiree'])
            ->count();

        // Taux de satisfaction
        $tauxSatisfaction = $total > 0
            ? round(($satisfaites / $total) * 100, 1)
            : 0;

        // Six demandes les plus récentes
        $demandesRecentes = (clone $demandes)
            ->latest()
            ->take(6)
            ->get([
                'id',
                'nom_beneficiaire',
                'groupe_sanguin',
                'rhesus',
                'quantite_poches',
                'date_besoin',
                'ville',
                'statut',
                'niveau_urgence',
                'created_at',
            ]);

        return Inertia::render('demandeur/dashboard', [
            'statistiques' => [
                'total' => $total,
                'en_attente' => $enAttente,
                'en_cours' => $enCours,
                'satisfaites' => $satisfaites,
                'annulees' => $annulees,
                'expirees' => $expirees,
                'critiques' => $critiques,
                'taux_satisfaction' => $tauxSatisfaction,
            ],

            'demandes' => $demandesRecentes,
        ]);
    }
}
