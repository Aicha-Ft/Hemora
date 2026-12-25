<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasColumn('profils_donneurs', 'gouvernorat')) {
            Schema::table('profils_donneurs', function (Blueprint $table) {
                $table->string('gouvernorat', 100)->nullable()->after('ville');
            });
        }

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
        Schema::table('profils_donneurs', function (Blueprint $table) {
            $columns = [];

            foreach ([
                'gouvernorat',
                'moyen_contact',
                'notifications_activees',
            ] as $column) {
                if (Schema::hasColumn('profils_donneurs', $column)) {
                    $columns[] = $column;
                }
            }

            if (!empty($columns)) {
                $table->dropColumn($columns);
            }
        });
    }
};