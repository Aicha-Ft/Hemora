<?php

namespace App\Actions\Fortify;

use App\Concerns\PasswordValidationRules;
use App\Concerns\ProfileValidationRules;
use App\Models\User;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;
use Laravel\Fortify\Contracts\CreatesNewUsers;

class CreateNewUser implements CreatesNewUsers
{
    use PasswordValidationRules, ProfileValidationRules;

    public function create(array $input): User
    {
        Validator::make($input, [
            ...$this->profileRules(),

            'role' => [
                'required',
                Rule::in(['demandeur', 'donneur']),
            ],

            'password' => $this->passwordRules(),
        ])->validate();

        return User::create([
            'nom' => $input['nom'],
            'prenom' => $input['prenom'],
            'email' => $input['email'],
            'telephone' => $input['telephone'] ?? null,
            'mot_de_passe' => $input['password'],
            'role' => $input['role'],
            'actif' => true,
        ]);
    }
}
