<?php

namespace App\Http\Controllers\Demandeur;

use App\Http\Controllers\Controller;
use App\Http\Requests\UpdateProfilDemandeurRequest;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class ProfilDemandeurController extends Controller
{
    /**
     * Afficher le profil du demandeur.
     */
    public function index()
    {
        $utilisateur = auth()->user();

        return Inertia::render('demandeur/profil/index', [
            'profil' => [
                'id' => $utilisateur->id,
                'nom' => $utilisateur->nom,
                'prenom' => $utilisateur->prenom,
                'email' => $utilisateur->email,
                'telephone' => $utilisateur->telephone,
                'photo_profil' => $utilisateur->photo_profil
                    ? Storage::disk('public')->url($utilisateur->photo_profil)
                    : null,
            ],
        ]);
    }

    /**
     * Mettre à jour les informations personnelles et la photo.
     */
    public function update(UpdateProfilDemandeurRequest $request)
    {
        $utilisateur = auth()->user();

        $donnees = $request->validated();

        unset($donnees['supprimer_photo']);

        $anciennePhoto = $utilisateur->photo_profil;

        if ($request->hasFile('photo_profil')) {
            $nouvellePhoto = $request->file('photo_profil')
                ->store('photos/profils', 'public');

            $donnees['photo_profil'] = $nouvellePhoto;

            $utilisateur->update($donnees);

            if ($anciennePhoto) {
                Storage::disk('public')->delete($anciennePhoto);
            }
        } else {
            unset($donnees['photo_profil']);

            if ($request->boolean('supprimer_photo')) {
                $donnees['photo_profil'] = null;
            }

            $utilisateur->update($donnees);

            if (
                $request->boolean('supprimer_photo')
                && $anciennePhoto
            ) {
                Storage::disk('public')->delete($anciennePhoto);
            }
        }

        return redirect()
            ->route('demandeur.profil.index')
            ->with('success', 'Votre profil a été mis à jour avec succès.');
    }
}
