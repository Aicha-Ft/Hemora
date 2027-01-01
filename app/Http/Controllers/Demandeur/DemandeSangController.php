<?php

namespace App\Http\Controllers\Demandeur;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreDemandeSangRequest;
use App\Models\DemandeSang;
use App\Models\NotificationHemora;
use App\Models\ProfilDonneur;
use App\Models\ReponseDon;
use App\Services\Matching\MatchingDonneurService;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class DemandeSangController extends Controller
{
    /**
     * Afficher les donneurs acceptés pour les demandes encore en cours.
     */
    public function donsAOrganiser(Request $request): Response
    {
        $demandes = DemandeSang::query()
            ->where('demandeur_id', $request->user()->id)
            ->where('statut', 'en_cours')
            ->with([
                'reponsesDons' => function ($query) {
                    $query->where('statut', 'acceptee')
                        ->with('donneur:id,nom,prenom,email,telephone');
                },
            ])
            ->latest()
            ->get();

        $dons = $demandes->flatMap(function ($demande) {
            return $demande->reponsesDons->map(function ($reponse) use ($demande) {
                $donneur = $reponse->donneur;

                return [
                    'reponse_id' => $reponse->id,
                    'date_acceptation' => $reponse->updated_at?->format('d/m/Y à H:i'),
                    'message' => $reponse->message,

                    'don_confirme_par_donneur' => (bool) $reponse->don_confirme_par_donneur,
                    'don_confirme_par_demandeur' => (bool) $reponse->don_confirme_par_demandeur,

                    'date_confirmation_donneur' => $reponse->date_confirmation_donneur?->format('d/m/Y à H:i'),
                    'date_confirmation_demandeur' => $reponse->date_confirmation_demandeur?->format('d/m/Y à H:i'),

                    'demande' => [
                        'id' => $demande->id,
                        'nom_beneficiaire' => $demande->nom_beneficiaire,
                        'groupe_sanguin' => $demande->groupe_sanguin,
                        'rhesus' => $demande->rhesus,
                        'quantite_poches' => $demande->quantite_poches,
                        'date_besoin' => $demande->date_besoin?->format('Y-m-d'),
                        'ville' => $demande->ville,
                        'nom_etablissement' => $demande->nom_etablissement,
                        'adresse_etablissement' => $demande->adresse_etablissement,
                        'statut' => $demande->statut,
                    ],

                    'donneur' => $donneur ? [
                        'id' => $donneur->id,
                        'nom' => $donneur->nom,
                        'prenom' => $donneur->prenom,
                        'email' => $donneur->email,
                        'telephone' => $donneur->telephone,
                    ] : null,
                ];
            });
        })->values();

        return Inertia::render('demandeur/dons-a-organiser/index', [
            'dons' => $dons,
            'total' => $dons->count(),
        ]);
    }

    /**
     * Confirmer la réception du don par le demandeur.
     *
     * Si le donneur a déjà confirmé le don, la demande devient satisfaite.
     */
    public function confirmerReception(
        Request $request,
        DemandeSang $demande,
        ReponseDon $reponse
    ): RedirectResponse {
        abort_unless(
            (int) $demande->demandeur_id === (int) $request->user()->id,
            403
        );

        $resultat = DB::transaction(function () use ($demande, $reponse) {

            $demandeVerrouillee = DemandeSang::query()
                ->whereKey($demande->id)
                ->lockForUpdate()
                ->firstOrFail();

            if ($demandeVerrouillee->statut !== 'en_cours') {
                return 'demande_indisponible';
            }

            $reponseVerrouillee = ReponseDon::query()
                ->whereKey($reponse->id)
                ->where('demande_sang_id', $demandeVerrouillee->id)
                ->lockForUpdate()
                ->firstOrFail();

            if ($reponseVerrouillee->statut !== 'acceptee') {
                return 'reponse_indisponible';
            }

            if ($reponseVerrouillee->don_confirme_par_demandeur) {
                return 'deja_confirmee';
            }

            $reponseVerrouillee->update([
                'don_confirme_par_demandeur' => true,
                'date_confirmation_demandeur' => now(),
            ]);

            $reponseVerrouillee->load('donneur');

            if ($reponseVerrouillee->don_confirme_par_donneur) {

                // Les deux parties ont confirmé : le don est terminé.
                $demandeVerrouillee->update([
                    'statut' => 'satisfaite',
                ]);

                if ($reponseVerrouillee->donneur) {
                    NotificationHemora::create([
                        'utilisateur_id' => $reponseVerrouillee->donneur->id,
                        'demande_sang_id' => $demandeVerrouillee->id,
                        'titre' => 'Don confirmé et terminé',
                        'contenu' => 'Le demandeur a confirmé la réception du don concernant '
                            . $demandeVerrouillee->nom_beneficiaire
                            . '. Les deux confirmations ont été enregistrées. La demande est maintenant satisfaite.',
                        'type' => 'demande_satisfaite',
                        'lue' => false,
                        'lue_le' => null,
                    ]);
                }

                return 'don_termine';
            }

            // Le demandeur a confirmé, mais le donneur doit encore confirmer.
            if ($reponseVerrouillee->donneur) {
                NotificationHemora::create([
                    'utilisateur_id' => $reponseVerrouillee->donneur->id,
                    'demande_sang_id' => $demandeVerrouillee->id,
                    'titre' => 'Réception du don confirmée',
                    'contenu' => 'Le demandeur a confirmé avoir reçu le don concernant '
                        . $demandeVerrouillee->nom_beneficiaire
                        . '. Veuillez confirmer également que vous avez effectué le don.',
                    'type' => 'rappel',
                    'lue' => false,
                    'lue_le' => null,
                ]);
            }

            return 'confirmation_enregistree';
        });

        if ($resultat === 'demande_indisponible') {
            return back()->with(
                'error',
                'Cette demande n’est plus en cours.'
            );
        }

        if ($resultat === 'reponse_indisponible') {
            return back()->with(
                'error',
                'Cette réponse ne correspond pas à un don accepté.'
            );
        }

        if ($resultat === 'deja_confirmee') {
            return back()->with(
                'error',
                'Vous avez déjà confirmé la réception de ce don.'
            );
        }

        if ($resultat === 'don_termine') {
            return redirect()
                ->route('demandeur.dons-a-organiser')
                ->with(
                    'success',
                    'La réception et la réalisation du don ont été confirmées. La demande est maintenant satisfaite.'
                );
        }

        return back()->with(
            'success',
            'Votre réception du don a été confirmée. Le donneur a été informé et doit également confirmer le don.'
        );
    }

    /**
     * Afficher les demandes du demandeur connecté.
     */
    public function index(Request $request): Response
    {
        $demandeurId = auth()->id();

        $query = DemandeSang::query()
            ->where('demandeur_id', $demandeurId)
            ->withCount('reponsesDons')
            ->latest();

        if ($request->filled('search')) {
            $search = trim($request->search);

            $query->where(function ($q) use ($search) {
                $q->where('nom_beneficiaire', 'like', "%{$search}%")
                    ->orWhere('ville', 'like', "%{$search}%")
                    ->orWhere('nom_etablissement', 'like', "%{$search}%");
            });
        }

        if ($request->filled('statut')) {
            $query->where('statut', $request->statut);
        }

        if ($request->filled('urgence')) {
            $query->where('niveau_urgence', $request->urgence);
        }

        $demandes = $query
            ->paginate(8)
            ->withQueryString()
            ->through(function ($demande) {
                return [
                    'id' => $demande->id,
                    'nom_beneficiaire' => $demande->nom_beneficiaire,
                    'groupe_sanguin' => $demande->groupe_sanguin,
                    'rhesus' => $demande->rhesus,
                    'quantite_poches' => $demande->quantite_poches,
                    'date_besoin' => $demande->date_besoin?->format('Y-m-d'),
                    'niveau_urgence' => $demande->niveau_urgence,
                    'ville' => $demande->ville,
                    'nom_etablissement' => $demande->nom_etablissement,
                    'adresse_etablissement' => $demande->adresse_etablissement,
                    'description' => $demande->description,
                    'statut' => $demande->statut,
                    'reponses_dons_count' => $demande->reponses_dons_count,
                    'created_at' => $demande->created_at?->format('d/m/Y'),
                ];
            });

        $statistiques = [
            'total' => DemandeSang::where('demandeur_id', $demandeurId)->count(),

            'en_attente' => DemandeSang::where('demandeur_id', $demandeurId)
                ->where('statut', 'en_attente')->count(),

            'en_cours' => DemandeSang::where('demandeur_id', $demandeurId)
                ->where('statut', 'en_cours')->count(),

            'satisfaites' => DemandeSang::where('demandeur_id', $demandeurId)
                ->where('statut', 'satisfaite')->count(),
        ];

        return Inertia::render('demandeur/demandes/index', [
            'demandes' => $demandes,
            'statistiques' => $statistiques,
            'filtres' => [
                'search' => $request->search ?? '',
                'statut' => $request->statut ?? '',
                'urgence' => $request->urgence ?? '',
            ],
        ]);
    }

    /**
     * Afficher le formulaire de création.
     */
    public function create(): Response
    {
        return Inertia::render('demandeur/demandes/create');
    }

    /**
     * Enregistrer une nouvelle demande et notifier les donneurs compatibles.
     */
    public function store(StoreDemandeSangRequest $request): RedirectResponse
    {
        DB::transaction(function () use ($request) {
            $demande = DemandeSang::create([
                ...$request->validated(),
                'demandeur_id' => auth()->id(),
                'statut' => 'en_attente',
            ]);

            $compatibilitesDonneurs = [
                'O' => ['O'],
                'A' => ['A', 'O'],
                'B' => ['B', 'O'],
                'AB' => ['A', 'B', 'AB', 'O'],
            ];

            $groupesCompatibles = $compatibilitesDonneurs[$demande->groupe_sanguin] ?? [];

            $rhesusCompatibles = $demande->rhesus === 'positif'
                ? ['positif', 'negatif']
                : ['negatif'];

            if (empty($groupesCompatibles)) {
                return;
            }

            $profilsCompatibles = ProfilDonneur::query()
                ->where('disponible', true)
                ->whereIn('groupe_sanguin', $groupesCompatibles)
                ->whereIn('rhesus', $rhesusCompatibles)
                ->whereHas('utilisateur', function ($query) {
                    $query->where('actif', true);
                })
                ->with('utilisateur')
                ->get();

            foreach ($profilsCompatibles as $profil) {
                $donneur = $profil->utilisateur;

                if (!$donneur) {
                    continue;
                }

                NotificationHemora::create([
                    'utilisateur_id' => $donneur->id,
                    'demande_sang_id' => $demande->id,
                    'titre' => 'Nouvelle demande de don compatible',
                    'contenu' => 'Une nouvelle demande de sang compatible avec votre groupe sanguin '
                        . $profil->groupe_sanguin . ' ' . $profil->rhesus
                        . ' a été publiée pour le bénéficiaire '
                        . $demande->nom_beneficiaire
                        . ' à ' . $demande->ville . '.',
                    'type' => 'nouvelle_demande',
                    'lue' => false,
                    'lue_le' => null,
                ]);
            }
        });

        return redirect()
            ->route('demandeur.demandes.index')
            ->with('success', 'Votre demande de sang a été créée avec succès. Les donneurs compatibles ont été notifiés.');
    }

    /**
     * Afficher les détails d'une demande et les donneurs intéressés.
     */
    public function show(DemandeSang $demande): Response
    {
        abort_unless(
            (int) $demande->demandeur_id === (int) auth()->id(),
            403
        );

        $demande->load([
            'reponsesDons.donneur:id,nom,prenom,email,telephone',
        ]);

        $demande->loadCount('reponsesDons');

        return Inertia::render('demandeur/demandes/show', [
            'demande' => [
                'id' => $demande->id,
                'nom_beneficiaire' => $demande->nom_beneficiaire,
                'groupe_sanguin' => $demande->groupe_sanguin,
                'rhesus' => $demande->rhesus,
                'quantite_poches' => $demande->quantite_poches,
                'date_besoin' => $demande->date_besoin?->format('Y-m-d'),
                'niveau_urgence' => $demande->niveau_urgence,
                'ville' => $demande->ville,
                'nom_etablissement' => $demande->nom_etablissement,
                'adresse_etablissement' => $demande->adresse_etablissement,
                'description' => $demande->description,
                'statut' => $demande->statut,
                'reponses_dons_count' => $demande->reponses_dons_count,
                'created_at' => $demande->created_at?->format('d/m/Y à H:i'),

                'reponses_dons' => $demande->reponsesDons->map(
                    function ($reponse) {
                        return [
                            'id' => $reponse->id,
                            'message' => $reponse->message,
                            'statut' => $reponse->statut,
                            'created_at' => $reponse->created_at?->format('d/m/Y à H:i'),

                            'don_confirme_par_donneur' => (bool) $reponse->don_confirme_par_donneur,
                            'don_confirme_par_demandeur' => (bool) $reponse->don_confirme_par_demandeur,

                            'date_confirmation_donneur' => $reponse->date_confirmation_donneur?->format('d/m/Y à H:i'),
                            'date_confirmation_demandeur' => $reponse->date_confirmation_demandeur?->format('d/m/Y à H:i'),

                            'donneur' => $reponse->donneur ? [
                                'id' => $reponse->donneur->id,
                                'nom' => $reponse->donneur->nom,
                                'prenom' => $reponse->donneur->prenom,
                                'email' => $reponse->donneur->email,
                                'telephone' => $reponse->donneur->telephone,
                            ] : null,
                        ];
                    }
                )->values(),
            ],
        ]);
    }

    /**
     * Accepter la réponse d'un donneur.
     * Les autres réponses restent en attente et peuvent être traitées séparément.
     */
    public function accepterReponse(
        DemandeSang $demande,
        ReponseDon $reponse
    ): RedirectResponse {
        abort_unless(
            (int) $demande->demandeur_id === (int) auth()->id(),
            403
        );

        $resultat = DB::transaction(function () use ($demande, $reponse) {
            $demandeVerrouillee = DemandeSang::query()
                ->whereKey($demande->id)
                ->lockForUpdate()
                ->firstOrFail();

            if (!in_array($demandeVerrouillee->statut, ['en_attente', 'en_cours'], true)) {
                return 'demande_indisponible';
            }

            $reponseVerrouillee = ReponseDon::query()
                ->whereKey($reponse->id)
                ->where('demande_sang_id', $demandeVerrouillee->id)
                ->lockForUpdate()
                ->firstOrFail();

            if ($reponseVerrouillee->statut !== 'en_attente') {
                return 'reponse_deja_traitee';
            }

            $reponseVerrouillee->update([
                'statut' => 'acceptee',
            ]);

            $demandeVerrouillee->update([
                'statut' => 'en_cours',
            ]);

            $reponseVerrouillee->load('donneur');

            if ($reponseVerrouillee->donneur) {
                NotificationHemora::create([
                    'utilisateur_id' => $reponseVerrouillee->donneur->id,
                    'demande_sang_id' => $demandeVerrouillee->id,
                    'titre' => 'Votre réponse a été acceptée',
                    'contenu' => 'Votre proposition de don pour le bénéficiaire '
                        . $demandeVerrouillee->nom_beneficiaire
                        . ' a été acceptée par le demandeur. Vous pouvez le contacter pour organiser le don.',
                    'type' => 'reponse_acceptee',
                    'lue' => false,
                    'lue_le' => null,
                ]);
            }

            return 'ok';
        });

        if ($resultat === 'demande_indisponible') {
            return back()->with(
                'error',
                'Cette demande ne peut plus recevoir de réponse.'
            );
        }

        if ($resultat === 'reponse_deja_traitee') {
            return back()->with(
                'error',
                'Cette réponse a déjà été traitée.'
            );
        }

        return back()->with(
            'success',
            'La réponse du donneur a été acceptée. Les autres réponses restent en attente.'
        );
    }

    /**
     * Refuser uniquement la réponse sélectionnée.
     */
    public function refuserReponse(
        DemandeSang $demande,
        ReponseDon $reponse
    ): RedirectResponse {
        abort_unless(
            (int) $demande->demandeur_id === (int) auth()->id(),
            403
        );

        $resultat = DB::transaction(function () use ($demande, $reponse) {
            $demandeVerrouillee = DemandeSang::query()
                ->whereKey($demande->id)
                ->lockForUpdate()
                ->firstOrFail();

            if (!in_array($demandeVerrouillee->statut, ['en_attente', 'en_cours'], true)) {
                return 'demande_indisponible';
            }

            $reponseVerrouillee = ReponseDon::query()
                ->whereKey($reponse->id)
                ->where('demande_sang_id', $demandeVerrouillee->id)
                ->lockForUpdate()
                ->firstOrFail();

            if ($reponseVerrouillee->statut !== 'en_attente') {
                return 'reponse_deja_traitee';
            }

            $reponseVerrouillee->update([
                'statut' => 'refusee',
            ]);

            $reponseVerrouillee->load('donneur');

            if ($reponseVerrouillee->donneur) {
                NotificationHemora::create([
                    'utilisateur_id' => $reponseVerrouillee->donneur->id,
                    'demande_sang_id' => $demandeVerrouillee->id,
                    'titre' => 'Votre réponse a été refusée',
                    'contenu' => 'Votre proposition de don pour le bénéficiaire '
                        . $demandeVerrouillee->nom_beneficiaire
                        . ' n’a pas été retenue par le demandeur.',
                    'type' => 'reponse_refusee',
                    'lue' => false,
                    'lue_le' => null,
                ]);
            }

            return 'ok';
        });

        if ($resultat === 'demande_indisponible') {
            return back()->with(
                'error',
                'Cette demande ne peut plus recevoir de réponse.'
            );
        }

        if ($resultat === 'reponse_deja_traitee') {
            return back()->with(
                'error',
                'Cette réponse a déjà été traitée.'
            );
        }

        return back()->with(
            'success',
            'La réponse du donneur a été refusée.'
        );
    }

    /**
     * Annuler une demande sans supprimer son historique.
     * Notifier les donneurs qui s'étaient intéressés à cette demande.
     */
    public function destroy(DemandeSang $demande): RedirectResponse
    {
        abort_unless(
            (int) $demande->demandeur_id === (int) auth()->id(),
            403
        );

        if ($demande->statut !== 'en_attente') {
            return back()->with(
                'error',
                'Seules les demandes en attente peuvent être annulées.'
            );
        }

        DB::transaction(function () use ($demande) {
            $reponses = $demande->reponsesDons()
                ->whereIn('statut', ['en_attente', 'acceptee'])
                ->with('donneur')
                ->get();

            $demande->update([
                'statut' => 'annulee',
            ]);

            foreach ($reponses as $reponse) {
                $donneur = $reponse->donneur;

                if (!$donneur) {
                    continue;
                }

                NotificationHemora::create([
                    'utilisateur_id' => $donneur->id,
                    'demande_sang_id' => $demande->id,
                    'titre' => 'Demande de don annulée',
                    'contenu' => 'La demande de don de sang concernant '
                        . $demande->nom_beneficiaire
                        . ' (' . $demande->groupe_sanguin . ' '
                        . $demande->rhesus . ') à '
                        . $demande->ville
                        . ' a été annulée par le demandeur.',
                    'type' => 'demande_annulee',
                    'lue' => false,
                    'lue_le' => null,
                ]);
            }
        });

        return redirect()
            ->route('demandeur.demandes.index')
            ->with('success', 'Votre demande a été annulée et les donneurs concernés ont été notifiés.');
    }

    /**
     * Afficher le classement des donneurs compatibles sans données personnelles.
     */
    public function classementDonneurs(
        Request $request,
        DemandeSang $demande,
        MatchingDonneurService $matchingDonneurService
    ): JsonResponse {
        abort_unless(
            (int) $demande->demandeur_id === (int) $request->user()?->getAuthIdentifier(),
            403
        );

        $cleCache = 'matching-donneurs-demande-'.$demande->getKey();
        $calculerClassement = function () use ($demande, $matchingDonneurService): array {
            $resultat = $matchingDonneurService->classerDonneurs($demande);

            return [
                'mode' => $resultat['mode'],
                'donneurs' => array_map(
                    static fn (array $donneur): array => [
                        'id' => $donneur['id'],
                        'score' => $donneur['score'],
                        'raison' => $donneur['raison'],
                    ],
                    $resultat['donneurs']
                ),
            ];
        };

        $classement = Cache::remember(
            $cleCache,
            now()->addMinute(),
            $calculerClassement
        );

        $identifiantsActifs = $this->identifiantsDonneursActifs($classement['donneurs']);

        if (count($identifiantsActifs) !== count($classement['donneurs'])) {
            Cache::forget($cleCache);
            $classement = Cache::remember($cleCache, now()->addMinute(), $calculerClassement);
            $identifiantsActifs = $this->identifiantsDonneursActifs($classement['donneurs']);
        }

        $donneurs = array_values(array_filter(
            $classement['donneurs'],
            static fn (array $donneur): bool => in_array(
                (int) $donneur['id'],
                $identifiantsActifs,
                true
            )
        ));
        $donneurs = array_map(
            static fn (array $donneur): array => [
                'score' => $donneur['score'],
                'raison' => $donneur['raison'],
            ],
            $donneurs
        );

        return response()->json([
            'mode' => $classement['mode'],
            'total' => count($donneurs),
            'donneurs' => $donneurs,
        ]);
    }

    /**
     * @param  array<int, array{id: int, score: int, raison: string}>  $donneurs
     * @return array<int, int>
     */
    private function identifiantsDonneursActifs(array $donneurs): array
    {
        $identifiants = array_column($donneurs, 'id');

        if ($identifiants === []) {
            return [];
        }

        return array_map(
            'intval',
            ProfilDonneur::query()
                ->whereIn('utilisateur_id', $identifiants)
                ->where('disponible', true)
                ->whereHas(
                    'utilisateur',
                    fn (Builder $requete): Builder => $requete->where('actif', true)
                )
                ->pluck('utilisateur_id')
                ->all()
        );
    }
}
