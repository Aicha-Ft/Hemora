<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class VerifierRole
{
    /**
     * Vérifier si l'utilisateur possède le rôle autorisé.
     */
    public function handle(
        Request $request,
        Closure $next,
        string ...$roles
    ): Response {
        $utilisateur = $request->user();

       abort_unless(
    $utilisateur
        && $utilisateur->actif
        && in_array($utilisateur->role, $roles, true),
    403,
    'Vous n\'êtes pas autorisé à accéder à cette page.'
);
        return $next($request);
    }
}