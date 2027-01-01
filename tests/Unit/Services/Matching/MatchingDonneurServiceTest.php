<?php

use App\Ai\Agents\MatchingDonneurAgent;
use App\Models\DemandeSang;
use App\Models\ProfilDonneur;
use App\Models\User;
use App\Services\Matching\MatchingDonneurService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Laravel\Ai\Exceptions\AiException;
use Laravel\Ai\Exceptions\ProviderConnectionException;
use Tests\TestCase;

uses(TestCase::class, RefreshDatabase::class);

beforeEach(function () {
    config()->set('ollama.enabled', true);
    config()->set('ollama.model', 'qwen3:4b');
    config()->set('ollama.timeout', 120);

    Http::preventStrayRequests();
});

test('il transmet au modèle uniquement les donneurs compatibles selon les règles ABO existantes', function () {
    $donneurA = creerProfilPourMatching(['groupe_sanguin' => 'A', 'rhesus' => 'positif']);
    $donneurO = creerProfilPourMatching(['groupe_sanguin' => 'O', 'rhesus' => 'negatif']);
    $donneurB = creerProfilPourMatching(['groupe_sanguin' => 'B', 'rhesus' => 'positif']);
    $demande = creerDemandePourMatching(['groupe_sanguin' => 'A', 'rhesus' => 'positif']);

    preparerClassementAgentFactice([
        ['identifiant' => 'donneur_1', 'score' => 90],
    ]);

    $resultat = app(MatchingDonneurService::class)->classerDonneurs($demande);

    $identifiantsDonneurs = array_column($resultat['donneurs'], 'id');

    expect($identifiantsDonneurs)->toContain(
        (int) $donneurA->utilisateur_id,
        (int) $donneurO->utilisateur_id
    );
    expect(in_array((int) $donneurB->utilisateur_id, $identifiantsDonneurs, true))->toBeFalse();
});

test('il exclut le rhésus positif pour une demande de rhésus négatif', function () {
    $donneurNegatif = creerProfilPourMatching(['rhesus' => 'negatif']);
    creerProfilPourMatching(['rhesus' => 'positif']);
    $demande = creerDemandePourMatching(['rhesus' => 'negatif']);

    preparerClassementAgentFactice([
        ['identifiant' => 'donneur_1', 'score' => 90],
    ]);

    $resultat = app(MatchingDonneurService::class)->classerDonneurs($demande);

    expect(array_column($resultat['donneurs'], 'id'))
        ->toBe([(int) $donneurNegatif->utilisateur_id]);
});

test('il inclut les donneurs négatifs pour une demande de rhésus positif', function () {
    $donneurNegatif = creerProfilPourMatching(['rhesus' => 'negatif']);
    $demande = creerDemandePourMatching(['rhesus' => 'positif']);

    preparerClassementAgentFactice([
        ['identifiant' => 'donneur_1', 'score' => 90],
    ]);

    $resultat = app(MatchingDonneurService::class)->classerDonneurs($demande);

    expect(array_column($resultat['donneurs'], 'id'))
        ->toContain((int) $donneurNegatif->utilisateur_id);
});

test('il respecte la matrice ABO complète sans transmettre les groupes sanguins au modèle', function (
    string $groupeDemande,
    array $groupesAttendus
) {
    foreach (['O', 'A', 'B', 'AB'] as $groupeSanguin) {
        creerProfilPourMatching([
            'groupe_sanguin' => $groupeSanguin,
            'rhesus' => 'positif',
        ]);
    }

    $demande = creerDemandePourMatching([
        'groupe_sanguin' => $groupeDemande,
        'rhesus' => 'positif',
    ]);

    MatchingDonneurAgent::fake(function (string $prompt): array {
        $chargeUtile = json_decode($prompt, true, 512, JSON_THROW_ON_ERROR);

        return [
            'classement' => array_map(
                static fn (array $donneur): array => [
                    'identifiant' => $donneur['identifiant'],
                    'score' => 50,
                ],
                $chargeUtile['donneurs']
            ),
        ];
    });

    $resultat = app(MatchingDonneurService::class)->classerDonneurs($demande);
    $groupesClasses = array_column($resultat['donneurs'], 'groupe_sanguin');
    sort($groupesAttendus);
    sort($groupesClasses);

    expect($groupesClasses)->toBe($groupesAttendus);
})->with([
    'receveur O' => ['O', ['O']],
    'receveur A' => ['A', ['A', 'O']],
    'receveur B' => ['B', ['B', 'O']],
    'receveur AB' => ['AB', ['A', 'B', 'AB', 'O']],
]);

test('il respecte les deux profils Rhésus pour les receveurs positifs et négatifs', function (
    string $rhesusDemande,
    array $rhesusAttendus
) {
    foreach (['positif', 'negatif'] as $rhesus) {
        creerProfilPourMatching([
            'groupe_sanguin' => 'O',
            'rhesus' => $rhesus,
        ]);
    }

    $demande = creerDemandePourMatching([
        'groupe_sanguin' => 'O',
        'rhesus' => $rhesusDemande,
    ]);

    MatchingDonneurAgent::fake(function (string $prompt): array {
        $chargeUtile = json_decode($prompt, true, 512, JSON_THROW_ON_ERROR);

        return [
            'classement' => array_map(
                static fn (array $donneur): array => [
                    'identifiant' => $donneur['identifiant'],
                    'score' => 50,
                ],
                $chargeUtile['donneurs']
            ),
        ];
    });

    $resultat = app(MatchingDonneurService::class)->classerDonneurs($demande);
    $rhesusClasses = array_column($resultat['donneurs'], 'rhesus');
    sort($rhesusAttendus);
    sort($rhesusClasses);

    expect($rhesusClasses)->toBe($rhesusAttendus);
})->with([
    'receveur positif' => ['positif', ['positif', 'negatif']],
    'receveur négatif' => ['negatif', ['negatif']],
]);

test('il exclut les donneurs indisponibles avant tout appel à l’agent', function () {
    creerProfilPourMatching(['disponible' => false]);
    $demande = creerDemandePourMatching();

    MatchingDonneurAgent::fake()->preventStrayPrompts();

    $resultat = app(MatchingDonneurService::class)->classerDonneurs($demande);

    MatchingDonneurAgent::assertNeverPrompted();

    expect($resultat)->toMatchArray([
        'mode' => 'classique',
        'total' => 0,
        'donneurs' => [],
    ]);
});

test('il exclut les comptes utilisateurs désactivés avant tout appel à l’agent', function () {
    $utilisateur = User::factory()->donneur()->create(['actif' => false]);
    creerProfilPourMatching(['utilisateur_id' => $utilisateur->id]);
    $demande = creerDemandePourMatching();

    MatchingDonneurAgent::fake()->preventStrayPrompts();

    $resultat = app(MatchingDonneurService::class)->classerDonneurs($demande);

    MatchingDonneurAgent::assertNeverPrompted();

    expect($resultat['total'])->toBe(0);
});

test('il classe classiquement sans appeler l’agent lorsque Ollama est désactivé', function () {
    $donneur = creerProfilPourMatching(['ville' => 'Tataouine']);
    $demande = creerDemandePourMatching(['ville' => 'Tataouine']);
    config()->set('ollama.enabled', false);

    MatchingDonneurAgent::fake()->preventStrayPrompts();

    $resultat = app(MatchingDonneurService::class)->classerDonneurs($demande);

    MatchingDonneurAgent::assertNeverPrompted();

    expect($resultat)->toMatchArray([
        'mode' => 'classique',
        'total' => 1,
    ])
        ->and($resultat['donneurs'][0])->toMatchArray([
            'id' => (int) $donneur->utilisateur_id,
            'score' => 100,
        ]);
});

test('il applique le classement IA, associe les identifiants et complète les donneurs omis sans données personnelles', function () {
    $donneurClasseParIa = creerProfilPourMatching([
        'ville' => 'Tataouine',
        'gouvernorat' => 'Tataouine',
    ]);
    $donneurOmis = creerProfilPourMatching([
        'ville' => 'Sfax',
        'gouvernorat' => 'Sfax',
    ]);
    $demande = creerDemandePourMatching([
        'ville' => 'Tataouine',
    ]);
    $utilisateurDonneur = User::query()->findOrFail($donneurClasseParIa->utilisateur_id);
    $nomDonneur = $utilisateurDonneur->nom;
    $emailDonneur = $utilisateurDonneur->email;
    $telephoneDonneur = $utilisateurDonneur->telephone;
    $promptEnvoye = null;

    MatchingDonneurAgent::fake(function (string $prompt) use (&$promptEnvoye): array {
        $promptEnvoye = $prompt;

        return [
            'classement' => [
                [
                    'identifiant' => 'donneur_1',
                    'score' => 97,
                ],
            ],
        ];
    });

    $resultat = app(MatchingDonneurService::class)->classerDonneurs($demande);
    $chargeUtile = json_decode((string) $promptEnvoye, true, 512, JSON_THROW_ON_ERROR);

    expect(array_keys($chargeUtile))->toBe(['donneurs'])
        ->and(array_keys($chargeUtile['donneurs'][0]))->toBe(['identifiant', 'categorie_geographique'])
        ->and($chargeUtile['donneurs'][0]['identifiant'])->toBe('donneur_1')
        ->and($chargeUtile['donneurs'][0]['categorie_geographique'])->toBe('ville_identique')
        ->and(str_contains((string) $promptEnvoye, 'Tataouine'))->toBeFalse()
        ->and(str_contains((string) $promptEnvoye, 'Sfax'))->toBeFalse()
        ->and(str_contains((string) $promptEnvoye, $nomDonneur))->toBeFalse()
        ->and(str_contains((string) $promptEnvoye, $emailDonneur))->toBeFalse()
        ->and(str_contains((string) $promptEnvoye, (string) $telephoneDonneur))->toBeFalse()
        ->and($resultat['mode'])->toBe('ia')
        ->and($resultat['total'])->toBe(2)
        ->and($resultat['donneurs'][0])->toMatchArray([
            'id' => (int) $donneurClasseParIa->utilisateur_id,
            'score' => 97,
            'raison' => 'Priorité géographique élevée.',
        ])
        ->and($resultat['donneurs'][1])->toMatchArray([
            'id' => (int) $donneurOmis->utilisateur_id,
            'score' => 50,
        ]);
});

test('il reclasse les donneurs omis avant les donneurs IA lorsque leur score classique est supérieur', function () {
    $donneurClasseParIa = creerProfilPourMatching(['ville' => 'Sfax']);
    $donneurOmis = creerProfilPourMatching(['ville' => 'Tataouine']);
    $demande = creerDemandePourMatching(['ville' => 'Tataouine']);

    preparerClassementAgentFactice([
        ['identifiant' => 'donneur_1', 'score' => 50],
    ]);

    $resultat = app(MatchingDonneurService::class)->classerDonneurs($demande);

    expect(array_column($resultat['donneurs'], 'id'))->toBe([
        (int) $donneurOmis->utilisateur_id,
        (int) $donneurClasseParIa->utilisateur_id,
    ])
        ->and(array_column($resultat['donneurs'], 'score'))->toBe([100, 50])
        ->and($resultat['donneurs'][0]['raison'])->toBe('Priorité géographique élevée.')
        ->and($resultat['donneurs'][1]['raison'])->toBe('Priorité géographique standard.');
});

test('il départage les scores égaux par identifiant utilisateur croissant', function () {
    $donneurOmis = creerProfilPourMatching(['ville' => 'Tataouine']);
    $donneurClasseParIa = creerProfilPourMatching(['ville' => 'Tataouine']);
    $demande = creerDemandePourMatching(['ville' => 'Tataouine']);

    preparerClassementAgentFactice([
        ['identifiant' => 'donneur_2', 'score' => 100],
    ]);

    $resultat = app(MatchingDonneurService::class)->classerDonneurs($demande);

    expect(array_column($resultat['donneurs'], 'id'))->toBe([
        (int) $donneurOmis->utilisateur_id,
        (int) $donneurClasseParIa->utilisateur_id,
    ])
        ->and(array_column($resultat['donneurs'], 'score'))->toBe([100, 100])
        ->and($resultat['donneurs'][0]['raison'])->toBe('Priorité géographique élevée.')
        ->and($resultat['donneurs'][1]['raison'])->toBe('Priorité géographique élevée.');
});

test('il utilise le classement classique si la réponse structurée est incorrecte', function () {
    creerProfilPourMatching();
    $demande = creerDemandePourMatching();

    preparerReponseAgentFactice(['erreur' => 'format invalide']);

    $resultat = app(MatchingDonneurService::class)->classerDonneurs($demande);

    expect($resultat['mode'])->toBe('classique')
        ->and($resultat['total'])->toBe(1);
});

test('il rejette un identifiant inconnu fourni par l’IA', function () {
    creerProfilPourMatching();
    $demande = creerDemandePourMatching();

    preparerClassementAgentFactice([
        ['identifiant' => 'donneur_inconnu', 'score' => 90],
    ]);

    $resultat = app(MatchingDonneurService::class)->classerDonneurs($demande);

    expect($resultat['mode'])->toBe('classique')
        ->and($resultat['total'])->toBe(1);
});

test('il rejette les identifiants donneur répétés par l’IA', function () {
    creerProfilPourMatching();
    $demande = creerDemandePourMatching();

    preparerClassementAgentFactice([
        ['identifiant' => 'donneur_1', 'score' => 90],
        ['identifiant' => 'donneur_1', 'score' => 80],
    ]);

    $resultat = app(MatchingDonneurService::class)->classerDonneurs($demande);

    expect($resultat['mode'])->toBe('classique')
        ->and($resultat['donneurs'])->toHaveCount(1);
});

test('il rejette un score IA hors de l’intervalle autorisé', function () {
    creerProfilPourMatching();
    $demande = creerDemandePourMatching();

    preparerClassementAgentFactice([
        ['identifiant' => 'donneur_1', 'score' => 101],
    ]);

    $resultat = app(MatchingDonneurService::class)->classerDonneurs($demande);

    expect($resultat['mode'])->toBe('classique');
});

test('il rejette un score IA qui n’est pas un entier', function () {
    creerProfilPourMatching();
    $demande = creerDemandePourMatching();

    preparerClassementAgentFactice([
        ['identifiant' => 'donneur_1', 'score' => '90'],
    ]);

    $resultat = app(MatchingDonneurService::class)->classerDonneurs($demande);

    expect($resultat['mode'])->toBe('classique');
});

test('il rejette tout champ de raison libre fourni par l’IA', function () {
    creerProfilPourMatching();
    $demande = creerDemandePourMatching();

    preparerClassementAgentFactice([
        ['identifiant' => 'donneur_1', 'score' => 90, 'raison' => 'Texte non autorisé.'],
    ]);

    $resultat = app(MatchingDonneurService::class)->classerDonneurs($demande);

    expect($resultat['mode'])->toBe('classique');
});

test('il utilise le classement classique si la réponse IA ne classe aucun donneur', function () {
    creerProfilPourMatching();
    $demande = creerDemandePourMatching();

    preparerClassementAgentFactice([]);

    $resultat = app(MatchingDonneurService::class)->classerDonneurs($demande);

    expect($resultat['mode'])->toBe('classique')
        ->and($resultat['total'])->toBe(1);
});

test('il utilise le classement classique si Ollama est indisponible', function () {
    creerProfilPourMatching();
    $demande = creerDemandePourMatching();

    preparerErreurAgentFactice(ProviderConnectionException::forProvider('ollama'));

    $resultat = app(MatchingDonneurService::class)->classerDonneurs($demande);

    expect($resultat['mode'])->toBe('classique')
        ->and($resultat['total'])->toBe(1);
});

test('il utilise le classement classique si Ollama dépasse le délai autorisé', function () {
    creerProfilPourMatching();
    $demande = creerDemandePourMatching();

    preparerErreurAgentFactice(ProviderConnectionException::forProvider(
        'ollama',
        28,
        new ConnectionException('Le délai de connexion a expiré.')
    ));

    $resultat = app(MatchingDonneurService::class)->classerDonneurs($demande);

    expect($resultat['mode'])->toBe('classique')
        ->and($resultat['total'])->toBe(1);
});

test('il utilise le classement classique après une exception du SDK IA', function () {
    creerProfilPourMatching();
    $demande = creerDemandePourMatching();

    preparerErreurAgentFactice(new AiException('La réponse du fournisseur est invalide.'));

    $resultat = app(MatchingDonneurService::class)->classerDonneurs($demande);

    expect($resultat['mode'])->toBe('classique')
        ->and($resultat['total'])->toBe(1);
});

test('il ne journalise pas le contenu d’une exception IA', function () {
    creerProfilPourMatching();
    $demande = creerDemandePourMatching();
    $donneePersonnelle = 'donneur-prive@example.test';

    Log::shouldReceive('warning')
        ->once()
        ->with('Le classement IA des donneurs a échoué; le classement classique est utilisé.');

    preparerErreurAgentFactice(new AiException($donneePersonnelle));

    $resultat = app(MatchingDonneurService::class)->classerDonneurs($demande);

    expect($resultat['mode'])->toBe('classique')
        ->and($resultat['total'])->toBe(1);
});

test('il classe classiquement par ville puis gouvernorat et gère les informations insuffisantes', function () {
    $donneurMemeVille = creerProfilPourMatching([
        'ville' => 'Tataouine',
        'gouvernorat' => 'Sud',
    ]);
    $donneurMemeGouvernorat = creerProfilPourMatching([
        'ville' => 'Médenine',
        'gouvernorat' => 'Sud',
    ]);
    $donneurVilleDifferente = creerProfilPourMatching([
        'ville' => 'Sfax',
        'gouvernorat' => 'Centre',
    ]);
    $donneurSansVille = creerProfilPourMatching([
        'ville' => '',
        'gouvernorat' => null,
    ]);
    $demande = creerDemandePourMatching(['ville' => 'Tataouine']);
    $demande->setAttribute('gouvernorat', 'Sud');

    preparerErreurAgentFactice(ProviderConnectionException::forProvider('ollama'));

    $resultat = app(MatchingDonneurService::class)->classerDonneurs($demande);

    expect(array_column($resultat['donneurs'], 'score'))->toBe([100, 80, 50, 0])
        ->and(array_column($resultat['donneurs'], 'id'))->toBe([
            (int) $donneurMemeVille->utilisateur_id,
            (int) $donneurMemeGouvernorat->utilisateur_id,
            (int) $donneurVilleDifferente->utilisateur_id,
            (int) $donneurSansVille->utilisateur_id,
        ])
        ->and($resultat['donneurs'][3]['raison'])
        ->toBe('Priorité géographique à confirmer.');
});

test('il ne contacte pas l’agent lorsqu’aucun donneur médicalement compatible existe', function () {
    creerProfilPourMatching(['groupe_sanguin' => 'B']);
    $demande = creerDemandePourMatching(['groupe_sanguin' => 'O']);

    MatchingDonneurAgent::fake()->preventStrayPrompts();

    $resultat = app(MatchingDonneurService::class)->classerDonneurs($demande);

    MatchingDonneurAgent::assertNeverPrompted();

    expect($resultat)->toMatchArray([
        'mode' => 'classique',
        'total' => 0,
        'donneurs' => [],
    ]);
});

/**
 * @param  array<int, array<string, mixed>>  $classement
 */
function preparerClassementAgentFactice(array $classement): void
{
    preparerReponseAgentFactice(['classement' => $classement]);
}

/**
 * @param  array<string, mixed>  $reponse
 */
function preparerReponseAgentFactice(array $reponse): void
{
    MatchingDonneurAgent::fake([$reponse]);
}

function preparerErreurAgentFactice(Throwable $exception): void
{
    MatchingDonneurAgent::fake(function () use ($exception): never {
        throw $exception;
    });
}

/**
 * @param  array<string, mixed>  $attributs
 */
function creerProfilPourMatching(array $attributs = []): ProfilDonneur
{
    return ProfilDonneur::factory()->create(array_replace([
        'groupe_sanguin' => 'A',
        'rhesus' => 'positif',
        'ville' => 'Tataouine',
        'gouvernorat' => 'Tataouine',
        'disponible' => true,
    ], $attributs));
}

/**
 * @param  array<string, mixed>  $attributs
 */
function creerDemandePourMatching(array $attributs = []): DemandeSang
{
    return DemandeSang::factory()->create(array_replace([
        'groupe_sanguin' => 'A',
        'rhesus' => 'positif',
        'ville' => 'Tataouine',
        'niveau_urgence' => 'moyen',
    ], $attributs));
}
