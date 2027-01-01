<?php

namespace App\Services\Matching;

use App\Ai\Agents\MatchingDonneurAgent;
use App\Models\DemandeSang;
use App\Models\ProfilDonneur;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Throwable;

class MatchingDonneurService
{
    public function __construct(private MatchingDonneurAgent $matchingDonneurAgent) {}

    /**
     * @return array{
     *     mode: 'ia'|'classique',
     *     total: int,
     *     donneurs: array<int, array{
     *         id: int,
     *         groupe_sanguin: string,
     *         rhesus: string,
     *         ville: string,
     *         gouvernorat: ?string,
     *         score: int,
     *         raison: string
     *     }>
     * }
     */
    public function classerDonneurs(DemandeSang $demande): array
    {
        $profils = $this->rechercherDonneursCompatibles($demande)->get();

        if ($profils->isEmpty()) {
            return [
                'mode' => 'classique',
                'total' => 0,
                'donneurs' => [],
            ];
        }

        if (! (bool) config('ollama.enabled', true)) {
            return $this->classerClassiquement($profils, $demande);
        }

        [$donneesDonneurs, $profilsParIdentifiantTemporaire] = $this->preparerDonneesDonneurs($profils, $demande);

        try {
            $chargeUtile = json_encode([
                'donneurs' => $donneesDonneurs,
            ], JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE);

            $reponseAgent = $this->matchingDonneurAgent->prompt($chargeUtile);
            $reponseIa = $reponseAgent->toArray();
        } catch (Throwable) {
            Log::warning('Le classement IA des donneurs a échoué; le classement classique est utilisé.');

            return $this->classerClassiquement($profils, $demande);
        }

        $classementValide = $this->validerClassementIa($reponseIa, $profilsParIdentifiantTemporaire);

        if ($classementValide === null) {
            Log::warning('Ollama a retourné un classement invalide; le classement classique est utilisé.');

            return $this->classerClassiquement($profils, $demande);
        }

        $donneursClasses = [];
        $identifiantsClasses = [];

        foreach ($classementValide as $elementClassement) {
            $identifiantTemporaire = $elementClassement['identifiant'];
            $profil = $profilsParIdentifiantTemporaire[$identifiantTemporaire];

            $donneursClasses[] = [
                'profil' => $profil,
                'score' => $elementClassement['score'],
                'raison' => $this->evaluerCorrespondanceGeographique($profil, $demande)[1],
            ];
            $identifiantsClasses[] = $identifiantTemporaire;
        }

        $identifiantsProfilsClasses = array_map(
            fn (string $identifiantTemporaire): int => (int) $profilsParIdentifiantTemporaire[$identifiantTemporaire]->getKey(),
            $identifiantsClasses
        );
        $profilsManquants = $profils->reject(
            fn (ProfilDonneur $profil): bool => in_array(
                (int) $profil->getKey(),
                $identifiantsProfilsClasses,
                true
            )
        )->values();

        $donneursManquantsClasses = $this->donneesClassementClassique($profilsManquants, $demande);
        $donneursFinaux = [
            ...array_map(
                fn (array $elementClassement): array => $this->formaterDonneur(
                    $elementClassement['profil'],
                    $elementClassement['score'],
                    $elementClassement['raison']
                ),
                $donneursClasses
            ),
            ...$donneursManquantsClasses,
        ];

        usort($donneursFinaux, fn (array $a, array $b): int => ($b['score'] <=> $a['score'])
            ?: ($a['id'] <=> $b['id']));

        return [
            'mode' => 'ia',
            'total' => $profils->count(),
            'donneurs' => $donneursFinaux,
        ];
    }

    /**
     * @return Builder<ProfilDonneur>
     */
    private function rechercherDonneursCompatibles(DemandeSang $demande): Builder
    {
        $groupesCompatibles = match ($demande->getAttribute('groupe_sanguin')) {
            'O' => ['O'],
            'A' => ['A', 'O'],
            'B' => ['B', 'O'],
            'AB' => ['A', 'B', 'AB', 'O'],
            default => [],
        };
        $rhesusCompatibles = $demande->rhesus === 'positif'
            ? ['positif', 'negatif']
            : ['negatif'];

        return ProfilDonneur::query()
            ->select([
                'id',
                'utilisateur_id',
                'groupe_sanguin',
                'rhesus',
                'ville',
                'gouvernorat',
                'disponible',
            ])
            ->where('disponible', true)
            ->whereIn('groupe_sanguin', $groupesCompatibles)
            ->whereIn('rhesus', $rhesusCompatibles)
            ->whereHas('utilisateur', fn (Builder $requete): Builder => $requete->where('actif', true))
            ->with('utilisateur:id')
            ->orderBy('id');
    }

    /**
     * @param  Collection<int, ProfilDonneur>  $profils
     * @return array{
     *     0: array<int, array{
     *         identifiant: string,
     *         categorie_geographique: string
     *     }>,
     *     1: array<string, ProfilDonneur>
     * }
     */
    private function preparerDonneesDonneurs(Collection $profils, DemandeSang $demande): array
    {
        $donneesDonneurs = [];
        $profilsParIdentifiantTemporaire = [];

        foreach ($profils->values() as $index => $profil) {
            $identifiantTemporaire = 'donneur_'.($index + 1);
            $profilsParIdentifiantTemporaire[$identifiantTemporaire] = $profil;
            [, , $categorieGeographique] = $this->evaluerCorrespondanceGeographique($profil, $demande);
            $donneesDonneurs[] = [
                'identifiant' => $identifiantTemporaire,
                'categorie_geographique' => $categorieGeographique,
            ];
        }

        return [$donneesDonneurs, $profilsParIdentifiantTemporaire];
    }

    /**
     * @param  array<string, mixed>|null  $reponseIa
     * @param  array<string, ProfilDonneur>  $profilsParIdentifiantTemporaire
     * @return array<int, array{identifiant: string, score: int}>|null
     */
    private function validerClassementIa(?array $reponseIa, array $profilsParIdentifiantTemporaire): ?array
    {
        if (
            $reponseIa === null
            || array_keys($reponseIa) !== ['classement']
        ) {
            return null;
        }

        $classement = $reponseIa['classement'];

        if (! is_array($classement) || ! array_is_list($classement) || $classement === []) {
            return null;
        }

        $identifiantsVus = [];
        $classementValide = [];

        foreach ($classement as $element) {
            if (
                ! is_array($element)
                || array_is_list($element)
                || ! $this->aLesClesClassementAttendues($element)
                || ! is_string($element['identifiant'] ?? null)
                || ! array_key_exists($element['identifiant'], $profilsParIdentifiantTemporaire)
                || isset($identifiantsVus[$element['identifiant']])
                || ! is_int($element['score'] ?? null)
                || $element['score'] < 0
                || $element['score'] > 100
            ) {
                return null;
            }

            $identifiantsVus[$element['identifiant']] = true;
            $classementValide[] = [
                'identifiant' => $element['identifiant'],
                'score' => $element['score'],
            ];
        }

        return $classementValide;
    }

    /**
     * @param  array<string, mixed>  $element
     */
    private function aLesClesClassementAttendues(array $element): bool
    {
        $cles = array_keys($element);
        sort($cles);

        return $cles === ['identifiant', 'score'];
    }

    /**
     * @param  Collection<int, ProfilDonneur>  $profils
     * @return array{mode: 'classique', total: int, donneurs: array<int, array{
     *     id: int,
     *     groupe_sanguin: string,
     *     rhesus: string,
     *     ville: string,
     *     gouvernorat: ?string,
     *     score: int,
     *     raison: string
     * }>}
     */
    private function classerClassiquement(Collection $profils, DemandeSang $demande): array
    {
        $donneurs = $this->donneesClassementClassique($profils, $demande);

        return [
            'mode' => 'classique',
            'total' => count($donneurs),
            'donneurs' => $donneurs,
        ];
    }

    /**
     * @param  Collection<int, ProfilDonneur>  $profils
     * @return array<int, array{
     *     id: int,
     *     groupe_sanguin: string,
     *     rhesus: string,
     *     ville: string,
     *     gouvernorat: ?string,
     *     score: int,
     *     raison: string
     * }>
     */
    private function donneesClassementClassique(Collection $profils, DemandeSang $demande): array
    {
        $donneurs = $profils->map(function (ProfilDonneur $profil) use ($demande): array {
            [$score, $raison] = $this->evaluerCorrespondanceGeographique($profil, $demande);

            return [
                'profil' => $profil,
                'score' => $score,
                'raison' => $raison,
            ];
        })->all();

        usort($donneurs, fn (array $a, array $b): int => ($b['score'] <=> $a['score'])
            ?: ($a['profil']->utilisateur_id <=> $b['profil']->utilisateur_id));

        return array_map(
            fn (array $elementClassement): array => $this->formaterDonneur(
                $elementClassement['profil'],
                $elementClassement['score'],
                $elementClassement['raison']
            ),
            $donneurs
        );
    }

    /**
     * @return array{0: int, 1: string, 2: string}
     */
    private function evaluerCorrespondanceGeographique(ProfilDonneur $profil, DemandeSang $demande): array
    {
        $villeDonneur = $this->normaliserLocalisation($profil->ville);
        $villeDemande = $this->normaliserLocalisation($demande->ville);
        $gouvernoratDonneur = $this->normaliserLocalisation($profil->gouvernorat);
        $gouvernoratDemande = $this->normaliserLocalisation($demande->getAttribute('gouvernorat'));

        if ($villeDonneur !== null && $villeDonneur === $villeDemande) {
            return [100, 'Priorité géographique élevée.', 'ville_identique'];
        }

        if ($gouvernoratDonneur !== null && $gouvernoratDonneur === $gouvernoratDemande) {
            return [80, 'Priorité géographique intermédiaire.', 'gouvernorat_identique'];
        }

        if ($villeDonneur !== null && $villeDemande !== null) {
            return [50, 'Priorité géographique standard.', 'ville_differente'];
        }

        return [0, 'Priorité géographique à confirmer.', 'indetermine'];
    }

    private function normaliserLocalisation(?string $localisation): ?string
    {
        $localisation = Str::lower(trim((string) $localisation));

        return $localisation === '' ? null : $localisation;
    }

    /**
     * @return array{
     *     id: int,
     *     groupe_sanguin: string,
     *     rhesus: string,
     *     ville: string,
     *     gouvernorat: ?string,
     *     score: int,
     *     raison: string
     * }
     */
    private function formaterDonneur(ProfilDonneur $profil, int $score, string $raison): array
    {
        return [
            'id' => (int) $profil->utilisateur->getKey(),
            'groupe_sanguin' => (string) $profil->groupe_sanguin,
            'rhesus' => (string) $profil->rhesus,
            'ville' => (string) $profil->ville,
            'gouvernorat' => $profil->gouvernorat,
            'score' => $score,
            'raison' => $raison,
        ];
    }
}
