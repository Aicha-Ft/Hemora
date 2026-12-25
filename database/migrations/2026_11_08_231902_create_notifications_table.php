
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('notifications', function (Blueprint $table) {
            $table->id();

            $table->foreignId('utilisateur_id')
                ->constrained('utilisateurs')
                ->cascadeOnDelete();

            $table->foreignId('demande_sang_id')
                ->nullable()
                ->constrained('demandes_sang')
                ->nullOnDelete();

            $table->string('titre', 150);
            $table->text('contenu');

            $table->enum('type', [
                'nouvelle_demande',
                'nouvelle_reponse',
                'reponse_acceptee',
                'reponse_refusee',
                'demande_satisfaite',
                'demande_annulee',
                'rappel'
            ]);

            $table->boolean('lue')->default(false);
            $table->timestamp('lue_le')->nullable();

            $table->timestamps();

            $table->index(
                ['utilisateur_id', 'lue'],
                'notifications_utilisateur_lue_index'
            );
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('notifications');
    }
};
