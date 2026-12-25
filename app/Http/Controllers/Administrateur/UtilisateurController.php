<?php

namespace App\Http\Controllers\Administrateur;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class UtilisateurController extends Controller
{
    public function index(Request $request): Response
    {
        $recherche = $request->input('recherche');
        $role = $request->input('role');
        $statut = $request->input('statut');

        $utilisateursQuery = User::query()
            ->whereIn('role', ['donneur', 'demandeur'])
            ->with([
                'profilDonneur:id,utilisateur_id,groupe_sanguin,rhesus,ville,gouvernorat',
            ]);

        if ($recherche) {
            $utilisateursQuery->where(function ($query) use ($recherche) {
                $query->where('nom', 'like', "%{$recherche}%")
                    ->orWhere('prenom', 'like', "%{$recherche}%")
                    ->orWhere('email', 'like', "%{$recherche}%")
                    ->orWhere('telephone', 'like', "%{$recherche}%");
            });
        }

        if (in_array($role, ['donneur', 'demandeur'], true)) {
            $utilisateursQuery->where('role', $role);
        }

        if ($statut === 'actif') {
            $utilisateursQuery->where('actif', true);
        } elseif ($statut === 'inactif') {
            $utilisateursQuery->where('actif', false);
        }

        $utilisateurs = $utilisateursQuery
            ->latest()
            ->paginate(10)
            ->withQueryString();

        $statistiques = [
            'total' => User::whereIn('role', ['donneur', 'demandeur'])->count(),
            'donneurs' => User::where('role', 'donneur')->count(),
            'demandeurs' => User::where('role', 'demandeur')->count(),
            'actifs' => User::whereIn('role', ['donneur', 'demandeur'])
                ->where('actif', true)
                ->count(),
            'inactifs' => User::whereIn('role', ['donneur', 'demandeur'])
                ->where('actif', false)
                ->count(),
        ];

        return Inertia::render('administrateur/utilisateurs/index', [
            'utilisateurs' => $utilisateurs,
            'statistiques' => $statistiques,
            'filtres' => [
                'recherche' => $recherche ?? '',
                'role' => $role ?? 'tous',
                'statut' => $statut ?? 'tous',
            ],
        ]);
    }

    public function show(User $utilisateur): Response
    {
        if (!in_array($utilisateur->role, ['donneur', 'demandeur'], true)) {
            abort(404);
        }

        $donsRealises = collect();
        $demandes = collect();

        $statistiques = [];

        if ($utilisateur->role === 'donneur') {
            $utilisateur->load('profilDonneur');

            $donsRealises = $utilisateur->reponsesDons()
                ->where('statut', 'acceptee')
                ->where('don_confirme_par_donneur', true)
                ->where('don_confirme_par_demandeur', true)
                ->whereHas('demandeSang', function ($query) {
                    $query->where('statut', 'satisfaite');
                })
                ->with('demandeSang')
                ->latest()
                ->get();

            $statistiques = [
                'totalDons' => $donsRealises->count(),
                'totalPoches' => $donsRealises->sum(
                    fn ($reponse) => $reponse->demandeSang?->quantite_poches ?? 0
                ),
            ];
        }

        if ($utilisateur->role === 'demandeur') {
            $demandes = $utilisateur->demandesSang()
                ->with([
                    'reponsesDons' => function ($query) {
                        $query
                            ->where('statut', 'acceptee')
                            ->where('don_confirme_par_donneur', true)
                            ->where('don_confirme_par_demandeur', true)
                            ->whereHas('demandeSang', function ($demandeQuery) {
                                $demandeQuery->where('statut', 'satisfaite');
                            })
                            ->with('donneur:id,nom,prenom,email,telephone');
                    },
                ])
                ->latest()
                ->get();

            $statistiques = [
                'totalDemandes' => $demandes->count(),

                'demandesSatisfaites' => $demandes
                    ->where('statut', 'satisfaite')
                    ->count(),

                'demandesEnAttente' => $demandes
                    ->where('statut', 'en_attente')
                    ->count(),

                'demandesEnCours' => $demandes
                    ->where('statut', 'en_cours')
                    ->count(),

                'totalDonsRecus' => $demandes
                    ->sum(fn ($demande) => $demande->reponsesDons->count()),

                'totalPochesRecues' => $demandes
                    ->filter(fn ($demande) => $demande->reponsesDons->isNotEmpty())
                    ->sum('quantite_poches'),
            ];
        }

        return Inertia::render('administrateur/utilisateurs/show', [
            'utilisateur' => $utilisateur,
            'donsRealises' => $donsRealises,
            'demandes' => $demandes,
            'statistiques' => $statistiques,
        ]);
    }

    public function basculerStatut(User $utilisateur): RedirectResponse
    {
        if (!in_array($utilisateur->role, ['donneur', 'demandeur'], true)) {
            abort(403, 'Cette action n’est pas autorisée pour ce compte.');
        }

        $utilisateur->actif = !$utilisateur->actif;
        $utilisateur->save();

        return back()->with(
            'success',
            $utilisateur->actif
                ? 'Le compte utilisateur a été activé.'
                : 'Le compte utilisateur a été désactivé.'
        );
    }
}