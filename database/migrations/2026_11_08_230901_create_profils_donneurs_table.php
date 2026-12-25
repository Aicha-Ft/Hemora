
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('profils_donneurs', function (Blueprint $table) {
            $table->id();

            $table->foreignId('utilisateur_id')
                ->unique()
                ->constrained('utilisateurs')
                ->cascadeOnDelete();

            $table->date('date_naissance');

            $table->enum('sexe', [
                'homme',
                'femme',
                'autre',
                'non_precise'
            ])->nullable();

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

            $table->string('ville', 100);

            $table->date('derniere_date_don')->nullable();

            $table->boolean('disponible')->default(true);

            $table->timestamps();

            $table->index([
                'groupe_sanguin',
                'rhesus',
                'ville',
                'disponible'
            ], 'profils_donneurs_recherche_index');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('profils_donneurs');
    }
};
