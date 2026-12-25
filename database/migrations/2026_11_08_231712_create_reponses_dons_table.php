
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('reponses_dons', function (Blueprint $table) {
            $table->id();

            $table->foreignId('demande_sang_id')
                ->constrained('demandes_sang')
                ->cascadeOnDelete();

            $table->foreignId('donneur_id')
                ->constrained('utilisateurs')
                ->cascadeOnDelete();

            $table->text('message')->nullable();

            $table->enum('statut', [
                'en_attente',
                'acceptee',
                'refusee',
                'annulee'
            ])->default('en_attente');

            $table->timestamps();

            // Un donneur ne peut répondre qu'une seule fois
            // à une même demande.
            $table->unique(
                ['demande_sang_id', 'donneur_id'],
                'reponses_dons_demande_donneur_unique'
            );

            $table->index(
                ['donneur_id', 'statut'],
                'reponses_dons_donneur_statut_index'
            );
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('reponses_dons');
    }
};
