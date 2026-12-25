<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class ReponseDon extends Model
{
    use HasFactory;

    protected $table = 'reponses_dons';

    protected $fillable = [
        'demande_sang_id',
        'donneur_id',
        'message',
        'statut',
        'don_confirme_par_donneur',
        'don_confirme_par_demandeur',
        'date_confirmation_donneur',
        'date_confirmation_demandeur',
    ];

    protected function casts(): array
    {
        return [
            'don_confirme_par_donneur' => 'boolean',
            'don_confirme_par_demandeur' => 'boolean',
            'date_confirmation_donneur' => 'datetime',
            'date_confirmation_demandeur' => 'datetime',
        ];
    }

    /**
     * Une réponse concerne une demande de sang.
     */
    public function demandeSang(): BelongsTo
    {
        return $this->belongsTo(DemandeSang::class, 'demande_sang_id');
    }

    /**
     * Une réponse appartient à un donneur.
     */
    public function donneur(): BelongsTo
    {
        return $this->belongsTo(User::class, 'donneur_id');
    }
}