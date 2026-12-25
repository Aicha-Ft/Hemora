<?php

namespace Database\Factories;

use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<User>
 */
class UserFactory extends Factory
{
    /**
     * Mot de passe utilisé pour les utilisateurs fictifs.
     */
    protected static ?string $password = 'Password123!';

    /**
     * Définition des données par défaut.
     */
    public function definition(): array
    {
        return [
            'nom' => fake()->lastName(),
            'prenom' => fake()->firstName(),
            'email' => fake()->unique()->safeEmail(),
            'telephone' => fake()->unique()->numerify('########'),
            'mot_de_passe' => static::$password,
            'role' => 'demandeur',
            'actif' => true,
            'email_verified_at' => now(),
            'remember_token' => Str::random(10),
            'two_factor_secret' => null,
            'two_factor_recovery_codes' => null,
            'two_factor_confirmed_at' => null,
        ];
    }

    /**
     * Créer un utilisateur avec le rôle donneur.
     */
    public function donneur(): static
    {
        return $this->state(fn (array $attributes) => [
            'role' => 'donneur',
        ]);
    }

    /**
     * Créer un utilisateur avec le rôle demandeur.
     */
    public function demandeur(): static
    {
        return $this->state(fn (array $attributes) => [
            'role' => 'demandeur',
        ]);
    }

    /**
     * Créer un utilisateur avec le rôle administrateur.
     */
    public function administrateur(): static
    {
        return $this->state(fn (array $attributes) => [
            'role' => 'administrateur',
        ]);
    }

    /**
     * Créer un utilisateur avec un e-mail non vérifié.
     */
    public function unverified(): static
    {
        return $this->state(fn (array $attributes) => [
            'email_verified_at' => null,
        ]);
    }

    /**
     * Activer la double authentification.
     */
    public function withTwoFactor(): static
    {
        return $this->state(fn (array $attributes) => [
            'two_factor_secret' => encrypt('secret'),
            'two_factor_recovery_codes' => encrypt(
                json_encode(['recovery-code-1'])
            ),
            'two_factor_confirmed_at' => now(),
        ]);
    }
}
