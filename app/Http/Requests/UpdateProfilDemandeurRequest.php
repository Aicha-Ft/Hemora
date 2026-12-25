<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateProfilDemandeurRequest extends FormRequest
{
    public function authorize(): bool
    {
        return auth()->check()
            && auth()->user()->role === 'demandeur';
    }

    public function rules(): array
    {
        return [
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
            'photo_profil.image' => 'Le fichier doit être une image.',
            'photo_profil.mimes' => 'Formats autorisés : JPG, JPEG, PNG et WEBP.',
            'photo_profil.max' => 'La photo ne doit pas dépasser 2 Mo.',
        ];
    }
}
