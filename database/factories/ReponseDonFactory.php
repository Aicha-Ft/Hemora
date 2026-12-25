<?php

namespace Database\Factories;

use App\Models\DemandeSang;
use App\Models\ReponseDon;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<ReponseDon>
 */
class ReponseDonFactory extends Factory
{
    public function definition(): array
    {
        return [
            'demande_sang_id' => DemandeSang::factory(),

            'donneur_id' => User::factory()->donneur(),

            'message' => fake()->optional()->sentence(),

            'statut' => fake()->randomElement([
                'en_attente',
                'acceptee',
                'refusee',
                'annulee',
            ]),
        ];
    }
}
