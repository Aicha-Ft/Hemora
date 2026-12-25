<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreDemandeSangRequest extends FormRequest
{
    public function authorize(): bool
    {
        return auth()->check()
            && auth()->user()->role === 'demandeur';
    }

    public function rules(): array
    {
        return [
            'nom_beneficiaire' => [
                'required',
                'string',
                'max:255',
            ],

            'groupe_sanguin' => [
                'required',
                Rule::in(['A', 'B', 'AB', 'O']),
            ],

            'rhesus' => [
                'required',
                Rule::in(['positif', 'negatif']),
            ],

            'quantite_poches' => [
                'required',
                'integer',
                'min:1',
            ],

            'date_besoin' => [
                'required',
                'date',
                'after_or_equal:today',
            ],

            'niveau_urgence' => [
                'required',
                Rule::in(['faible', 'moyen', 'eleve', 'critique']),
            ],

            'ville' => [
                'required',
                'string',
                'max:150',
            ],

            'adresse_etablissement' => [
                'required',
                'string',
                'max:255',
            ],

            'nom_etablissement' => [
                'nullable',
                'string',
                'max:255',
            ],

            'description' => [
                'nullable',
                'string',
                'max:2000',
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'nom_beneficiaire.required' => 'Le nom du bénéficiaire est obligatoire.',
            'groupe_sanguin.required' => 'Veuillez sélectionner un groupe sanguin.',
            'rhesus.required' => 'Veuillez sélectionner le rhésus.',
            'quantite_poches.required' => 'La quantité de poches est obligatoire.',
            'quantite_poches.min' => 'La quantité doit être au minimum de 1.',
            'date_besoin.after_or_equal' => 'La date du besoin ne peut pas être dans le passé.',
            'niveau_urgence.required' => 'Veuillez sélectionner le niveau d’urgence.',
            'ville.required' => 'La ville est obligatoire.',
            'adresse_etablissement.required' => 'L’adresse de l’établissement est obligatoire.',
        ];
    }
}
