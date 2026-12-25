<?php

namespace Database\Seeders;

use App\Models\ProfilDonneur;
use App\Models\User;
use Illuminate\Database\Seeder;

class ProfilDonneurSeeder extends Seeder
{
    /**
     * Créer les profils des donneurs.
     */
    public function run(): void
    {
        $donneurs = User::where('role', 'donneur')->get();

        foreach ($donneurs as $donneur) {

            // Éviter de créer plusieurs profils pour le même donneur.
            if (!$donneur->profilDonneur()->exists()) {

                ProfilDonneur::factory()->create([
                    'utilisateur_id' => $donneur->id,
                ]);
            }
        }
    }
}
