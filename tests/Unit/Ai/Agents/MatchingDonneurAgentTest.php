<?php

use App\Ai\Agents\MatchingDonneurAgent;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use Laravel\Ai\Exceptions\ProviderConnectionException;
use Laravel\Ai\Responses\StructuredAgentResponse;
use Tests\TestCase;

uses(TestCase::class);

beforeEach(function () {
    config()->set('ollama.model', 'qwen3:4b');
    config()->set('ollama.timeout', 120);
    config()->set('ai.providers.ollama.url', 'http://localhost:11434');

    Http::preventStrayRequests();
});

test('il envoie le schéma de classement à Ollama et retourne la réponse structurée', function () {
    $classement = [
        'classement' => [
            [
                'identifiant' => 'donneur_1',
                'score' => 95,
            ],
        ],
    ];

    Http::fake([
        'http://localhost:11434/api/chat' => Http::response([
            'model' => 'qwen3:4b',
            'message' => [
                'role' => 'assistant',
                'content' => json_encode($classement, JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE),
            ],
            'done' => true,
            'done_reason' => 'stop',
        ]),
    ]);

    $agent = MatchingDonneurAgent::make();
    $reponse = $agent->prompt('Classe donneur_1 selon sa ville.');

    expect($agent->provider())->toBe('ollama')
        ->and($agent->model())->toBe('qwen3:4b')
        ->and($agent->timeout())->toBe(120)
        ->and($reponse)->toBeInstanceOf(StructuredAgentResponse::class)
        ->and($reponse->toArray())->toBe($classement);

    Http::assertSent(function (Request $requete): bool {
        $schema = $requete->data()['format'] ?? null;

        return $requete->url() === 'http://localhost:11434/api/chat'
            && $requete['model'] === 'qwen3:4b'
            && $requete['stream'] === false
            && ! array_key_exists('tools', $requete->data())
            && is_array($schema)
            && $schema['type'] === 'object'
            && $schema['required'] === ['classement']
            && $schema['additionalProperties'] === false
            && $schema['properties']['classement']['type'] === 'array'
            && $schema['properties']['classement']['items']['type'] === 'object'
            && $schema['properties']['classement']['items']['required'] === ['identifiant', 'score']
            && $schema['properties']['classement']['items']['properties']['identifiant']['type'] === 'string'
            && $schema['properties']['classement']['items']['properties']['identifiant']['minLength'] === 1
            && $schema['properties']['classement']['items']['properties']['score']['type'] === 'integer'
            && $schema['properties']['classement']['items']['properties']['score']['minimum'] === 0
            && $schema['properties']['classement']['items']['properties']['score']['maximum'] === 100
            && $schema['properties']['classement']['items']['additionalProperties'] === false;
    });
});

test('il retourne un classement vide lorsque la réponse ne contient pas de JSON valide', function () {
    Http::fake([
        'http://localhost:11434/api/chat' => Http::response([
            'model' => 'qwen3:4b',
            'message' => [
                'role' => 'assistant',
                'content' => 'ceci n’est pas du JSON',
            ],
            'done' => true,
            'done_reason' => 'stop',
        ]),
    ]);

    $reponse = MatchingDonneurAgent::make()->prompt('Classe donneur_1 selon sa ville.');

    expect($reponse)->toBeInstanceOf(StructuredAgentResponse::class)
        ->and($reponse->toArray())->toBe([]);
});

test('il signale une indisponibilité de connexion à Ollama', function () {
    Http::fake([
        'http://localhost:11434/api/chat' => Http::failedConnection(),
    ]);

    expect(fn () => MatchingDonneurAgent::make()->prompt('Réponds simplement bonjour.'))
        ->toThrow(ProviderConnectionException::class);
});
