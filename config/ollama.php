<?php

return [
    'enabled' => (bool) env('OLLAMA_ENABLED', true),
    'base_url' => rtrim((string) env('OLLAMA_URL', env('OLLAMA_BASE_URL', 'http://localhost:11434')), '/'),
    'model' => (string) env('OLLAMA_MODEL', 'qwen3:4b'),
    'timeout' => (int) env('OLLAMA_TIMEOUT', 120),
    // Le SDK Laravel AI n’expose pas ce délai pour son transport Ollama.
    'connect_timeout' => (int) env('OLLAMA_CONNECT_TIMEOUT', 10),
];
