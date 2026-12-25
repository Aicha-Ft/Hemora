<?php

namespace Database\Seeders;

use App\Models\DemandeSang;
use App\Models\User;
use Illuminate\Database\Seeder;

class DemandeSangSeeder extends Seeder
{
    /**
     * Créer les demandes de sang initiales.
     */
    public function run(): void
    {
        $demandeurs = User::where('role', 'demandeur')->get();

        foreach ($demandeurs as $demandeur) {
            DemandeSang::factory()->create([
                'demandeur_id' => $demandeur->id,
            ]);
        }
    }
}
