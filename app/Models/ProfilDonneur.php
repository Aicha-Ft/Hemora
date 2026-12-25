<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ProfilDonneur extends Model
{
    use HasFactory;

    protected $table = 'profils_donneurs';

    protected $fillable = [
        'utilisateur_id',
        'date_naissance',
        'sexe',
        'groupe_sanguin',
        'rhesus',
        'ville',
        'gouvernorat',
        'derniere_date_don',
        'disponible',
        'moyen_contact',
        'notifications_activees',
    ];

    protected function casts(): array
    {
        return [
            'date_naissance' => 'date',
            'derniere_date_don' => 'date',
            'disponible' => 'boolean',
            'notifications_activees' => 'boolean',
        ];
    }

    public function utilisateur(): BelongsTo
    {
        return $this->belongsTo(User::class, 'utilisateur_id');
    }
}
