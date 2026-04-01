<?php
return [
    'paths' => ['api/*', 'sanctum/csrf-cookie'],   // Les routes où CORS s’applique
    'allowed_methods' => ['*'],                    // Toutes les méthodes HTTP sont autorisées (GET, POST, PUT…)
    'allowed_origins' => [
        'http://localhost:5173',
        'http://localhost:5174',
        'http://localhost:5175',
        'http://127.0.0.1:5173',
        'http://127.0.0.1:5174',
        'http://127.0.0.1:5175',
        env('FRONTEND_URL', 'http://localhost:5173')
    ],
   
    'allowed_origins_patterns' => [],             // Pas de pattern supplémentaire
    'allowed_headers' => ['*'],                    // Tous les headers sont acceptés
    'exposed_headers' => [],                       // Aucun header exposé en plus
    'max_age' => 0,                                // Pas de cache pour les pré-requêtes
    'supports_credentials' => true,                // Autorise l’envoi de cookies/jetons
];
