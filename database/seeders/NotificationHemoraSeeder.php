<?php

namespace Database\Seeders;

use App\Models\DemandeSang;
use App\Models\NotificationHemora;
use App\Models\User;
use Illuminate\Database\Seeder;

class NotificationHemoraSeeder extends Seeder
{
    /**
     * Créer les notifications initiales.
     */
    public function run(): void
    {
        $utilisateurs = User::all();
        $demandes = DemandeSang::all();

        if ($utilisateurs->isEmpty()) {
            return;
        }

        foreach ($utilisateurs as $utilisateur) {

            // Sélectionner une demande existante si disponible.
            $demande = $demandes->isNotEmpty()
                ? $demandes->random()
                : null;

            NotificationHemora::factory()->create([
                'utilisateur_id' => $utilisateur->id,
                'demande_sang_id' => $demande?->id,
            ]);
        }
    }
}
