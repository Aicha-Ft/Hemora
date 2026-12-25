import { Head } from '@inertiajs/react';
import {
    Users,
    UserRound,
    HeartPulse,
    ClipboardList,
    Clock,
    CheckCircle2,
    XCircle,
    Activity,
    Droplet,
    ArrowUpRight,
    CalendarDays,
} from 'lucide-react';

import AdministrateurLayout from '@/layouts/administrateur/layout';

type Statistiques = {
    totalDonneurs: number;
    totalDemandeurs: number;
    totalUtilisateurs: number;
    totalDemandes: number;
    demandesEnAttente: number;
    demandesEnCours: number;
    demandesSatisfaites: number;
    demandesAnnulees: number;
    donsRealises: number;
};

type Demande = {
    id: number;
    nom_beneficiaire: string;
    groupe_sanguin: string;
    rhesus: string;
    quantite_poches: number;
    ville: string;
    niveau_urgence: string;
    statut: string;
    created_at: string;
    demandeur?: {
        nom: string;
        prenom: string;
        email: string;
    };
};

type Utilisateur = {
    id: number;
    nom: string;
    prenom: string;
    email: string;
    role: string;
    actif: boolean;
    created_at: string;
};

type Props = {
    statistiques: Statistiques;
    dernieresDemandes: Demande[];
    derniersUtilisateurs: Utilisateur[];
};

const cartesStatistiques = [
    {
        key: 'totalDonneurs',
        label: 'Donneurs',
        icon: HeartPulse,
        accent: 'from-emerald-500 to-emerald-400',
        iconBg: 'bg-emerald-50 text-emerald-600',
    },
    {
        key: 'totalDemandeurs',
        label: 'Demandeurs',
        icon: UserRound,
        accent: 'from-blue-500 to-blue-400',
        iconBg: 'bg-blue-50 text-blue-600',
    },
    {
        key: 'totalUtilisateurs',
        label: 'Utilisateurs',
        icon: Users,
        accent: 'from-violet-500 to-violet-400',
        iconBg: 'bg-violet-50 text-violet-600',
    },
    {
        key: 'totalDemandes',
        label: 'Demandes de sang',
        icon: ClipboardList,
        accent: 'from-red-500 to-red-400',
        iconBg: 'bg-red-50 text-red-600',
    },
    {
        key: 'demandesEnAttente',
        label: 'En attente',
        icon: Clock,
        accent: 'from-amber-500 to-amber-400',
        iconBg: 'bg-amber-50 text-amber-600',
    },
    {
        key: 'demandesEnCours',
        label: 'En cours',
        icon: Activity,
        accent: 'from-orange-500 to-orange-400',
        iconBg: 'bg-orange-50 text-orange-600',
    },
    {
        key: 'demandesSatisfaites',
        label: 'Demandes satisfaites',
        icon: CheckCircle2,
        accent: 'from-green-500 to-green-400',
        iconBg: 'bg-green-50 text-green-600',
    },
    {
        key: 'demandesAnnulees',
        label: 'Demandes annulées',
        icon: XCircle,
        accent: 'from-gray-400 to-gray-300',
        iconBg: 'bg-gray-100 text-gray-600',
    },
] as const;

function formatDate(date: string) {
    if (!date) return 'Date inconnue';

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
        return 'Date inconnue';
    }

    return parsedDate.toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    });
}

function badgeStatut(statut: string) {
    const styles: Record<string, string> = {
        en_attente: 'bg-amber-50 text-amber-700 ring-amber-200',
        en_cours: 'bg-blue-50 text-blue-700 ring-blue-200',
        satisfaite: 'bg-green-50 text-green-700 ring-green-200',
        annulee: 'bg-gray-100 text-gray-600 ring-gray-200',
        expiree: 'bg-red-50 text-red-700 ring-red-200',
    };

    const labels: Record<string, string> = {
        en_attente: 'En attente',
        en_cours: 'En cours',
        satisfaite: 'Satisfaite',
        annulee: 'Annulée',
        expiree: 'Expirée',
    };

    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${
                styles[statut] ?? 'bg-gray-100 text-gray-600 ring-gray-200'
            }`}
        >
            <span
                className={`h-1.5 w-1.5 rounded-full ${
                    statut === 'en_attente'
                        ? 'bg-amber-500'
                        : statut === 'en_cours'
                          ? 'bg-blue-500'
                          : statut === 'satisfaite'
                            ? 'bg-green-500'
                            : statut === 'expiree'
                              ? 'bg-red-500'
                              : 'bg-gray-400'
                }`}
            />
            {labels[statut] ?? statut}
        </span>
    );
}

export default function DashboardAdmin({
    statistiques,
    dernieresDemandes,
    derniersUtilisateurs,
}: Props) {
    return (
        <AdministrateurLayout>
            <Head title="Tableau de bord administrateur" />

            <div className="min-h-screen bg-gray-50/60">
                {/* Header */}
                <header className="sticky top-0 z-10 border-b border-gray-200/70 bg-white/80 px-6 py-5 backdrop-blur-md sm:flex-row sm:items-center lg:px-10">
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                            <p className="flex items-center gap-2 text-xs font-bold tracking-widest text-red-600">
                                <Droplet size={14} />
                                HEMORA / ADMINISTRATION
                            </p>
                            <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
                                Tableau de bord
                            </h1>
                            <p className="mt-1 text-sm text-gray-500">
                                Vue globale de l'activité de la plateforme.
                            </p>
                        </div>

                        <div className="flex items-center gap-2 self-start rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-600 shadow-sm sm:self-auto">
                            <CalendarDays size={16} className="text-red-500" />
                            {new Date().toLocaleDateString('fr-FR', {
                                day: 'numeric',
                                month: 'long',
                                year: 'numeric',
                            })}
                        </div>
                    </div>
                </header>

                <div className="mx-auto max-w-7xl space-y-8 px-6 py-8 lg:px-10">
                    {/* Vue d'ensemble */}
                    <section>
                        <div className="mb-5 flex items-end justify-between">
                            <div>
                                <h2 className="text-lg font-bold tracking-tight text-gray-900">
                                    Vue d'ensemble
                                </h2>
                                <p className="mt-1 text-sm text-gray-500">
                                    Statistiques globales de Hemora
                                </p>
                            </div>
                            <span className="hidden rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-500 sm:inline-flex">
                                8 indicateurs
                            </span>
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                            {cartesStatistiques.map((carte) => {
                                const Icon = carte.icon;

                                return (
                                    <div
                                        key={carte.key}
                                        className="group relative overflow-hidden rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-gray-200 hover:shadow-lg"
                                    >
                                        {/* Accent latéral */}
                                        <span
                                            className={`absolute inset-y-0 left-0 w-1 bg-gradient-to-b ${carte.accent} opacity-80`}
                                        />

                                        <div className="flex items-start justify-between">
                                            <div
                                                className={`flex h-11 w-11 items-center justify-center rounded-xl ${carte.iconBg} transition-transform duration-200 group-hover:scale-110`}
                                            >
                                                <Icon size={20} />
                                            </div>

                                            <ArrowUpRight
                                                size={16}
                                                className="text-gray-300 transition-colors group-hover:text-gray-500"
                                            />
                                        </div>

                                        <p className="mt-5 text-3xl font-bold tabular-nums tracking-tight text-gray-900">
                                            {statistiques[carte.key]}
                                        </p>

                                        <p className="mt-1 text-sm font-medium text-gray-500">
                                            {carte.label}
                                        </p>
                                    </div>
                                );
                            })}
                        </div>
                    </section>

{/* Bannière impact — indicateur 3D interactif */}
<section className="group relative flex flex-col gap-4 overflow-hidden rounded-2xl border border-gray-100 bg-white px-5 py-4 shadow-sm transition-shadow duration-300 hover:shadow-lg sm:flex-row sm:items-center sm:justify-between">
    {/* Reflet lumineux au survol */}
    <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-red-50/0 to-red-50/60 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

    <div className="relative flex items-center gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-600">
            <Droplet size={16} />
        </div>

        <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                Impact de Hemora
            </p>
            <p className="text-sm text-gray-500">
                Dons confirmés par les donneurs et les demandeurs.
            </p>
        </div>
    </div>

    <div className="relative flex items-center gap-4 sm:pl-6">
        {/* Chiffre */}
        <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold tabular-nums tracking-tight text-gray-900">
                {statistiques.donsRealises}
            </span>
            <span className="text-xs font-medium text-gray-400">
                dons confirmés
            </span>
        </div>

        {/* Indicateur 3D interactif */}
        <div className="relative h-16 w-16 shrink-0 [perspective:600px]">
            <div className="relative h-full w-full transition-transform duration-500 ease-out [transform-style:preserve-3d] group-hover:[transform:rotateX(-18deg)_rotateY(28deg)_translateZ(12px)]">
                {/* Face avant */}
                <div className="absolute inset-0 flex items-center justify-center rounded-xl bg-gradient-to-br from-red-500 to-red-600 text-white shadow-[0_8px_16px_-6px_rgba(220,38,38,0.6)] [transform:translateZ(16px)]">
                    <HeartPulse size={22} />
                </div>

                {/* Face supérieure */}
                <div className="absolute inset-0 rounded-xl bg-red-400/90 [transform:rotateX(90deg)_translateZ(16px)]" />

                {/* Face latérale */}
                <div className="absolute inset-0 rounded-xl bg-red-700/90 [transform:rotateY(90deg)_translateZ(16px)]" />

                {/* Reflet */}
                <div className="absolute inset-0 rounded-xl bg-gradient-to-tr from-white/0 via-white/30 to-white/0 opacity-0 transition-opacity duration-500 group-hover:opacity-100 [transform:translateZ(17px)]" />
            </div>

            {/* Ombre portée */}
            <div className="absolute -bottom-2 left-1/2 h-2 w-10 -translate-x-1/2 rounded-full bg-red-900/20 blur-sm transition-all duration-500 group-hover:w-8 group-hover:opacity-60" />
        </div>
    </div>
</section>

                    {/* Dernières demandes */}
                    <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
                        <div className="flex items-center justify-between border-b border-gray-100 px-6 py-5">
                            <div>
                                <h2 className="font-bold tracking-tight text-gray-900">
                                    Dernières demandes de sang
                                </h2>
                                <p className="mt-1 text-sm text-gray-500">
                                    Les cinq demandes les plus récentes.
                                </p>
                            </div>
                            <span className="hidden rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-600 sm:inline-flex">
                                {dernieresDemandes.length} récente
                                {dernieresDemandes.length > 1 ? 's' : ''}
                            </span>
                        </div>

                        {dernieresDemandes.length > 0 ? (
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[750px] text-left text-sm">
                                    <thead>
                                        <tr className="border-b border-gray-100 bg-gray-50/60 text-xs uppercase tracking-wider text-gray-400">
                                            <th className="px-6 py-3.5 font-semibold">
                                                Bénéficiaire
                                            </th>
                                            <th className="px-6 py-3.5 font-semibold">
                                                Groupe
                                            </th>
                                            <th className="px-6 py-3.5 font-semibold">
                                                Ville
                                            </th>
                                            <th className="px-6 py-3.5 font-semibold">
                                                Poches
                                            </th>
                                            <th className="px-6 py-3.5 font-semibold">
                                                Statut
                                            </th>
                                            <th className="px-6 py-3.5 font-semibold">
                                                Date
                                            </th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-gray-100">
                                        {dernieresDemandes.map((demande) => (
                                            <tr
                                                key={demande.id}
                                                className="transition-colors hover:bg-gray-50/80"
                                            >
                                                <td className="px-6 py-4">
                                                    <p className="font-semibold text-gray-900">
                                                        {demande.nom_beneficiaire}
                                                    </p>
                                                    <p className="mt-0.5 text-xs text-gray-400">
                                                        {demande.demandeur
                                                            ? `${demande.demandeur.prenom} ${demande.demandeur.nom}`
                                                            : 'Demandeur inconnu'}
                                                    </p>
                                                </td>

                                                <td className="px-6 py-4">
                                                    <span className="inline-flex items-center gap-1 rounded-lg bg-red-50 px-2.5 py-1 font-bold text-red-600 ring-1 ring-inset ring-red-100">
                                                        <Droplet size={12} />
                                                        {demande.groupe_sanguin}{' '}
                                                        {demande.rhesus}
                                                    </span>
                                                </td>

                                                <td className="px-6 py-4 text-gray-600">
                                                    {demande.ville}
                                                </td>

                                                <td className="px-6 py-4">
                                                    <span className="font-semibold tabular-nums text-gray-700">
                                                        {demande.quantite_poches}
                                                    </span>
                                                </td>

                                                <td className="px-6 py-4">
                                                    {badgeStatut(demande.statut)}
                                                </td>

                                                <td className="px-6 py-4 text-xs font-medium text-gray-500">
                                                    {formatDate(demande.created_at)}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
                                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gray-100 text-gray-400">
                                    <ClipboardList size={22} />
                                </div>
                                <p className="mt-3 text-sm font-medium text-gray-600">
                                    Aucune demande enregistrée
                                </p>
                                <p className="mt-1 text-xs text-gray-400">
                                    Les nouvelles demandes apparaîtront ici.
                                </p>
                            </div>
                        )}
                    </section>

                    {/* Derniers utilisateurs */}
                    <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
                        <div className="flex items-center justify-between border-b border-gray-100 px-6 py-5">
                            <div>
                                <h2 className="font-bold tracking-tight text-gray-900">
                                    Derniers utilisateurs inscrits
                                </h2>
                                <p className="mt-1 text-sm text-gray-500">
                                    Les cinq inscriptions les plus récentes.
                                </p>
                            </div>
                            <span className="hidden rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-600 sm:inline-flex">
                                {derniersUtilisateurs.length} inscription
                                {derniersUtilisateurs.length > 1 ? 's' : ''}
                            </span>
                        </div>

                        {derniersUtilisateurs.length > 0 ? (
                            <div className="divide-y divide-gray-100">
                                {derniersUtilisateurs.map((utilisateur) => (
                                    <div
                                        key={utilisateur.id}
                                        className="flex flex-col gap-3 px-6 py-4 transition-colors hover:bg-gray-50/80 sm:flex-row sm:items-center sm:justify-between"
                                    >
                                        <div className="flex min-w-0 items-center gap-3.5">
                                            <div
                                                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-bold ring-2 ring-white ${
                                                    utilisateur.role === 'donneur'
                                                        ? 'bg-emerald-100 text-emerald-700'
                                                        : 'bg-blue-100 text-blue-700'
                                                }`}
                                            >
                                                {utilisateur.prenom?.charAt(0)}
                                                {utilisateur.nom?.charAt(0)}
                                            </div>

                                            <div className="min-w-0">
                                                <p className="truncate font-semibold text-gray-900">
                                                    {utilisateur.prenom}{' '}
                                                    {utilisateur.nom}
                                                </p>
                                                <p className="truncate text-xs text-gray-500">
                                                    {utilisateur.email}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                                            <span
                                                className={`rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${
                                                    utilisateur.role === 'donneur'
                                                        ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
                                                        : 'bg-blue-50 text-blue-700 ring-blue-200'
                                                }`}
                                            >
                                                {utilisateur.role === 'donneur'
                                                    ? 'Donneur'
                                                    : 'Demandeur'}
                                            </span>

                                            <span
                                                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${
                                                    utilisateur.actif
                                                        ? 'bg-green-50 text-green-700 ring-green-200'
                                                        : 'bg-red-50 text-red-700 ring-red-200'
                                                }`}
                                            >
                                                <span
                                                    className={`h-1.5 w-1.5 rounded-full ${
                                                        utilisateur.actif
                                                            ? 'bg-green-500'
                                                            : 'bg-red-500'
                                                    }`}
                                                />
                                                {utilisateur.actif
                                                    ? 'Actif'
                                                    : 'Désactivé'}
                                            </span>

                                            <span className="text-xs font-medium text-gray-400">
                                                {formatDate(utilisateur.created_at)}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
                                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gray-100 text-gray-400">
                                    <Users size={22} />
                                </div>
                                <p className="mt-3 text-sm font-medium text-gray-600">
                                    Aucun utilisateur inscrit
                                </p>
                                <p className="mt-1 text-xs text-gray-400">
                                    Les nouvelles inscriptions apparaîtront ici.
                                </p>
                            </div>
                        )}
                    </section>
                </div>
            </div>
        </AdministrateurLayout>
    );
}