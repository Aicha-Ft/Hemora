<?php

namespace Database\Seeders;

use App\Models\DemandeSang;
use App\Models\ReponseDon;
use App\Models\User;
use Illuminate\Database\Seeder;

class ReponseDonSeeder extends Seeder
{
    /**
     * Créer les réponses des donneurs aux demandes.
     */
    public function run(): void
    {
        $donneurs = User::where('role', 'donneur')->get();
        $demandes = DemandeSang::all();

        // Vérifier que les données nécessaires existent.
        if ($donneurs->isEmpty() || $demandes->isEmpty()) {
            return;
        }

        foreach ($demandes as $indice => $demande) {

            // Associer un donneur existant à chaque demande.
            $donneur = $donneurs[$indice % $donneurs->count()];

            // Éviter les doublons.
            $existe = ReponseDon::where(
                'demande_sang_id',
                $demande->id
            )->where(
                'donneur_id',
                $donneur->id
            )->exists();

            if (!$existe) {
                ReponseDon::factory()->create([
                    'demande_sang_id' => $demande->id,
                    'donneur_id' => $donneur->id,
                ]);
            }
        }
    }
}
