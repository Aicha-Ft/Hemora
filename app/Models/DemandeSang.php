<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class DemandeSang extends Model
{
    use HasFactory;

    protected $table = 'demandes_sang';

    protected $fillable = [
        'demandeur_id',
        'nom_beneficiaire',
        'groupe_sanguin',
        'rhesus',
        'quantite_poches',
        'date_besoin',
        'niveau_urgence',
        'ville',
        'adresse_etablissement',
        'nom_etablissement',
        'description',
        'statut',
    ];

    protected function casts(): array
    {
        return [
            'date_besoin' => 'date',
            'quantite_poches' => 'integer',
        ];
    }

    /**
     * Une demande appartient à un demandeur.
     */
    public function demandeur(): BelongsTo
    {
        return $this->belongsTo(User::class, 'demandeur_id');
    }

    /**
     * Une demande peut recevoir plusieurs réponses de donneurs.
     */
    public function reponsesDons(): HasMany
    {
        return $this->hasMany(ReponseDon::class, 'demande_sang_id');
    }

    /**
     * Une demande peut être associée à plusieurs notifications.
     */
    public function notificationsHemora(): HasMany
    {
        return $this->hasMany(NotificationHemora::class, 'demande_sang_id');
    }
}
