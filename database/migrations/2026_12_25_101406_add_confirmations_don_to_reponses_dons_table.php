<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('reponses_dons', function (Blueprint $table) {
            $table->boolean('don_confirme_par_donneur')
                ->default(false)
                ->after('statut');

            $table->boolean('don_confirme_par_demandeur')
                ->default(false)
                ->after('don_confirme_par_donneur');

            $table->timestamp('date_confirmation_donneur')
                ->nullable()
                ->after('don_confirme_par_demandeur');

            $table->timestamp('date_confirmation_demandeur')
                ->nullable()
                ->after('date_confirmation_donneur');
        });
    }

    public function down(): void
    {
        Schema::table('reponses_dons', function (Blueprint $table) {
            $table->dropColumn([
                'don_confirme_par_donneur',
                'don_confirme_par_demandeur',
                'date_confirmation_donneur',
                'date_confirmation_demandeur',
            ]);
        });
    }
};