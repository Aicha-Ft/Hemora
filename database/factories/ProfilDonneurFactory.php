<?php

namespace Database\Factories;

use App\Models\ProfilDonneur;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<ProfilDonneur>
 */
class ProfilDonneurFactory extends Factory
{
    /**
     * Définition des données fictives d'un profil donneur.
     */
    public function definition(): array
    {
        return [
            'utilisateur_id' => User::factory()->donneur(),
            'date_naissance' => fake()->dateTimeBetween('-60 years', '-18 years')->format('Y-m-d'),
            'sexe' => fake()->randomElement([
                'homme',
                'femme',
                'autre',
                'non_precise',
            ]),
            'groupe_sanguin' => fake()->randomElement([
                'A',
                'B',
                'AB',
                'O',
            ]),
            'rhesus' => fake()->randomElement([
                'positif',
                'negatif',
            ]),
            'ville' => fake()->randomElement([
                'Tataouine',
                'Médenine',
                'Gabès',
                'Sfax',
                'Tunis',
            ]),
            'derniere_date_don' => fake()->optional()->dateTimeBetween('-1 year', 'now')?->format('Y-m-d'),
            'disponible' => fake()->boolean(80),
        ];
    }
}
