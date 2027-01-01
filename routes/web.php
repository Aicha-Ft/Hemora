
<?php

use Illuminate\Support\Facades\Route;

use App\Http\Controllers\Administrateur\DashboardAdminController;
use App\Http\Controllers\Administrateur\UtilisateurController;

use App\Http\Controllers\Demandeur\DemandeSangController;
use App\Http\Controllers\Demandeur\NotificationDemandeurController;
use App\Http\Controllers\Demandeur\ProfilDemandeurController;
use App\Http\Controllers\Demandeur\DashboardController;

use App\Http\Controllers\Donneur\DashboardDonneurController;
use App\Http\Controllers\Donneur\NotificationDonneurController;
use App\Http\Controllers\Administrateur\DemandeAdminController;
use App\Http\Controllers\Administrateur\ProfilAdminController;
/*
|--------------------------------------------------------------------------
| Accueil
|--------------------------------------------------------------------------
*/

Route::inertia('/', 'welcome')->name('home');

/*
|--------------------------------------------------------------------------
| Espaces authentifiés
|--------------------------------------------------------------------------
*/

Route::middleware(['auth'])->group(function () {

    Route::get('/dashboard', function () {
        $utilisateur = auth()->user();

        return match ($utilisateur->role) {
            'administrateur' => redirect()->route('administrateur.dashboard'),
            'donneur' => redirect()->route('donneur.dashboard'),
            'demandeur' => redirect()->route('demandeur.dashboard'),
            default => abort(403, 'Rôle utilisateur non reconnu.'),
        };
    })->name('dashboard');

    /*
    |--------------------------------------------------------------------------
    | Espace administrateur
    |--------------------------------------------------------------------------
    */

    Route::middleware('role:administrateur')
        ->prefix('administrateur')
        ->name('administrateur.')
        ->group(function () {

            // Tableau de bord
            Route::get('/dashboard', [
                DashboardAdminController::class,
                'index',
            ])->name('dashboard');

            // Gestion des utilisateurs
            Route::get('/utilisateurs', [
                UtilisateurController::class,
                'index',
            ])->name('utilisateurs.index');

            // Activer ou désactiver un compte
            Route::patch('/utilisateurs/{utilisateur}/statut', [
                UtilisateurController::class,
                'basculerStatut',
            ])
                ->whereNumber('utilisateur')
                ->name('utilisateurs.statut');
       
       // Gestion des demandes de sang
Route::get('/demandes', [DemandeAdminController::class, 'index'])
    ->name('demandes.index');

Route::get('/demandes/{demande}', [DemandeAdminController::class, 'show'])
    ->whereNumber('demande')
    ->name('demandes.show');

Route::patch('/demandes/{demande}/statut', [DemandeAdminController::class, 'modifierStatut'])
    ->whereNumber('demande')
    ->name('demandes.statut');
       
       Route::get('/utilisateurs/{utilisateur}', [UtilisateurController::class, 'show'])
    ->whereNumber('utilisateur')
    ->name('utilisateurs.show');
            
// Profil administrateur
Route::get('/profil', [ProfilAdminController::class, 'index'])
    ->name('profil.index');

Route::put('/profil', [ProfilAdminController::class, 'update'])
    ->name('profil.update');

Route::put('/profil/mot-de-passe', [ProfilAdminController::class, 'updatePassword'])
    ->name('profil.password');


});




    /*
    |--------------------------------------------------------------------------
    | Espace donneur
    |--------------------------------------------------------------------------
    */

    Route::middleware('role:donneur')
        ->prefix('donneur')
        ->name('donneur.')
        ->group(function () {

            Route::get('/dashboard', [
                DashboardDonneurController::class,
                'index',
            ])->name('dashboard');

            Route::get('/demandes', [
                DashboardDonneurController::class,
                'demandes',
            ])->name('demandes');

            Route::get('/demandes/{demande}', [
                DashboardDonneurController::class,
                'show',
            ])->whereNumber('demande')->name('demandes.show');

            Route::post('/demandes/{demande}/interesser', [
                DashboardDonneurController::class,
                'interesser',
            ])->whereNumber('demande')->name('demandes.interesser');

            Route::get('/dons-a-organiser', [
                DashboardDonneurController::class,
                'donsAOrganiser',
            ])->name('dons-a-organiser');

            Route::post('/reponses/{reponse}/confirmer-don', [
                DashboardDonneurController::class,
                'confirmerDon',
            ])->whereNumber('reponse')->name('reponses.confirmer-don');

            Route::get('/dons', [
                DashboardDonneurController::class,
                'mesDons',
            ])->name('dons');

            Route::get('/disponibilite', [
                DashboardDonneurController::class,
                'disponibilite',
            ])->name('disponibilite');

            Route::put('/disponibilite', [
                DashboardDonneurController::class,
                'enregistrerDisponibilite',
            ])->name('disponibilite.update');

            Route::get('/notifications', [
                NotificationDonneurController::class,
                'index',
            ])->name('notifications');

            Route::patch('/notifications/{notification}/lue', [
                NotificationDonneurController::class,
                'markAsRead',
            ])->whereNumber('notification')->name('notifications.read');

            Route::patch('/notifications/lire-toutes', [
                NotificationDonneurController::class,
                'markAllAsRead',
            ])->name('notifications.readAll');

            Route::get('/profil', [
                DashboardDonneurController::class,
                'profil',
            ])->name('profil');

            Route::put('/profil', [
                DashboardDonneurController::class,
                'modifierProfil',
            ])->name('profil.update');
        });

    /*
    |--------------------------------------------------------------------------
    | Espace demandeur
    |--------------------------------------------------------------------------
    */

    Route::middleware('role:demandeur')
        ->prefix('demandeur')
        ->name('demandeur.')
        ->group(function () {

            Route::get('/dashboard', [
                DashboardController::class,
                'index',
            ])->name('dashboard');

            Route::get('/dons-a-organiser', [
                DemandeSangController::class,
                'donsAOrganiser',
            ])->name('dons-a-organiser');

            Route::get('/demandes', [
                DemandeSangController::class,
                'index',
            ])->name('demandes.index');

            Route::get('/demandes/create', [
                DemandeSangController::class,
                'create',
            ])->name('demandes.create');

            Route::post('/demandes', [
                DemandeSangController::class,
                'store',
            ])->name('demandes.store');

            Route::patch('/demandes/{demande}/reponses/{reponse}/accepter', [
                DemandeSangController::class,
                'accepterReponse',
            ])
                ->whereNumber('demande')
                ->whereNumber('reponse')
                ->name('demandes.reponses.accepter');

            Route::patch('/demandes/{demande}/reponses/{reponse}/refuser', [
                DemandeSangController::class,
                'refuserReponse',
            ])
                ->whereNumber('demande')
                ->whereNumber('reponse')
                ->name('demandes.reponses.refuser');

            Route::post('/demandes/{demande}/reponses/{reponse}/confirmer-reception', [
                DemandeSangController::class,
                'confirmerReception',
            ])
                ->whereNumber('demande')
                ->whereNumber('reponse')
                ->name('demandes.reponses.confirmer-reception');

            Route::delete('/demandes/{demande}', [
                DemandeSangController::class,
                'destroy',
            ])->whereNumber('demande')->name('demandes.destroy');

            Route::get('/demandes/{demande}/classement-donneurs', [
                DemandeSangController::class,
                'classementDonneurs',
            ])->whereNumber('demande')->name('demandes.classement-donneurs');

            Route::get('/demandes/{demande}', [
                DemandeSangController::class,
                'show',
            ])->whereNumber('demande')->name('demandes.show');

            Route::get('/notifications', [
                NotificationDemandeurController::class,
                'index',
            ])->name('notifications.index');

            Route::patch('/notifications/{notification}/lue', [
                NotificationDemandeurController::class,
                'markAsRead',
            ])->whereNumber('notification')->name('notifications.read');

            Route::patch('/notifications/lire-toutes', [
                NotificationDemandeurController::class,
                'markAllAsRead',
            ])->name('notifications.readAll');

            Route::get('/profil', [
                ProfilDemandeurController::class,
                'index',
            ])->name('profil.index');

            Route::put('/profil', [
                ProfilDemandeurController::class,
                'update',
            ])->name('profil.update');
        });
});

/*
|--------------------------------------------------------------------------
| Paramètres
|--------------------------------------------------------------------------
*/

require __DIR__ . '/settings.php';
