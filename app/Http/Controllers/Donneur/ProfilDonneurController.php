<?php

namespace App\Http\Controllers\Donneur;

use App\Http\Controllers\Controller;
use App\Http\Requests\UpdateProfilDonneurRequest;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Http\RedirectResponse;

class ProfilDonneurController extends Controller
{
    /**
     * Afficher le profil du donneur.
     */
    public function index(): Response
    {
        $utilisateur = auth()->user();
        $profil = $utilisateur->profilDonneur;

        return Inertia::render('donneur/profil/index', [
            'profil' => [
                'id' => $utilisateur->id,
                'nom' => $utilisateur->nom,
                'prenom' => $utilisateur->prenom,
                'email' => $utilisateur->email,
                'telephone' => $utilisateur->telephone,
                'photo_profil' => $utilisateur->photo_profil
                    ? Storage::disk('public')->url($utilisateur->photo_profil)
                    : null,

                'date_naissance' => $profil?->date_naissance?->format('Y-m-d'),
                'sexe' => $profil?->sexe,
                'groupe_sanguin' => $profil?->groupe_sanguin,
                'rhesus' => $profil?->rhesus,
                'ville' => $profil?->ville,
                'gouvernorat' => $profil?->gouvernorat,
                'disponible' => $profil?->disponible ?? true,
            ],
        ]);
    }

    /**
     * Créer ou mettre à jour le profil du donneur.
     */
    public function update(UpdateProfilDonneurRequest $request): RedirectResponse
    {
        $utilisateur = auth()->user();
        $donnees = $request->validated();

        $anciennePhoto = $utilisateur->photo_profil;

        // Gestion de la nouvelle photo.
        if ($request->hasFile('photo_profil')) {
            $donnees['photo_profil'] = $request->file('photo_profil')
                ->store('photos/profils', 'public');
        } else {
            unset($donnees['photo_profil']);
        }

        $utilisateur->update([
            'nom' => $donnees['nom'],
            'prenom' => $donnees['prenom'],
            'email' => $donnees['email'],
            'telephone' => $donnees['telephone'] ?? null,
            'photo_profil' => $donnees['photo_profil']
                ?? ($request->boolean('supprimer_photo') ? null : $anciennePhoto),
        ]);

        // Création ou mise à jour du profil donneur.
        $utilisateur->profilDonneur()->updateOrCreate(
            [
                'utilisateur_id' => $utilisateur->id,
            ],
            [
                'date_naissance' => $donnees['date_naissance'] ?? null,
                'sexe' => $donnees['sexe'] ?? null,
                'groupe_sanguin' => $donnees['groupe_sanguin'] ?? null,
                'rhesus' => $donnees['rhesus'] ?? null,
                'ville' => $donnees['ville'] ?? null,
                'gouvernorat' => $donnees['gouvernorat'] ?? null,
                'disponible' => $donnees['disponible'] ?? true,
            ]
        );

        // Supprimer l'ancienne photo si elle a été remplacée ou supprimée.
        if (
            $anciennePhoto
            && (
                $request->hasFile('photo_profil')
                || $request->boolean('supprimer_photo')
            )
        ) {
            Storage::disk('public')->delete($anciennePhoto);
        }

        return redirect()
            ->route('donneur.profil.index')
            ->with('success', 'Votre profil a été mis à jour avec succès.');
    }
}
