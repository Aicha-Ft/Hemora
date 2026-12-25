<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateProfilDonneurRequest extends FormRequest
{
    public function authorize(): bool
    {
        return auth()->check()
            && auth()->user()->role === 'donneur';
    }

    public function rules(): array
    {
        return [
            // Informations personnelles
            'nom' => ['required', 'string', 'max:100'],
            'prenom' => ['required', 'string', 'max:100'],

            'email' => [
                'required',
                'email',
                'max:255',
                Rule::unique('utilisateurs', 'email')
                    ->ignore(auth()->id()),
            ],

            'telephone' => ['nullable', 'string', 'max:20'],

            'photo_profil' => [
                'nullable',
                'image',
                'mimes:jpg,jpeg,png,webp',
                'max:2048',
            ],

            'supprimer_photo' => ['nullable', 'boolean'],

            // Informations du donneur
            'date_naissance' => ['nullable', 'date', 'before:today'],

            'sexe' => [
                'nullable',
                Rule::in(['homme', 'femme']),
            ],

            'groupe_sanguin' => [
                'required',
                Rule::in(['A', 'B', 'AB', 'O']),
            ],

            'rhesus' => [
                'required',
                Rule::in(['positif', 'negatif']),
            ],

            'ville' => ['required', 'string', 'max:100'],

            'gouvernorat' => ['required', 'string', 'max:100'],

            'disponible' => ['required', 'boolean'],
        ];
    }

    public function messages(): array
    {
        return [
            'nom.required' => 'Le nom est obligatoire.',
            'prenom.required' => 'Le prénom est obligatoire.',

            'email.required' => 'L’adresse e-mail est obligatoire.',
            'email.email' => 'Veuillez saisir une adresse e-mail valide.',
            'email.unique' => 'Cette adresse e-mail est déjà utilisée.',

            'date_naissance.before' => 'La date de naissance doit être antérieure à aujourd’hui.',

            'groupe_sanguin.required' => 'Veuillez sélectionner votre groupe sanguin.',
            'groupe_sanguin.in' => 'Le groupe sanguin sélectionné est invalide.',

            'rhesus.required' => 'Veuillez sélectionner votre Rhésus.',
            'rhesus.in' => 'Le Rhésus sélectionné est invalide.',

            'ville.required' => 'La ville est obligatoire.',
            'gouvernorat.required' => 'Le gouvernorat est obligatoire.',

            'photo_profil.image' => 'Le fichier doit être une image.',
            'photo_profil.mimes' => 'Formats autorisés : JPG, JPEG, PNG et WEBP.',
            'photo_profil.max' => 'La photo ne doit pas dépasser 2 Mo.',
        ];
    }
}
