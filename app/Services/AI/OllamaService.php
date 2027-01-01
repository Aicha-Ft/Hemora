<?php

namespace App\Services\AI;

use Illuminate\Http\Client\ConnectionException;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class OllamaService
{
    public function estDisponible(): bool
    {
        if (! $this->estActive()) {
            return false;
        }

        return $this->modeleExiste();
    }

    public function modeleExiste(): bool
    {
        if (! $this->estActive()) {
            return false;
        }

        try {
            $reponse = Http::acceptJson()
                ->connectTimeout($this->timeoutConnexion())
                ->timeout($this->timeout())
                ->get($this->url('/api/tags'));

            if (! $reponse->successful()) {
                Log::warning('Ollama a retourné une erreur lors de la vérification des modèles.', [
                    'statut' => $reponse->status(),
                ]);

                return false;
            }

            $modeleConfigure = mb_strtolower($this->modele());
            $modeles = $reponse->json('models', []);

            foreach ($modeles as $modele) {
                $nom = mb_strtolower((string) ($modele['name'] ?? $modele['model'] ?? ''));

                if ($nom === $modeleConfigure) {
                    return true;
                }
            }

            return false;
        } catch (ConnectionException $exception) {
            Log::warning('Connexion à Ollama impossible.', [
                'message' => $exception->getMessage(),
            ]);

            return false;
        }
    }

    /**
     * @param  array<int, array{role: string, content: string}>  $messages
     * @param  array<string, mixed>  $options
     * @return array{reponse: string, done: bool}|null
     */
    public function chat(array $messages, array $options = [], ?string $format = null): ?array
    {
        if (! $this->estActive()) {
            return null;
        }

        $corps = [
            'model' => $this->modele(),
            'messages' => $messages,
            'stream' => false,
        ];

        if ($options !== []) {
            $corps['options'] = $options;
        }

        if ($format !== null) {
            $corps['format'] = $format;
        }

        try {
            $reponse = Http::acceptJson()
                ->connectTimeout($this->timeoutConnexion())
                ->timeout($this->timeout())
                ->post($this->url('/api/chat'), $corps);

            if (! $reponse->successful()) {
                Log::warning('Ollama a retourné une erreur pendant la génération.', [
                    'statut' => $reponse->status(),
                ]);

                return null;
            }

            $contenu = $reponse->json('message.content');

            if (! is_string($contenu) || trim($contenu) === '') {
                Log::warning('Ollama a retourné une réponse vide ou invalide.');

                return null;
            }

            return [
                'reponse' => trim($contenu),
                'done' => (bool) $reponse->json('done', false),
            ];
        } catch (ConnectionException $exception) {
            Log::warning('Génération Ollama interrompue par une erreur de connexion.', [
                'message' => $exception->getMessage(),
            ]);

            return null;
        }
    }

    /**
     * @param  array<int, array{role: string, content: string}>  $messages
     */
    public function genererReponse(array $messages): ?string
    {
        $resultat = $this->chat($messages);

        return $resultat['reponse'] ?? null;
    }

    /**
     * @param  array<int, array{role: string, content: string}>  $messages
     * @return array<string, mixed>|null
     */
    public function genererReponseStructuree(array $messages): ?array
    {
        $resultat = $this->chat($messages, [], 'json');

        if ($resultat === null) {
            return null;
        }

        $contenu = $this->extraireJson($resultat['reponse']);
        $decodage = json_decode($contenu, true);

        if (! is_array($decodage)) {
            return null;
        }

        return $decodage;
    }

    private function estActive(): bool
    {
        return (bool) config('ollama.enabled', true);
    }

    private function baseUrl(): string
    {
        return rtrim((string) config('ollama.base_url', 'http://localhost:11434'), '/');
    }

    private function modele(): string
    {
        return (string) config('ollama.model', 'qwen3:4b');
    }

    private function timeout(): int
    {
        return max(1, (int) config('ollama.timeout', 120));
    }

    private function timeoutConnexion(): int
    {
        return max(1, (int) config('ollama.connect_timeout', 10));
    }

    private function url(string $chemin): string
    {
        return $this->baseUrl().'/'.ltrim($chemin, '/');
    }

    private function extraireJson(string $contenu): string
    {
        $contenu = trim($contenu);
        $contenu = preg_replace('/^```(?:json)?\s*/iu', '', $contenu) ?? $contenu;
        $contenu = preg_replace('/\s*```$/u', '', $contenu) ?? $contenu;

        return trim($contenu);
    }
}
