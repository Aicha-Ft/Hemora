
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('demandes_sang', function (Blueprint $table) {
            $table->id();

            $table->foreignId('demandeur_id')
                ->nullable()
                ->constrained('utilisateurs')
                ->nullOnDelete();

            $table->string('nom_beneficiaire', 150);

            $table->enum('groupe_sanguin', [
                'A',
                'B',
                'AB',
                'O'
            ]);

            $table->enum('rhesus', [
                'positif',
                'negatif'
            ]);

            $table->unsignedSmallInteger('quantite_poches');

            $table->date('date_besoin');

            $table->enum('niveau_urgence', [
                'faible',
                'moyen',
                'eleve',
                'critique'
            ]);

            $table->string('ville', 100);
            $table->string('adresse_etablissement', 255);
            $table->string('nom_etablissement', 150)->nullable();

            $table->text('description')->nullable();

            $table->enum('statut', [
                'en_attente',
                'en_cours',
                'satisfaite',
                'annulee',
                'expiree'
            ])->default('en_attente');

            $table->timestamps();

            $table->index(
                ['statut', 'date_besoin'],
                'demandes_sang_statut_date_index'
            );

            $table->index(
                ['ville', 'groupe_sanguin', 'rhesus'],
                'demandes_sang_recherche_index'
            );
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('demandes_sang');
    }
};
