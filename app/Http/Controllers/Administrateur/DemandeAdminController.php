<?php

namespace App\Http\Controllers\Administrateur;

use App\Http\Controllers\Controller;
use App\Models\DemandeSang;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Http\Request;
use Illuminate\Http\RedirectResponse;

class DemandeAdminController extends Controller
{
    /**
     * Liste des demandes de sang.
     */
    public function index(Request $request): Response
    {
        $recherche = trim($request->input('recherche', ''));
        $statut = $request->input('statut', 'tous');

        $demandesQuery = DemandeSang::query()
            ->with([
                'demandeur:id,nom,prenom,email,telephone',
            ]);

        // Recherche par bénéficiaire, groupe sanguin, ville
        // ou informations du demandeur.
        if ($recherche !== '') {
            $demandesQuery->where(function ($query) use ($recherche) {
                $query->where('nom_beneficiaire', 'like', "%{$recherche}%")
                    ->orWhere('groupe_sanguin', 'like', "%{$recherche}%")
                    ->orWhere('ville', 'like', "%{$recherche}%")
                    ->orWhereHas('demandeur', function ($demandeurQuery) use ($recherche) {
                        $demandeurQuery
                            ->where('nom', 'like', "%{$recherche}%")
                            ->orWhere('prenom', 'like', "%{$recherche}%")
                            ->orWhere('email', 'like', "%{$recherche}%");
                    });
            });
        }

        // Filtrage par statut.
        $statutsAutorises = [
            'en_attente',
            'en_cours',
            'satisfaite',
            'annulee',
            'expiree',
        ];

        if (in_array($statut, $statutsAutorises, true)) {
            $demandesQuery->where('statut', $statut);
        }

        $demandes = $demandesQuery
            ->latest()
            ->paginate(10)
            ->withQueryString();

        // Statistiques globales.
        $statistiques = [
            'total' => DemandeSang::count(),

            'enAttente' => DemandeSang::where(
                'statut',
                'en_attente'
            )->count(),

            'enCours' => DemandeSang::where(
                'statut',
                'en_cours'
            )->count(),

            'satisfaites' => DemandeSang::where(
                'statut',
                'satisfaite'
            )->count(),

            'annulees' => DemandeSang::where(
                'statut',
                'annulee'
            )->count(),

            'expirees' => DemandeSang::where(
                'statut',
                'expiree'
            )->count(),
        ];

        return Inertia::render('administrateur/demandes/index', [
            'demandes' => $demandes,
            'statistiques' => $statistiques,

            'filtres' => [
                'recherche' => $recherche,
                'statut' => $statut,
            ],
        ]);
    }

    /**
     * Consulter les détails d'une demande.
     */
    public function show(DemandeSang $demande): Response
    {
        $demande->load([
            'demandeur',
            'reponsesDons.donneur.profilDonneur',
        ]);

        return Inertia::render('administrateur/demandes/show', [
            'demande' => $demande,
        ]);
    }

    /**
     * Modifier le statut d'une demande.
     */
    public function modifierStatut(
        Request $request,
        DemandeSang $demande
    ): RedirectResponse {
        $donnees = $request->validate([
            'statut' => [
                'required',
                'in:en_attente,en_cours,satisfaite,annulee,expiree',
            ],
        ]);

        $nouveauStatut = $donnees['statut'];

        // Une demande ne peut être déclarée satisfaite
        // que si le donneur et le demandeur ont confirmé le don.
        if ($nouveauStatut === 'satisfaite') {
            $donConfirme = $demande->reponsesDons()
                ->where('statut', 'acceptee')
                ->where('don_confirme_par_donneur', true)
                ->where('don_confirme_par_demandeur', true)
                ->exists();

            if (!$donConfirme) {
                return back()->withErrors([
                    'statut' => 'Impossible de déclarer cette demande satisfaite : les deux confirmations du don sont nécessaires.',
                ]);
            }
        }

        $demande->update([
            'statut' => $nouveauStatut,
        ]);

        return back()->with(
            'success',
            'Le statut de la demande a été modifié avec succès.'
        );
    }
}
