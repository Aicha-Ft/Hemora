
import { Head, Link, usePage } from '@inertiajs/react';
import { useState } from 'react';
import type { LucideIcon } from 'lucide-react';

import {
    Activity,
    ArrowRight,
    Bell,
    CalendarDays,
    CheckCircle2,
    Clock3,
    Droplet,
    Heart,
    MapPin,
    Plus,
    ShieldCheck,
    TrendingUp,
} from 'lucide-react';

import DonneurLayout from '@/layouts/donneur/layout';

interface Utilisateur {
    id: number;
    nom: string;
    prenom: string;
    email: string;
}

interface Profil {
    groupe_sanguin: string;
    rhesus: string;
    ville: string;
    disponible: boolean;
    derniere_date_don: string | null;
}

interface Statistiques {
    dons_realises: number;
    vies_potentiellement_aidees: number;
    demandes_disponibles: number;
    disponibilite: boolean;
}

interface Demande {
    id: number;
    nom_beneficiaire: string;
    groupe_sanguin: string;
    rhesus: string;
    quantite_poches: number;
    date_besoin: string;
    niveau_urgence: string;
    ville: string;
    nom_etablissement: string | null;
    statut: string;
}

interface DashboardProps {
    utilisateur: Utilisateur;
    profil: Profil;
    statistiques: Statistiques;
    demandesRecentes: Demande[];
    villesDisponibles: string[];
}

interface StatistiqueCard {
    titre: string;
    valeur: string | number;
    description: string;
    icone: LucideIcon;
    couleur: string;
}

const formaterDate = (date: string): string => {
    if (!date) return 'Date non renseignée';

    const dateLocale = new Date(`${date.substring(0, 10)}T00:00:00`);

    if (Number.isNaN(dateLocale.getTime())) {
        return 'Date non renseignée';
    }

    return dateLocale.toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
    });
};

const formaterGroupeSanguin = (groupe: string, rhesus: string) => {
    return `${groupe}${rhesus === 'positif' ? '+' : '-'}`;
};

const formaterUrgence = (urgence: string) => {
    const urgences: Record<string, { label: string; couleur: string }> = {
        faible: {
            label: 'Faible',
            couleur: 'bg-green-100 text-green-700',
        },
        moyen: {
            label: 'Moyenne',
            couleur: 'bg-blue-100 text-blue-700',
        },
        eleve: {
            label: 'Élevée',
            couleur: 'bg-orange-100 text-orange-700',
        },
        critique: {
            label: 'Critique',
            couleur: 'bg-red-100 text-red-700',
        },
    };

    return (
        urgences[urgence] ?? {
            label: urgence,
            couleur: 'bg-gray-100 text-gray-700',
        }
    );
};

export default function DonneurDashboard() {
    const { utilisateur, statistiques, demandesRecentes, villesDisponibles } =
        usePage<DashboardProps>().props;

    const [villeSelectionnee, setVilleSelectionnee] = useState('toutes');

    // Filtrage des demandes selon la ville sélectionnée.
    const demandesFiltrees = demandesRecentes.filter((demande) => {
        return (
            villeSelectionnee === 'toutes' ||
            demande.ville === villeSelectionnee
        );
    });

    // Statistiques dynamiques reçues depuis Laravel.
    const statistiquesCards: StatistiqueCard[] = [
        {
            titre: 'Dons réalisés',
            valeur: statistiques.dons_realises,
            description: 'Depuis votre inscription',
            icone: Droplet,
            couleur: 'bg-red-50 text-red-600',
        },
        {
            titre: 'Vies potentiellement aidées',
            valeur: statistiques.vies_potentiellement_aidees,
            description: 'Estimation indicative',
            icone: Heart,
            couleur: 'bg-pink-50 text-pink-600',
        },
        {
            titre: 'Demandes disponibles',
            valeur: statistiques.demandes_disponibles,
            description: 'Toutes les villes',
            icone: Activity,
            couleur: 'bg-blue-50 text-blue-600',
        },
        {
            titre: 'Disponibilité',
            valeur: statistiques.disponibilite ? 'Actif' : 'Inactif',
            description: statistiques.disponibilite
                ? 'Vous pouvez être contacté'
                : 'Vous êtes actuellement indisponible',
            icone: CheckCircle2,
            couleur: statistiques.disponibilite
                ? 'bg-green-50 text-green-600'
                : 'bg-gray-100 text-gray-500',
        },
    ];

    return (
        <DonneurLayout>
            <Head title="Tableau de bord - Espace donneur" />

            <div className="min-h-screen">
                {/* En-tête */}
                <header className="flex flex-col gap-4 border-b border-gray-100 bg-white px-6 py-6 sm:flex-row sm:items-center sm:justify-between lg:px-10">
                    <div>
                        <p className="text-sm font-medium text-red-600">
                            Espace donneur
                        </p>

                        <h1 className="mt-1 text-2xl font-bold text-gray-900">
                            Tableau de bord
                        </h1>

                        <p className="mt-1 text-sm text-gray-500">
                            Suivez votre activité et découvrez les demandes de
                            sang.
                        </p>
                    </div>

                    <button
                        type="button"
                        aria-label="Notifications"
                        className="relative flex h-11 w-11 items-center justify-center self-start rounded-xl border border-gray-200 text-gray-600 transition hover:bg-gray-50 sm:self-auto"
                    >
                        <Bell size={20} />
                    </button>
                </header>

                <div className="space-y-8 px-6 py-8 lg:px-10">
                    {/* Bienvenue */}
                    <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-red-700 to-red-500 p-7 text-white shadow-sm md:p-9">
                        <div className="relative z-10 max-w-2xl">
                            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 text-xs font-medium">
                                <Heart size={14} />
                                Héros du quotidien
                            </div>

                            <h2 className="text-2xl font-bold md:text-3xl">
                                Bienvenue, {utilisateur.prenom} !
                            </h2>

                            <p className="mt-3 max-w-xl text-sm leading-6 text-red-50 md:text-base">
                                Votre engagement peut faire la différence.
                                Consultez les demandes de sang compatibles dans
                                toutes les villes et restez disponible pour
                                aider ceux qui en ont besoin.
                            </p>

                            <Link
                                href="/donneur/demandes"
                                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-red-700 transition hover:bg-red-50"
                            >
                                Découvrir les demandes
                                <ArrowRight size={17} />
                            </Link>
                        </div>

                        <div className="absolute -right-12 -top-16 hidden h-72 w-72 items-center justify-center rounded-full border-[35px] border-white/10 md:flex">
                            <Droplet size={100} className="text-white/20" />
                        </div>
                    </section>

                    {/* Statistiques */}
                    <section>
                        <div className="mb-5 flex items-center justify-between">
                            <div>
                                <h2 className="text-lg font-bold text-gray-900">
                                    Vue d'ensemble
                                </h2>

                                <p className="mt-1 text-sm text-gray-500">
                                    Résumé de votre activité sur Hemora
                                </p>
                            </div>

                            <TrendingUp
                                className="text-gray-400"
                                size={21}
                            />
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                            {statistiquesCards.map((statistique) => {
                                const Icone = statistique.icone;

                                return (
                                    <div
                                        key={statistique.titre}
                                        className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
                                    >
                                        <div className="flex items-center justify-between">
                                            <div
                                                className={`flex h-11 w-11 items-center justify-center rounded-xl ${statistique.couleur}`}
                                            >
                                                <Icone size={21} />
                                            </div>
                                        </div>

                                        <p className="mt-5 text-sm text-gray-500">
                                            {statistique.titre}
                                        </p>

                                        <p className="mt-1 text-2xl font-bold text-gray-900">
                                            {statistique.valeur}
                                        </p>

                                        <p className="mt-1 text-xs text-gray-400">
                                            {statistique.description}
                                        </p>
                                    </div>
                                );
                            })}
                        </div>
                    </section>

                    {/* Demandes récentes */}
                    <section className="rounded-2xl border border-gray-100 bg-white shadow-sm">
                        <div className="flex flex-col gap-4 border-b border-gray-100 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <h2 className="font-bold text-gray-900">
                                    Demandes de sang récentes
                                </h2>

                                <p className="mt-1 text-sm text-gray-500">
                                    Découvrez les demandes compatibles dans
                                    toutes les villes
                                </p>
                            </div>

                            <Link
                                href="/donneur/demandes"
                                className="inline-flex items-center gap-2 text-sm font-semibold text-red-600 hover:text-red-700"
                            >
                                Voir toutes les demandes
                                <ArrowRight size={16} />
                            </Link>
                        </div>

                        {/* Filtre par ville */}
                        <div className="border-b border-gray-100 px-6 py-4">
                            <label
                                htmlFor="filtre-ville"
                                className="mb-2 block text-sm font-medium text-gray-700"
                            >
                                Filtrer les demandes par ville
                            </label>

                            <select
                                id="filtre-ville"
                                value={villeSelectionnee}
                                onChange={(e) =>
                                    setVilleSelectionnee(e.target.value)
                                }
                                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-red-400 focus:ring-2 focus:ring-red-100 sm:max-w-xs"
                            >
                                <option value="toutes">
                                    Toutes les villes
                                </option>

                                {villesDisponibles.map((ville) => (
                                    <option key={ville} value={ville}>
                                        {ville}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Liste des demandes */}
                        {demandesFiltrees.length > 0 ? (
                            <div className="divide-y divide-gray-100">
                                {demandesFiltrees.map((demande) => {
                                    const urgence = formaterUrgence(
                                        demande.niveau_urgence,
                                    );

                                    return (
                                        <div
                                            key={demande.id}
                                            className="flex flex-col gap-4 px-6 py-5 sm:flex-row sm:items-center sm:justify-between"
                                        >
                                            <div className="flex items-center gap-4">
                                                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
                                                    <Droplet size={23} />
                                                </div>

                                                <div>
                                                    <p className="font-semibold text-gray-900">
                                                        Groupe sanguin{' '}
                                                        {formaterGroupeSanguin(
                                                            demande.groupe_sanguin,
                                                            demande.rhesus,
                                                        )}
                                                    </p>

                                                    <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-gray-500">
                                                        <span className="flex items-center gap-1">
                                                            <MapPin size={13} />
                                                            {demande.ville}
                                                        </span>

                                                        <span className="flex items-center gap-1">
                                                            <Clock3 size={13} />
                                                            Besoin le{' '}
                                                            {formaterDate(
                                                                demande.date_besoin,
                                                            )}
                                                        </span>
                                                    </div>

                                                    <p className="mt-1 text-xs text-gray-400">
                                                        {demande.quantite_poches}{' '}
                                                        poche(s) demandée(s)
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="flex flex-col gap-3 sm:items-end">
                                                <div className="flex flex-wrap items-center gap-3">
                                                    <span
                                                        className={`rounded-full px-3 py-1 text-xs font-semibold ${urgence.couleur}`}
                                                    >
                                                        {urgence.label}
                                                    </span>

                                                    <span className="text-xs text-gray-400">
                                                        DEM-
                                                        {String(
                                                            demande.id,
                                                        ).padStart(6, '0')}
                                                    </span>
                                                </div>

                                                <Link
                                                    href={`/donneur/demandes/${demande.id}`}
                                                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-400 focus:ring-offset-2"
                                                >
                                                    Voir détails
                                                    <ArrowRight size={16} />
                                                </Link>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="px-6 py-12 text-center">
                                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-500">
                                    <Droplet size={26} />
                                </div>

                                <h3 className="mt-4 font-semibold text-gray-900">
                                    {demandesRecentes.length === 0
                                        ? 'Aucune demande disponible'
                                        : 'Aucune demande dans cette ville'}
                                </h3>

                                <p className="mt-2 text-sm text-gray-500">
                                    {demandesRecentes.length === 0
                                        ? 'Il n’y a actuellement aucune demande compatible avec votre groupe sanguin.'
                                        : 'Essayez de sélectionner une autre ville pour consulter les demandes disponibles.'}
                                </p>

                                {villeSelectionnee !== 'toutes' && (
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setVilleSelectionnee('toutes')
                                        }
                                        className="mt-4 text-sm font-semibold text-red-600 hover:text-red-700"
                                    >
                                        Afficher toutes les villes
                                    </button>
                                )}
                            </div>
                        )}
                    </section>

                    {/* Actions et informations */}
                    <section className="grid gap-5 lg:grid-cols-2">
                        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                            <h2 className="font-bold text-gray-900">
                                Accès rapides
                            </h2>

                            <p className="mt-1 text-sm text-gray-500">
                                Gérez facilement votre activité
                            </p>

                            <div className="mt-5 space-y-3">
                                <Link
                                    href="/donneur/disponibilite"
                                    className="flex items-center justify-between rounded-xl border border-gray-100 p-4 transition hover:border-red-200 hover:bg-red-50/50"
                                >
                                    <span className="flex items-center gap-3 text-sm font-medium text-gray-700">
                                        <CalendarDays
                                            className="text-red-600"
                                            size={20}
                                        />
                                        Gérer ma disponibilité
                                    </span>

                                    <ArrowRight
                                        size={17}
                                        className="text-gray-400"
                                    />
                                </Link>

                                <Link
                                    href="/donneur/profil"
                                    className="flex items-center justify-between rounded-xl border border-gray-100 p-4 transition hover:border-red-200 hover:bg-red-50/50"
                                >
                                    <span className="flex items-center gap-3 text-sm font-medium text-gray-700">
                                        <ShieldCheck
                                            className="text-red-600"
                                            size={20}
                                        />
                                        Compléter mon profil
                                    </span>

                                    <ArrowRight
                                        size={17}
                                        className="text-gray-400"
                                    />
                                </Link>

                                <Link
                                    href="/donneur/dons"
                                    className="flex items-center justify-between rounded-xl border border-gray-100 p-4 transition hover:border-red-200 hover:bg-red-50/50"
                                >
                                    <span className="flex items-center gap-3 text-sm font-medium text-gray-700">
                                        <Droplet
                                            className="text-red-600"
                                            size={20}
                                        />
                                        Consulter mon historique de dons
                                    </span>

                                    <ArrowRight
                                        size={17}
                                        className="text-gray-400"
                                    />
                                </Link>
                            </div>
                        </div>

                        <div className="flex flex-col justify-between rounded-2xl border border-red-100 bg-red-50/60 p-6">
                            <div>
                                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-red-600 shadow-sm">
                                    <Heart size={23} />
                                </div>

                                <h2 className="mt-5 text-lg font-bold text-gray-900">
                                    Un geste qui sauve des vies
                                </h2>

                                <p className="mt-2 text-sm leading-6 text-gray-600">
                                    En maintenant votre profil à jour et votre
                                    disponibilité renseignée, vous facilitez la
                                    mise en relation avec les personnes qui ont
                                    besoin de sang.
                                </p>
                            </div>

                            <Link
                                href="/donneur/disponibilite"
                                className="mt-6 inline-flex w-fit items-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700"
                            >
                                <Plus size={17} />
                                Mettre à jour ma disponibilité
                            </Link>
                        </div>
                    </section>
                </div>
            </div>
        </DonneurLayout>
    );
}
