<?php

use App\Services\AI\OllamaService;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

uses(TestCase::class);

beforeEach(function () {
    config()->set('ollama.enabled', true);
    config()->set('ollama.base_url', 'http://localhost:11434');
    config()->set('ollama.model', 'qwen3:4b');
    config()->set('ollama.timeout', 120);
    config()->set('ollama.connect_timeout', 10);

    Http::preventStrayRequests();
});

test('le modèle configuré est disponible', function () {
    Http::fake([
        'http://localhost:11434/api/tags' => Http::response([
            'models' => [
                ['name' => 'qwen3:4b'],
            ],
        ]),
    ]);

    expect(app(OllamaService::class)->estDisponible())->toBeTrue();
});

test('un modèle absent est considéré indisponible', function () {
    Http::fake([
        'http://localhost:11434/api/tags' => Http::response([
            'models' => [
                ['name' => 'autre-modele:latest'],
            ],
        ]),
    ]);

    expect(app(OllamaService::class)->estDisponible())->toBeFalse();
});

test('une erreur HTTP rend Ollama indisponible', function () {
    Http::fake([
        'http://localhost:11434/api/tags' => Http::response([], 503),
    ]);

    expect(app(OllamaService::class)->estDisponible())->toBeFalse();
});

test('une erreur de connexion rend Ollama indisponible', function () {
    Http::fake([
        'http://localhost:11434/api/tags' => Http::failedConnection(),
    ]);

    expect(app(OllamaService::class)->estDisponible())->toBeFalse();
});

test('la génération retourne uniquement la réponse finale sans le champ thinking', function () {
    Http::fake([
        'http://localhost:11434/api/chat' => Http::response([
            'message' => [
                'role' => 'assistant',
                'content' => 'Bonjour depuis Ollama.',
                'thinking' => 'Ce raisonnement interne ne doit pas être affiché.',
            ],
            'done' => true,
        ]),
    ]);

    $service = app(OllamaService::class);

    expect($service->genererReponse([
        ['role' => 'user', 'content' => 'Dis bonjour'],
    ]))->toBe('Bonjour depuis Ollama.');

    Http::assertSent(function (Request $request): bool {
        return $request->url() === 'http://localhost:11434/api/chat'
            && $request->method() === 'POST'
            && $request['model'] === 'qwen3:4b'
            && $request['stream'] === false;
    });
});

test('une réponse JSON dans un bloc de code est décodée', function () {
    Http::fake([
        'http://localhost:11434/api/chat' => Http::response([
            'message' => [
                'role' => 'assistant',
                'content' => "```json\n{\"classement\":[{\"id\":12,\"score\":95}]}\n```",
                'thinking' => 'raisonnement interne',
            ],
            'done' => true,
        ]),
    ]);

    expect(app(OllamaService::class)->genererReponseStructuree([
        ['role' => 'user', 'content' => 'Classe les donneurs'],
    ]))->toBe([
        'classement' => [
            ['id' => 12, 'score' => 95],
        ],
    ]);

    Http::assertSent(function (Request $request): bool {
        return $request->url() === 'http://localhost:11434/api/chat'
            && $request['format'] === 'json';
    });
});

test('une réponse JSON invalide retourne null', function () {
    Http::fake([
        'http://localhost:11434/api/chat' => Http::response([
            'message' => [
                'role' => 'assistant',
                'content' => 'réponse non structurée',
                'thinking' => 'raisonnement interne',
            ],
            'done' => true,
        ]),
    ]);

    expect(app(OllamaService::class)->genererReponseStructuree([
        ['role' => 'user', 'content' => 'Classe les donneurs'],
    ]))->toBeNull();
});

test('une réponse vide retourne null', function () {
    Http::fake([
        'http://localhost:11434/api/chat' => Http::response([
            'message' => [
                'role' => 'assistant',
                'content' => '',
            ],
            'done' => true,
        ]),
    ]);

    expect(app(OllamaService::class)->genererReponse([
        ['role' => 'user', 'content' => 'Bonjour'],
    ]))->toBeNull();
});

test('une erreur HTTP de génération retourne null', function () {
    Http::fake([
        'http://localhost:11434/api/chat' => Http::response([], 500),
    ]);

    expect(app(OllamaService::class)->genererReponse([
        ['role' => 'user', 'content' => 'Bonjour'],
    ]))->toBeNull();
});

test('une erreur de connexion de génération retourne null', function () {
    Http::fake([
        'http://localhost:11434/api/chat' => Http::failedConnection(),
    ]);

    expect(app(OllamaService::class)->genererReponse([
        ['role' => 'user', 'content' => 'Bonjour'],
    ]))->toBeNull();
});

test('Ollama désactivé ne fait aucune requête', function () {
    config()->set('ollama.enabled', false);

    expect(app(OllamaService::class)->estDisponible())->toBeFalse()
        ->and(app(OllamaService::class)->genererReponse([
            ['role' => 'user', 'content' => 'Bonjour'],
        ]))->toBeNull();
});
