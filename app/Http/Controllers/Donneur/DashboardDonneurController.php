<?php

namespace App\Http\Controllers\Donneur;

use App\Http\Controllers\Controller;
use App\Models\DemandeSang;
use App\Models\NotificationHemora;
use App\Models\ReponseDon;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class DashboardDonneurController extends Controller
{
    /**
     * Tableau de bord du donneur.
     */
    public function index(Request $request): Response
    {
        $utilisateur = $request->user();
        $profil = $utilisateur->profilDonneur;

        if (!$profil) {
            abort(404, 'Votre profil donneur est introuvable.');
        }

        $demandesQuery = $this->construireRequeteDemandesCompatibles($profil);

        $nombreDemandesDisponibles = (clone $demandesQuery)->count();

        $demandesRecentes = (clone $demandesQuery)
            ->orderByRaw("
                CASE niveau_urgence
                    WHEN 'critique' THEN 1
                    WHEN 'eleve' THEN 2
                    WHEN 'moyen' THEN 3
                    WHEN 'faible' THEN 4
                    ELSE 5
                END
            ")
            ->orderBy('date_besoin')
            ->orderByDesc('created_at')
            ->limit(5)
            ->get([
                'id',
                'nom_beneficiaire',
                'groupe_sanguin',
                'rhesus',
                'quantite_poches',
                'date_besoin',
                'niveau_urgence',
                'ville',
                'nom_etablissement',
                'statut',
            ]);

        $villesDisponibles = (clone $demandesQuery)
            ->select('ville')
            ->distinct()
            ->orderBy('ville')
            ->pluck('ville');

        return Inertia::render('donneur/dashboard', [
            'utilisateur' => [
                'id' => $utilisateur->id,
                'nom' => $utilisateur->nom,
                'prenom' => $utilisateur->prenom,
                'email' => $utilisateur->email,
            ],
            'profil' => [
                'groupe_sanguin' => $profil->groupe_sanguin,
                'rhesus' => $profil->rhesus,
                'ville' => $profil->ville,
                'gouvernorat' => $profil->gouvernorat,
                'disponible' => $profil->disponible,
                'derniere_date_don' => $profil->derniere_date_don,
            ],
            'statistiques' => [
                'dons_realises' => 0,
                'vies_potentiellement_aidees' => 0,
                'demandes_disponibles' => $nombreDemandesDisponibles,
                'disponibilite' => $profil->disponible,
            ],
            'demandesRecentes' => $demandesRecentes,
            'villesDisponibles' => $villesDisponibles,
        ]);
    }

    /**
     * Afficher les paramètres de disponibilité du donneur.
     */
    public function disponibilite(Request $request): Response
    {
        $profil = $request->user()->profilDonneur;

        if (!$profil) {
            abort(404, 'Votre profil donneur est introuvable.');
        }

        return Inertia::render('donneur/disponibilite/index', [
            'disponible' => (bool) $profil->disponible,
            'gouvernorat' => $profil->gouvernorat ?? '',
            'ville' => $profil->ville ?? '',
            'contact' => $profil->moyen_contact ?? 'telephone',
            'notifications' => (bool) $profil->notifications_activees,
        ]);
    }

    /**
     * Enregistrer les paramètres de disponibilité du donneur.
     */
    public function enregistrerDisponibilite(Request $request): RedirectResponse
    {
        $utilisateur = $request->user();
        $profil = $utilisateur->profilDonneur;

        if (!$profil) {
            abort(404, 'Votre profil donneur est introuvable.');
        }

        $donnees = $request->validate([
            'disponible' => ['required', 'boolean'],
            'gouvernorat' => ['required', 'string', 'max:100'],
            'ville' => ['required', 'string', 'max:100'],
            'contact' => ['required', 'in:telephone,email,sms'],
            'notifications' => ['required', 'boolean'],
        ], [
            'disponible.required' => 'Veuillez préciser votre disponibilité.',
            'gouvernorat.required' => 'Veuillez sélectionner votre gouvernorat.',
            'ville.required' => 'Veuillez saisir votre ville.',
            'contact.required' => 'Veuillez sélectionner un moyen de contact.',
            'contact.in' => 'Le moyen de contact sélectionné est invalide.',
            'notifications.required' => 'Veuillez préciser vos préférences de notification.',
        ]);

        $profil->update([
            'disponible' => $donnees['disponible'],
            'gouvernorat' => $donnees['gouvernorat'],
            'ville' => $donnees['ville'],
            'moyen_contact' => $donnees['contact'],
            'notifications_activees' => $donnees['notifications'],
        ]);

        return redirect()
            ->route('donneur.disponibilite')
            ->with('success', 'Vos paramètres de disponibilité ont été enregistrés.');
    }

    /**
     * Afficher le profil personnel du donneur.
     */
    public function profil(Request $request): Response
    {
        $utilisateur = $request->user();
        $profil = $utilisateur->profilDonneur;

        if (!$profil) {
            abort(404, 'Votre profil donneur est introuvable.');
        }

        return Inertia::render('donneur/profil/index', [
            'utilisateur' => [
                'id' => $utilisateur->id,
                'nom' => $utilisateur->nom,
                'prenom' => $utilisateur->prenom,
                'email' => $utilisateur->email,
                'telephone' => $utilisateur->telephone,
                'photo_profil' => $utilisateur->photo_profil
                    ? Storage::disk('public')->url($utilisateur->photo_profil)
                    : null,
            ],
            'profil' => [
                'date_naissance' => $profil->date_naissance?->format('Y-m-d'),
                'sexe' => $profil->sexe,
                'groupe_sanguin' => $profil->groupe_sanguin,
                'rhesus' => $profil->rhesus,
                'ville' => $profil->ville,
                'gouvernorat' => $profil->gouvernorat,
                'disponible' => (bool) $profil->disponible,
                'derniere_date_don' => $profil->derniere_date_don?->format('Y-m-d'),
            ],
        ]);
    }

    /**
     * Modifier les informations personnelles, médicales et la photo du donneur.
     */
    public function modifierProfil(Request $request): RedirectResponse
    {
        $utilisateur = $request->user();
        $profil = $utilisateur->profilDonneur;

        if (!$profil) {
            abort(404, 'Votre profil donneur est introuvable.');
        }

        $donnees = $request->validate([
            'nom' => ['required', 'string', 'max:100'],
            'prenom' => ['required', 'string', 'max:100'],
            'email' => [
                'required',
                'string',
                'email',
                'max:255',
                Rule::unique('utilisateurs', 'email')->ignore($utilisateur->id),
            ],
            'telephone' => ['nullable', 'string', 'max:30'],

            'date_naissance' => [
                'nullable',
                'date',
                'before_or_equal:today',
            ],
            'sexe' => [
                'nullable',
                Rule::in(['homme', 'femme']),
            ],
            'groupe_sanguin' => [
                'nullable',
                Rule::in(['A', 'B', 'AB', 'O']),
            ],
            'rhesus' => [
                'nullable',
                Rule::in(['positif', 'negatif']),
            ],
            'gouvernorat' => ['nullable', 'string', 'max:100'],
            'ville' => ['nullable', 'string', 'max:100'],
            'derniere_date_don' => [
                'nullable',
                'date',
                'before_or_equal:today',
            ],

            'photo' => [
                'nullable',
                'image',
                'mimes:jpg,jpeg,png,webp',
                'max:2048',
            ],
        ], [
            'nom.required' => 'Le nom est obligatoire.',
            'prenom.required' => 'Le prénom est obligatoire.',
            'email.required' => 'L’adresse e-mail est obligatoire.',
            'email.email' => 'Veuillez saisir une adresse e-mail valide.',
            'email.unique' => 'Cette adresse e-mail est déjà utilisée.',
            'date_naissance.date' => 'La date de naissance est invalide.',
            'date_naissance.before_or_equal' => 'La date de naissance ne peut pas être dans le futur.',
            'sexe.in' => 'Le sexe sélectionné est invalide.',
            'groupe_sanguin.in' => 'Le groupe sanguin sélectionné est invalide.',
            'rhesus.in' => 'Le rhésus sélectionné est invalide.',
            'derniere_date_don.date' => 'La date du dernier don est invalide.',
            'derniere_date_don.before_or_equal' => 'La date du dernier don ne peut pas être dans le futur.',
            'photo.image' => 'Le fichier sélectionné doit être une image.',
            'photo.mimes' => 'La photo doit être au format JPG, JPEG, PNG ou WEBP.',
            'photo.max' => 'La taille de la photo ne doit pas dépasser 2 Mo.',
        ]);

        $anciennePhoto = $utilisateur->photo_profil;
        $nouvellePhoto = null;

        DB::transaction(function () use (
            $utilisateur,
            $profil,
            $donnees,
            $request,
            &$nouvellePhoto
        ) {
            if ($request->hasFile('photo')) {
                $nouvellePhoto = $request->file('photo')
                    ->store('photos/profils', 'public');
            }

            $utilisateur->update([
                'nom' => $donnees['nom'],
                'prenom' => $donnees['prenom'],
                'email' => $donnees['email'],
                'telephone' => $donnees['telephone'] ?? null,
                ...($nouvellePhoto
                    ? ['photo_profil' => $nouvellePhoto]
                    : []),
            ]);

            $profil->update([
                'date_naissance' => $donnees['date_naissance'] ?? null,
                'sexe' => $donnees['sexe'] ?? null,
                'groupe_sanguin' => $donnees['groupe_sanguin'] ?? null,
                'rhesus' => $donnees['rhesus'] ?? null,
                'gouvernorat' => $donnees['gouvernorat'] ?? null,
                'ville' => $donnees['ville'] ?? null,
                'derniere_date_don' => $donnees['derniere_date_don'] ?? null,
            ]);
        });

        // Supprimer l'ancienne photo uniquement après la réussite de la transaction.
        if ($nouvellePhoto && $anciennePhoto && $anciennePhoto !== $nouvellePhoto) {
            Storage::disk('public')->delete($anciennePhoto);
        }

        return redirect()
            ->route('donneur.profil')
            ->with('success', 'Vos informations et votre photo de profil ont été enregistrées avec succès.');
    }

    /**
     * Historique des dons réellement terminés.
     */
    public function mesDons(Request $request): Response
    {
        $utilisateur = $request->user();

        $reponses = ReponseDon::query()
            ->where('donneur_id', $utilisateur->id)
            ->where('statut', 'acceptee')
            ->where('don_confirme_par_donneur', true)
            ->where('don_confirme_par_demandeur', true)
            ->whereHas('demandeSang', function ($query) {
                $query->where('statut', 'satisfaite');
            })
            ->with('demandeSang')
            ->orderByDesc('date_confirmation_donneur')
            ->get();

        $historique = $reponses->map(function ($reponse) {
            $demande = $reponse->demandeSang;

            $dateDon = $reponse->date_confirmation_donneur
                ?? $reponse->date_confirmation_demandeur
                ?? $reponse->updated_at;

            $groupe = $demande->groupe_sanguin
                . ($demande->rhesus === 'positif' ? '+' : '-');

            $lieu = $demande->nom_etablissement
                ?: ($demande->adresse_etablissement ?: $demande->ville);

            return [
                'id' => $reponse->id,
                'reference' => 'DON-' . ($dateDon?->format('Y') ?? now()->format('Y'))
                    . '-' . str_pad((string) $reponse->id, 3, '0', STR_PAD_LEFT),
                'date' => $dateDon?->format('d/m/Y'),
                'lieu' => $lieu,
                'groupe' => $groupe,
                'statut' => 'Validé',
                'quantite_poches' => (int) $demande->quantite_poches,
            ];
        })->values();

        $totalDons = $historique->count();
        $totalPoches = $historique->sum('quantite_poches');
        $dernierDon = $reponses->first();

        $dateDernierDon = $dernierDon
            ? (
                $dernierDon->date_confirmation_donneur
                ?? $dernierDon->date_confirmation_demandeur
                ?? $dernierDon->updated_at
            )
            : null;

        return Inertia::render('donneur/dons/index', [
            'historique' => $historique,
            'statistiques' => [
                'total_dons' => $totalDons,
                'vies_potentiellement_aidees' => $totalPoches * 3,
                'dernier_don' => $dateDernierDon?->format('d/m/Y'),
                'total_poches' => $totalPoches,
            ],
        ]);
    }

    /**
     * Dons acceptés à organiser.
     */
    public function donsAOrganiser(Request $request): Response
    {
        $utilisateur = $request->user();

        $reponses = $utilisateur->reponsesDons()
            ->where('statut', 'acceptee')
            ->whereHas('demandeSang', function ($query) {
                $query->where('statut', 'en_cours');
            })
            ->with([
                'demandeSang.demandeur:id,nom,prenom,email,telephone',
            ])
            ->latest()
            ->get();

        $dons = $reponses->map(function ($reponse) {
            $demande = $reponse->demandeSang;
            $demandeur = $demande?->demandeur;

            return [
                'reponse_id' => $reponse->id,
                'date_acceptation' => $reponse->updated_at?->format('d/m/Y à H:i'),
                'message' => $reponse->message,
                'don_confirme_par_donneur' => $reponse->don_confirme_par_donneur,
                'don_confirme_par_demandeur' => $reponse->don_confirme_par_demandeur,
                'demande' => $demande ? [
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
                ] : null,
                'demandeur' => $demandeur ? [
                    'id' => $demandeur->id,
                    'nom' => $demandeur->nom,
                    'prenom' => $demandeur->prenom,
                    'email' => $demandeur->email,
                    'telephone' => $demandeur->telephone,
                ] : null,
            ];
        })->values();

        return Inertia::render('donneur/dons-a-organiser/index', [
            'dons' => $dons,
            'total' => $dons->count(),
        ]);
    }

    /**
     * Confirmer que le donneur a effectué le don.
     */
    public function confirmerDon(Request $request, ReponseDon $reponse): RedirectResponse
    {
        $utilisateur = $request->user();

        if (!$utilisateur || $utilisateur->role !== 'donneur') {
            abort(403, 'Seuls les donneurs peuvent confirmer un don.');
        }

        $resultat = DB::transaction(function () use ($utilisateur, $reponse) {
            $reponseVerrouillee = ReponseDon::query()
                ->whereKey($reponse->id)
                ->where('donneur_id', $utilisateur->id)
                ->lockForUpdate()
                ->firstOrFail();

            if ($reponseVerrouillee->statut !== 'acceptee') {
                return 'reponse_indisponible';
            }

            $demande = DemandeSang::query()
                ->whereKey($reponseVerrouillee->demande_sang_id)
                ->lockForUpdate()
                ->firstOrFail();

            if ($demande->statut !== 'en_cours') {
                return 'demande_indisponible';
            }

            if ($reponseVerrouillee->don_confirme_par_donneur) {
                return 'deja_confirme';
            }

            $reponseVerrouillee->update([
                'don_confirme_par_donneur' => true,
                'date_confirmation_donneur' => now(),
            ]);

            if ($reponseVerrouillee->don_confirme_par_demandeur) {
                $demande->update([
                    'statut' => 'satisfaite',
                ]);

                return 'don_termine';
            }

            NotificationHemora::create([
                'utilisateur_id' => $demande->demandeur_id,
                'demande_sang_id' => $demande->id,
                'titre' => 'Confirmation du don par le donneur',
                'contenu' => $utilisateur->prenom . ' ' . $utilisateur->nom
                    . ' confirme avoir effectué le don de sang pour '
                    . $demande->nom_beneficiaire
                    . '. Veuillez confirmer la réception du don.',
                'type' => 'rappel',
                'lue' => false,
                'lue_le' => null,
            ]);

            return 'confirmation_enregistree';
        });

        if ($resultat === 'reponse_indisponible') {
            return back()->with('error', 'Cette proposition ne peut pas être confirmée.');
        }

        if ($resultat === 'demande_indisponible') {
            return back()->with('error', 'Cette demande n’est plus en cours.');
        }

        if ($resultat === 'deja_confirme') {
            return back()->with('info', 'Vous avez déjà confirmé ce don.');
        }

        if ($resultat === 'don_termine') {
            return back()->with(
                'success',
                'Les deux confirmations sont enregistrées. Le don est terminé et la demande est satisfaite.'
            );
        }

        return back()->with(
            'success',
            'Votre confirmation a été enregistrée. Le demandeur doit maintenant confirmer la réception du don.'
        );
    }

    /**
     * Liste des demandes compatibles avec le groupe sanguin du donneur.
     */
    public function demandes(Request $request): Response
    {
        $utilisateur = $request->user();
        $profil = $utilisateur->profilDonneur;

        if (!$profil) {
            abort(404, 'Votre profil donneur est introuvable.');
        }

        $demandes = $this->construireRequeteDemandesCompatibles($profil)
            ->orderByRaw("
                CASE niveau_urgence
                    WHEN 'critique' THEN 1
                    WHEN 'eleve' THEN 2
                    WHEN 'moyen' THEN 3
                    WHEN 'faible' THEN 4
                    ELSE 5
                END
            ")
            ->orderBy('date_besoin')
            ->orderByDesc('created_at')
            ->get([
                'id',
                'nom_beneficiaire',
                'groupe_sanguin',
                'rhesus',
                'quantite_poches',
                'date_besoin',
                'niveau_urgence',
                'ville',
                'nom_etablissement',
                'adresse_etablissement',
            ]);

        $demandesDejaRepondues = $utilisateur->reponsesDons()
            ->whereIn('demande_sang_id', $demandes->pluck('id'))
            ->pluck('demande_sang_id')
            ->map(fn ($id) => (int) $id)
            ->values();

        return Inertia::render('donneur/demandes/index', [
            'demandes' => $demandes,
            'demandesDejaRepondues' => $demandesDejaRepondues,
        ]);
    }

    /**
     * Enregistrer l'intérêt d'un donneur pour une demande.
     */
    public function interesser(
        Request $request,
        DemandeSang $demande
    ): RedirectResponse {
        $utilisateur = $request->user();

        if (!$utilisateur || $utilisateur->role !== 'donneur') {
            abort(403, 'Seuls les donneurs peuvent répondre à une demande.');
        }

        $profil = $utilisateur->profilDonneur;

        if (!$profil) {
            abort(404, 'Votre profil donneur est introuvable.');
        }

        if (!$profil->disponible) {
            throw ValidationException::withMessages([
                'disponibilite' => 'Vous devez activer votre disponibilité pour répondre à une demande.',
            ]);
        }

        $donnee = $request->validate([
            'message' => ['nullable', 'string', 'max:1000'],
        ]);

        $demandeCompatible = $this->construireRequeteDemandesCompatibles($profil)
            ->whereKey($demande->id)
            ->first();

        if (!$demandeCompatible) {
            throw ValidationException::withMessages([
                'demande' => 'Cette demande n’est plus disponible ou n’est pas compatible avec votre profil.',
            ]);
        }

        $reponseExistante = ReponseDon::query()
            ->where('demande_sang_id', $demandeCompatible->id)
            ->where('donneur_id', $utilisateur->id)
            ->exists();

        if ($reponseExistante) {
            return redirect()->back()->with(
                'info',
                'Vous avez déjà manifesté votre intérêt pour cette demande.'
            );
        }

        $utilisateur->reponsesDons()->create([
            'demande_sang_id' => $demandeCompatible->id,
            'message' => $donnee['message'] ?? null,
            'statut' => 'en_attente',
        ]);

        NotificationHemora::create([
            'utilisateur_id' => $demandeCompatible->demandeur_id,
            'demande_sang_id' => $demandeCompatible->id,
            'titre' => 'Un donneur est intéressé par votre demande',
            'contenu' => $utilisateur->prenom . ' ' . $utilisateur->nom
                . ' souhaite répondre à votre demande de don de sang '
                . $demandeCompatible->groupe_sanguin
                . ' ' . $demandeCompatible->rhesus . '.',
            'type' => 'nouvelle_reponse',
            'lue' => false,
            'lue_le' => null,
        ]);

        return redirect()->back()->with(
            'success',
            'Votre intérêt a été enregistré avec succès. Le demandeur a été notifié.'
        );
    }

    /**
     * Afficher les détails d'une demande compatible avec le donneur connecté.
     */
    public function show(Request $request, DemandeSang $demande): Response
    {
        $utilisateur = $request->user();
        $profil = $utilisateur->profilDonneur;

        if (!$profil) {
            abort(404, 'Votre profil donneur est introuvable.');
        }

        $demandeCompatible = $this->construireRequeteDemandesCompatibles($profil)
            ->whereKey($demande->id)
            ->first();

        if (!$demandeCompatible) {
            $reponseAcceptee = $utilisateur->reponsesDons()
                ->where('demande_sang_id', $demande->id)
                ->where('statut', 'acceptee')
                ->whereHas('demandeSang', function ($query) {
                    $query->where('statut', 'en_cours');
                })
                ->exists();

            abort_unless($reponseAcceptee, 404);

            $demandeCompatible = $demande->fresh();
        }

        $maReponse = $utilisateur->reponsesDons()
            ->where('demande_sang_id', $demandeCompatible->id)
            ->first();

        $dejaInteresse = $maReponse !== null;

        return Inertia::render('donneur/demandes/show', [
            'demande' => [
                'id' => $demandeCompatible->id,
                'nom_beneficiaire' => $demandeCompatible->nom_beneficiaire,
                'groupe_sanguin' => $demandeCompatible->groupe_sanguin,
                'rhesus' => $demandeCompatible->rhesus,
                'quantite_poches' => $demandeCompatible->quantite_poches,
                'date_besoin' => $demandeCompatible->date_besoin?->format('Y-m-d'),
                'niveau_urgence' => $demandeCompatible->niveau_urgence,
                'ville' => $demandeCompatible->ville,
                'nom_etablissement' => $demandeCompatible->nom_etablissement,
                'adresse_etablissement' => $demandeCompatible->adresse_etablissement,
                'description' => $demandeCompatible->description,
                'statut' => $demandeCompatible->statut,
                'created_at' => $demandeCompatible->created_at?->format('d/m/Y à H:i'),
                'deja_interesse' => $dejaInteresse,
            ],
            'ma_reponse' => $maReponse ? [
                'id' => $maReponse->id,
                'statut' => $maReponse->statut,
                'message' => $maReponse->message,
                'don_confirme_par_donneur' => (bool) $maReponse->don_confirme_par_donneur,
                'don_confirme_par_demandeur' => (bool) $maReponse->don_confirme_par_demandeur,
                'date_confirmation_donneur' => $maReponse->date_confirmation_donneur?->format('d/m/Y à H:i'),
                'date_confirmation_demandeur' => $maReponse->date_confirmation_demandeur?->format('d/m/Y à H:i'),
            ] : null,
        ]);
    }

    /**
     * Construire la requête des demandes compatibles avec le donneur.
     */
    private function construireRequeteDemandesCompatibles($profil)
    {
        $compatibilites = [
            'O' => ['A', 'B', 'AB', 'O'],
            'A' => ['A', 'AB'],
            'B' => ['B', 'AB'],
            'AB' => ['AB'],
        ];

        $groupesCompatibles = $compatibilites[$profil->groupe_sanguin] ?? [];

        $rhesusCompatibles = $profil->rhesus === 'negatif'
            ? ['positif', 'negatif']
            : ['positif'];

        $query = DemandeSang::query()
            ->where('statut', 'en_attente')
            ->whereDate('date_besoin', '>=', Carbon::today())
            ->whereIn('groupe_sanguin', $groupesCompatibles)
            ->whereIn('rhesus', $rhesusCompatibles);

        if (!$profil->disponible) {
            $query->whereRaw('1 = 0');
        }

        return $query;
    }
}
