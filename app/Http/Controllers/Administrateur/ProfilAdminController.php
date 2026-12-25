<?php

namespace App\Http\Controllers\Administrateur;

use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ProfilAdminController extends Controller
{
    /**
     * Afficher le profil de l'administrateur connecté.
     */
    public function index(): Response
    {
        $administrateur = auth()->user();

        abort_unless($administrateur->role === 'administrateur', 403);

        return Inertia::render('administrateur/profil/index', [
            'administrateur' => [
                'id' => $administrateur->id,
                'nom' => $administrateur->nom,
                'prenom' => $administrateur->prenom,
                'email' => $administrateur->email,
                'telephone' => $administrateur->telephone,
            ],
        ]);
    }

    /**
     * Modifier les informations personnelles.
     */
    public function update(Request $request): RedirectResponse
    {
        $administrateur = $request->user();

        abort_unless($administrateur->role === 'administrateur', 403);

        $validated = $request->validate([
            'nom' => ['required', 'string', 'max:255'],
            'prenom' => ['required', 'string', 'max:255'],
            'email' => [
                'required',
                'email',
                'max:255',
                Rule::unique('utilisateurs', 'email')->ignore($administrateur->id),
            ],
            'telephone' => ['nullable', 'string', 'max:20'],
        ]);

        $administrateur->update($validated);

        return back()->with('success', 'Votre profil a été mis à jour.');
    }

    /**
     * Modifier le mot de passe.
     */
    public function updatePassword(Request $request): RedirectResponse
    {
        $administrateur = $request->user();

        abort_unless($administrateur->role === 'administrateur', 403);

        $validated = $request->validate([
            'ancien_mot_de_passe' => ['required', 'string'],
            'nouveau_mot_de_passe' => ['required', 'string', 'min:8', 'confirmed'],
        ]);

        if (!Hash::check(
            $validated['ancien_mot_de_passe'],
            $administrateur->mot_de_passe
        )) {
            return back()->withErrors([
                'ancien_mot_de_passe' => 'L’ancien mot de passe est incorrect.',
            ]);
        }

        $administrateur->update([
            'mot_de_passe' => $validated['nouveau_mot_de_passe'],
        ]);

        return back()->with('success', 'Votre mot de passe a été modifié.');
    }
}
