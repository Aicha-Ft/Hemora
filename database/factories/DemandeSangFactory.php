<?php

namespace Database\Factories;

use App\Models\DemandeSang;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<DemandeSang>
 */
class DemandeSangFactory extends Factory
{
    public function definition(): array
    {
        return [
            'demandeur_id' => User::factory()->demandeur(),

            'nom_beneficiaire' => fake()->name(),

            'groupe_sanguin' => fake()->randomElement([
                'A', 'B', 'AB', 'O',
            ]),

            'rhesus' => fake()->randomElement([
                'positif', 'negatif',
            ]),

            'quantite_poches' => fake()->numberBetween(1, 5),

            'date_besoin' => fake()->dateTimeBetween('now', '+30 days')->format('Y-m-d'),

            'niveau_urgence' => fake()->randomElement([
                'faible',
                'moyen',
                'eleve',
                'critique',
            ]),

            'ville' => fake()->randomElement([
                'Tataouine',
                'Médenine',
                'Gabès',
                'Sfax',
                'Tunis',
            ]),

            'adresse_etablissement' => fake()->address(),

            'nom_etablissement' => fake()->optional()->company(),

            'description' => fake()->optional()->paragraph(),

            'statut' => 'en_attente',
        ];
    }
}
