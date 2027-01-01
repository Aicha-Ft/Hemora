<?php

namespace App\Ai\Agents;

use Illuminate\Contracts\JsonSchema\JsonSchema;
use Illuminate\JsonSchema\Types\Type;
use Laravel\Ai\Contracts\Agent;
use Laravel\Ai\Contracts\HasStructuredOutput;
use Laravel\Ai\Promptable;

class MatchingDonneurAgent implements Agent, HasStructuredOutput
{
    use Promptable;

    public function instructions(): string
    {
        return 'Tu aides Hemora à classer des donneurs déjà filtrés et déclarés compatibles par Laravel. '
            .'Classe-les uniquement selon la catégorie géographique fournie : ville_identique, '
            .'gouvernorat_identique, ville_differente ou indetermine. Ne prends aucune décision médicale '
            .'et n’invente jamais de distance. Le score est une pertinence informatique, jamais une probabilité '
            .'de réussite médicale. N’utilise et ne demande aucune donnée personnelle. Réponds uniquement avec '
            .'les identifiants temporaires fournis, sous la forme JSON '
            .'{"classement":[{"identifiant":"donneur_1","score":100}]} sans texte supplémentaire.';
    }

    /**
     * @return array<string, Type>
     */
    public function schema(JsonSchema $schema): array
    {
        return [
            'classement' => $schema->array()->items(
                $schema->object([
                    'identifiant' => $schema->string()->min(1)->required(),
                    'score' => $schema->integer()->min(0)->max(100)->required(),
                ])->withoutAdditionalProperties()->required()
            )->required(),
        ];
    }

    public function provider(): string
    {
        return 'ollama';
    }

    public function model(): string
    {
        return (string) config('ollama.model', 'qwen3:4b');
    }

    public function timeout(): int
    {
        return max(1, (int) config('ollama.timeout', 120));
    }
}
