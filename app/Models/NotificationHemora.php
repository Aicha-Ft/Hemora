<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class NotificationHemora extends Model
{
    use HasFactory;

    protected $table = 'notifications';

    protected $fillable = [
        'utilisateur_id',
        'demande_sang_id',
        'titre',
        'contenu',
        'type',
        'lue',
        'lue_le',
    ];

    protected function casts(): array
    {
        return [
            'lue' => 'boolean',
            'lue_le' => 'datetime',
        ];
    }

    /**
     * Une notification appartient à un utilisateur.
     */
    public function utilisateur(): BelongsTo
    {
        return $this->belongsTo(User::class, 'utilisateur_id');
    }

    /**
     * Une notification peut concerner une demande de sang.
     */
    public function demandeSang(): BelongsTo
    {
        return $this->belongsTo(DemandeSang::class, 'demande_sang_id');
    }
}
