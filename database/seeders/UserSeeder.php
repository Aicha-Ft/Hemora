<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        User::factory()->administrateur()->create([
            'nom' => 'Administrateur',
            'prenom' => 'HEMORA',
            'email' => 'admin@hemora.tn',
            'telephone' => '20000001',
            'mot_de_passe' => 'Password123!',
        ]);

        User::factory(5)->donneur()->create();

        User::factory(5)->demandeur()->create();
    }
}