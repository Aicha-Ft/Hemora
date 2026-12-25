<?php

namespace App\Models;

use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Fortify\Contracts\PasskeyUser;
use Laravel\Fortify\PasskeyAuthenticatable;
use Laravel\Fortify\TwoFactorAuthenticatable;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

#[Fillable([
    'nom',
    'prenom',
    'email',
    'telephone',
    'mot_de_passe',
    'role',
    'actif',
    'photo_profil',
])]
#[Hidden([
    'mot_de_passe',
    'two_factor_secret',
    'two_factor_recovery_codes',
    'remember_token',
])]
class User extends Authenticatable implements PasskeyUser
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable, PasskeyAuthenticatable, TwoFactorAuthenticatable;

    protected $table = 'utilisateurs';

    /**
     * Nom de la colonne contenant le mot de passe.
     */
    public function getAuthPasswordName(): string
    {
        return 'mot_de_passe';
    }

    /**
     * Conversion des attributs.
     */
    protected function casts(): array
    {
        return [
            'mot_de_passe' => 'hashed',
            'actif' => 'boolean',
            'two_factor_confirmed_at' => 'datetime',
        ];
    }

    /**
     * Un utilisateur peut posséder un profil donneur.
     */
    public function profilDonneur(): HasOne
    {
        return $this->hasOne(ProfilDonneur::class, 'utilisateur_id');
    }

    /**
     * Un utilisateur peut créer plusieurs demandes de sang.
     */
    public function demandesSang(): HasMany
    {
        return $this->hasMany(DemandeSang::class, 'demandeur_id');
    }

    /**
     * Un utilisateur peut envoyer plusieurs réponses de don.
     */
    public function reponsesDons(): HasMany
    {
        return $this->hasMany(ReponseDon::class, 'donneur_id');
    }

    /**
     * Un utilisateur peut recevoir plusieurs notifications HEMORA.
     */
    public function notificationsHemora(): HasMany
    {
        return $this->hasMany(NotificationHemora::class, 'utilisateur_id');
    }
}
