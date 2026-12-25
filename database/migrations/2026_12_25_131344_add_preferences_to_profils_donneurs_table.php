<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // La colonne gouvernorat existe déjà dans la base.
        // On ajoute uniquement les préférences manquantes.

        if (!Schema::hasColumn('profils_donneurs', 'moyen_contact')) {
            Schema::table('profils_donneurs', function (Blueprint $table) {
                $table->enum('moyen_contact', [
                    'telephone',
                    'email',
                    'sms',
                ])->default('telephone');
            });
        }

        if (!Schema::hasColumn('profils_donneurs', 'notifications_activees')) {
            Schema::table('profils_donneurs', function (Blueprint $table) {
                $table->boolean('notifications_activees')->default(true);
            });
        }
    }

    public function down(): void
    {
        // Ne pas supprimer les colonnes ni les données existantes.
    }
};