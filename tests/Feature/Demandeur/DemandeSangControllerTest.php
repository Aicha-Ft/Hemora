<?php

use App\Ai\Agents\MatchingDonneurAgent;
use App\Models\DemandeSang;
use App\Models\NotificationHemora;
use App\Models\ProfilDonneur;
use App\Models\User;
use App\Services\Matching\MatchingDonneurService;
use Laravel\Ai\Exceptions\ProviderConnectionException;

test('returns only recommendation fields to the demand owner and caches the result', function () {
    $demandeur = User::factory()->demandeur()->create();
    $donneur = User::factory()->donneur()->create();
    $demande = DemandeSang::factory()->create([
        'demandeur_id' => $demandeur->id,
    ]);
    ProfilDonneur::factory()->create([
        'utilisateur_id' => $donneur->id,
        'disponible' => true,
    ]);
    $resultatMatching = [
        'mode' => 'ia',
        'total' => 1,
        'donneurs' => [[
            'id' => $donneur->id,
            'groupe_sanguin' => 'A',
            'rhesus' => 'positif',
            'ville' => 'Tataouine',
            'gouvernorat' => 'Tataouine',
            'score' => 95,
            'raison' => 'Priorité géographique élevée.',
            'nom' => $donneur->nom,
            'email' => $donneur->email,
            'telephone' => $donneur->telephone,
        ]],
    ];
    $matchingDonneurService = Mockery::mock(MatchingDonneurService::class);
    $matchingDonneurService->shouldReceive('classerDonneurs')
        ->once()
        ->with(Mockery::on(
            fn (DemandeSang $demandeRecue): bool => $demandeRecue->is($demande)
        ))
        ->andReturn($resultatMatching);
    $this->app->instance(MatchingDonneurService::class, $matchingDonneurService);

    $this->actingAs($demandeur);
    $url = route('demandeur.demandes.classement-donneurs', ['demande' => $demande->id]);
    $reponseAttendue = [
        'mode' => 'ia',
        'total' => 1,
        'donneurs' => [[
            'score' => 95,
            'raison' => 'Priorité géographique élevée.',
        ]],
    ];

    $this->getJson($url)->assertOk()->assertExactJson($reponseAttendue);
    $this->getJson($url)->assertOk()->assertExactJson($reponseAttendue);
});

test('forbids another demander from consulting a cached recommendation', function () {
    $demandeur = User::factory()->demandeur()->create();
    $autreDemandeur = User::factory()->demandeur()->create();
    $demande = DemandeSang::factory()->create([
        'demandeur_id' => $demandeur->id,
    ]);
    $matchingDonneurService = Mockery::mock(MatchingDonneurService::class);
    $matchingDonneurService->shouldReceive('classerDonneurs')
        ->once()
        ->andReturn([
            'mode' => 'classique',
            'total' => 0,
            'donneurs' => [],
        ]);
    $this->app->instance(MatchingDonneurService::class, $matchingDonneurService);
    $url = route('demandeur.demandes.classement-donneurs', ['demande' => $demande->id]);

    $this->actingAs($demandeur)->getJson($url)->assertOk();
    $this->actingAs($autreDemandeur)
        ->getJson($url)
        ->assertForbidden();
});

test('returns 401 when a guest requests the recommendation', function () {
    $demande = DemandeSang::factory()->create();

    $this->getJson(route('demandeur.demandes.classement-donneurs', ['demande' => $demande->id]))
        ->assertUnauthorized();
});

test('returns an empty recommendation when no compatible donor is found', function () {
    $demandeur = User::factory()->demandeur()->create();
    $demande = DemandeSang::factory()->create([
        'demandeur_id' => $demandeur->id,
    ]);
    $matchingDonneurService = Mockery::mock(MatchingDonneurService::class);
    $matchingDonneurService->shouldReceive('classerDonneurs')
        ->once()
        ->andReturn([
            'mode' => 'classique',
            'total' => 0,
            'donneurs' => [],
        ]);
    $this->app->instance(MatchingDonneurService::class, $matchingDonneurService);

    $this->actingAs($demandeur)
        ->getJson(route('demandeur.demandes.classement-donneurs', ['demande' => $demande->id]))
        ->assertOk()
        ->assertExactJson([
            'mode' => 'classique',
            'total' => 0,
            'donneurs' => [],
        ]);
});

test('returns the classic ranking without prompting the agent when Ollama is disabled', function () {
    $demandeur = User::factory()->demandeur()->create();
    ProfilDonneur::factory()->create([
        'groupe_sanguin' => 'O',
        'rhesus' => 'negatif',
        'ville' => 'Tataouine',
        'disponible' => true,
    ]);
    $demande = DemandeSang::factory()->create([
        'demandeur_id' => $demandeur->id,
        'groupe_sanguin' => 'A',
        'rhesus' => 'positif',
        'ville' => 'Tataouine',
    ]);
    config()->set('ollama.enabled', false);
    MatchingDonneurAgent::fake()->preventStrayPrompts();

    $response = $this->actingAs($demandeur)
        ->getJson(route('demandeur.demandes.classement-donneurs', ['demande' => $demande->id]));

    MatchingDonneurAgent::assertNeverPrompted();
    $response->assertOk()
        ->assertJsonPath('mode', 'classique')
        ->assertJsonPath('total', 1)
        ->assertJsonPath('donneurs.0.score', 100)
        ->assertJsonPath('donneurs.0.raison', 'Priorité géographique élevée.');
});

test('returns the classic ranking when Ollama is unavailable', function () {
    $demandeur = User::factory()->demandeur()->create();
    ProfilDonneur::factory()->create([
        'groupe_sanguin' => 'O',
        'rhesus' => 'negatif',
        'ville' => 'Tataouine',
        'disponible' => true,
    ]);
    $demande = DemandeSang::factory()->create([
        'demandeur_id' => $demandeur->id,
        'groupe_sanguin' => 'A',
        'rhesus' => 'positif',
        'ville' => 'Tataouine',
    ]);
    MatchingDonneurAgent::fake(function (): never {
        throw ProviderConnectionException::forProvider('ollama');
    });

    $response = $this->actingAs($demandeur)
        ->getJson(route('demandeur.demandes.classement-donneurs', ['demande' => $demande->id]));

    $response->assertOk()
        ->assertJsonPath('mode', 'classique')
        ->assertJsonPath('total', 1)
        ->assertJsonPath('donneurs.0.raison', 'Priorité géographique élevée.');
});

test('recalcule le cache lorsqu’un donneur devient indisponible ou inactif', function (string $changement) {
    $demandeur = User::factory()->demandeur()->create();
    $profil = ProfilDonneur::factory()->create([
        'groupe_sanguin' => 'O',
        'rhesus' => 'negatif',
        'ville' => 'Tataouine',
        'disponible' => true,
    ]);
    $demande = DemandeSang::factory()->create([
        'demandeur_id' => $demandeur->id,
        'groupe_sanguin' => 'A',
        'rhesus' => 'positif',
        'ville' => 'Tataouine',
    ]);
    MatchingDonneurAgent::fake([
        [
            'classement' => [
                ['identifiant' => 'donneur_1', 'score' => 95],
            ],
        ],
    ]);
    $url = route('demandeur.demandes.classement-donneurs', ['demande' => $demande->id]);

    $this->actingAs($demandeur)
        ->getJson($url)
        ->assertOk()
        ->assertJsonPath('total', 1);

    if ($changement === 'disponibilite') {
        $profil->update(['disponible' => false]);
    } else {
        User::query()->findOrFail($profil->utilisateur_id)->update(['actif' => false]);
    }

    $this->getJson($url)
        ->assertOk()
        ->assertExactJson([
            'mode' => 'classique',
            'total' => 0,
            'donneurs' => [],
        ]);
})->with([
    'availability change' => ['disponibilite'],
    'account deactivation' => ['actif'],
]);

test('ne divulgue jamais une raison libre fournie par l’IA dans le classement', function (string $raison) {
    $demandeur = User::factory()->demandeur()->create();
    ProfilDonneur::factory()->create([
        'groupe_sanguin' => 'O',
        'rhesus' => 'negatif',
        'ville' => 'Tataouine',
        'disponible' => true,
    ]);
    $demande = DemandeSang::factory()->create([
        'demandeur_id' => $demandeur->id,
        'groupe_sanguin' => 'A',
        'rhesus' => 'positif',
        'ville' => 'Tataouine',
    ]);
    MatchingDonneurAgent::fake([
        [
            'classement' => [
                [
                    'identifiant' => 'donneur_1',
                    'score' => 99,
                    'raison' => $raison,
                ],
            ],
        ],
    ]);

    $response = $this->actingAs($demandeur)->getJson(
        route('demandeur.demandes.classement-donneurs', ['demande' => $demande->id])
    );

    $response->assertOk()->assertExactJson([
        'mode' => 'classique',
        'total' => 1,
        'donneurs' => [[
            'score' => 100,
            'raison' => 'Priorité géographique élevée.',
        ]],
    ]);

    expect($response->getContent())->not->toContain($raison);
})->with([
    'email' => ['donneur-prive@example.test'],
    'phone number' => ['+216 22 123 456'],
    'name' => ['Nom confidentiel du donneur'],
    'misleading medical claim' => ['Don garanti et compatibilité médicale certaine.'],
]);

test('creates a request and notifies all compatible donors without calling the matching service', function () {
    $demandeur = User::factory()->demandeur()->create();
    $donneurA = User::factory()->donneur()->create();
    $donneurO = User::factory()->donneur()->create();
    $donneurIncompatible = User::factory()->donneur()->create();
    $donneurIndisponible = User::factory()->donneur()->create();
    $donneurDesactive = User::factory()->donneur()->create(['actif' => false]);

    ProfilDonneur::factory()->create([
        'utilisateur_id' => $donneurA->id,
        'groupe_sanguin' => 'A',
        'rhesus' => 'positif',
        'disponible' => true,
    ]);
    ProfilDonneur::factory()->create([
        'utilisateur_id' => $donneurO->id,
        'groupe_sanguin' => 'O',
        'rhesus' => 'negatif',
        'disponible' => true,
    ]);
    ProfilDonneur::factory()->create([
        'utilisateur_id' => $donneurIncompatible->id,
        'groupe_sanguin' => 'B',
        'rhesus' => 'positif',
        'disponible' => true,
    ]);
    ProfilDonneur::factory()->create([
        'utilisateur_id' => $donneurIndisponible->id,
        'groupe_sanguin' => 'A',
        'rhesus' => 'positif',
        'disponible' => false,
    ]);
    ProfilDonneur::factory()->create([
        'utilisateur_id' => $donneurDesactive->id,
        'groupe_sanguin' => 'A',
        'rhesus' => 'positif',
        'disponible' => true,
    ]);
    $matchingDonneurService = Mockery::mock(MatchingDonneurService::class);
    $matchingDonneurService->shouldNotReceive('classerDonneurs');
    $this->app->instance(MatchingDonneurService::class, $matchingDonneurService);

    $response = $this->actingAs($demandeur)->post(route('demandeur.demandes.store'), [
        'nom_beneficiaire' => 'Bénéficiaire Test',
        'groupe_sanguin' => 'A',
        'rhesus' => 'positif',
        'quantite_poches' => 2,
        'date_besoin' => now()->addDays(2)->toDateString(),
        'niveau_urgence' => 'eleve',
        'ville' => 'Tataouine',
        'adresse_etablissement' => 'Adresse de l’établissement',
        'nom_etablissement' => 'Hôpital Test',
        'description' => 'Demande de test.',
    ]);

    $response->assertSessionHasNoErrors()
        ->assertRedirect(route('demandeur.demandes.index'));
    $demandeCreee = DemandeSang::query()
        ->where('demandeur_id', $demandeur->id)
        ->firstOrFail();
    $utilisateursNotifies = NotificationHemora::query()
        ->where('demande_sang_id', $demandeCreee->id)
        ->orderBy('utilisateur_id')
        ->pluck('utilisateur_id')
        ->all();
    $utilisateursAttendus = [$donneurA->id, $donneurO->id];
    sort($utilisateursAttendus);

    expect($utilisateursNotifies)->toBe($utilisateursAttendus);
});
