<?php

namespace App\Concerns;

use App\Models\User;
use Illuminate\Validation\Rule;

trait ProfileValidationRules
{
    protected function profileRules(?int $userId = null): array
    {
        return [
            'nom' => ['required', 'string', 'max:100'],
            'prenom' => ['required', 'string', 'max:100'],
            'email' => [
                'required',
                'string',
                'email',
                'max:150',
                $userId === null
                    ? Rule::unique('utilisateurs', 'email')
                    : Rule::unique('utilisateurs', 'email')->ignore($userId),
            ],
            'telephone' => [
                'nullable',
                'string',
                'max:20',
                $userId === null
                    ? Rule::unique('utilisateurs', 'telephone')
                    : Rule::unique('utilisateurs', 'telephone')->ignore($userId),
            ],
        ];
    }
}
