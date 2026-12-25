<?php

namespace Database\Factories;

use App\Models\DemandeSang;
use App\Models\NotificationHemora;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<NotificationHemora>
 */
class NotificationHemoraFactory extends Factory
{
    public function definition(): array
    {
        return [
            'utilisateur_id' => User::factory(),

            'demande_sang_id' => DemandeSang::factory(),

            'titre' => fake()->randomElement([
                'Nouvelle demande de sang',
                'Nouvelle réponse reçue',
                'Demande de sang satisfaite',
                'Rappel de disponibilité',
            ]),

            'contenu' => fake()->sentence(),

            'type' => fake()->randomElement([
                'nouvelle_demande',
                'nouvelle_reponse',
                'reponse_acceptee',
                'reponse_refusee',
                'demande_satisfaite',
                'demande_annulee',
                'rappel',
            ]),

            'lue' => fake()->boolean(30),

            'lue_le' => null,
        ];
    }

    /**
     * Créer une notification déjà lue.
     */
    public function lue(): static
    {
        return $this->state(fn (array $attributes) => [
            'lue' => true,
            'lue_le' => now(),
        ]);
    }

    /**
     * Créer une notification non lue.
     */
    public function nonLue(): static
    {
        return $this->state(fn (array $attributes) => [
            'lue' => false,
            'lue_le' => null,
        ]);
    }
}
