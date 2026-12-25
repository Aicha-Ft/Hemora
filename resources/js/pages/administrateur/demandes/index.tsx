
import { Head, router } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import {
    Search,
    Filter,
    Eye,
    Droplet,
    Clock,
    CheckCircle2,
    XCircle,
    AlertCircle,
    FileText,
    RefreshCw,
    ChevronLeft,
    ChevronRight,
    MapPin,
    CalendarDays,
    Users,
} from 'lucide-react';

import AdministrateurLayout from '@/layouts/administrateur/layout';

type Demandeur = {
    id: number;
    nom: string;
    prenom: string;
    email: string;
    telephone?: string | null;
};

type Demande = {
    id: number;
    nom_beneficiaire: string;
    groupe_sanguin: string;
    rhesus: string;
    quantite_poches: number;
    date_besoin: string;
    niveau_urgence: string;
    ville: string;
    nom_etablissement?: string | null;
    statut: string;
    created_at: string;
    demandeur: Demandeur;
};

type PaginationLink = {
    url: string | null;
    label: string;
    active: boolean;
};

type Pagination = {
    data: Demande[];
    current_page: number;
    last_page: number;
    total: number;
    links: PaginationLink[];
    from: number | null;
    to: number | null;
};

type Statistiques = {
    total: number;
    enAttente: number;
    enCours: number;
    satisfaites: number;
    annulees: number;
    expirees: number;
};

type Props = {
    demandes: Pagination;
    statistiques: Statistiques;
    filtres: {
        recherche: string;
        statut: string;
    };
};

const statuts: Record<string, { label: string; className: string }> = {
    en_attente: {
        label: 'En attente',
        className: 'bg-amber-50 text-amber-700 border-amber-200',
    },
    en_cours: {
        label: 'En cours',
        className: 'bg-blue-50 text-blue-700 border-blue-200',
    },
    satisfaite: {
        label: 'Satisfaite',
        className: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    },
    annulee: {
        label: 'Annulée',
        className: 'bg-red-50 text-red-700 border-red-200',
    },
    expiree: {
        label: 'Expirée',
        className: 'bg-gray-100 text-gray-600 border-gray-200',
    },
};

function StatutBadge({ statut }: { statut: string }) {
    const configuration = statuts[statut] ?? {
        label: statut,
        className: 'bg-gray-100 text-gray-600 border-gray-200',
    };

    return (
        <span
            className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${configuration.className}`}
        >
            {configuration.label}
        </span>
    );
}

function StatCard({
    title,
    value,
    icon: Icon,
    color,
}: {
    title: string;
    value: number;
    icon: React.ElementType;
    color: string;
}) {
    return (
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-sm font-medium text-gray-500">{title}</p>
                    <p className="mt-2 text-2xl font-bold text-gray-900">{value}</p>
                </div>
                <div className={`rounded-xl p-3 ${color}`}>
                    <Icon size={22} />
                </div>
            </div>
        </div>
    );
}

export default function Index({
    demandes,
    statistiques,
    filtres,
}: Props) {
    const [recherche, setRecherche] = useState(filtres.recherche ?? '');
    const [statut, setStatut] = useState(filtres.statut ?? 'tous');

    useEffect(() => {
        setRecherche(filtres.recherche ?? '');
        setStatut(filtres.statut ?? 'tous');
    }, [filtres.recherche, filtres.statut]);

    const appliquerFiltres = () => {
        router.get(
            '/administrateur/demandes',
            {
                recherche,
                statut,
            },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    };

    const reinitialiserFiltres = () => {
        setRecherche('');
        setStatut('tous');

        router.get(
            '/administrateur/demandes',
            {},
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    };

    const ouvrirDemande = (id: number) => {
        router.get(`/administrateur/demandes/${id}`);
    };

    return (
        <AdministrateurLayout>
            <Head title="Gestion des demandes - Hemora" />

            <div className="space-y-7">
                {/* En-tête */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <p className="text-sm font-semibold text-red-600">
                            Administration / Demandes
                        </p>
                        <h1 className="mt-1 text-2xl font-bold text-gray-900 sm:text-3xl">
                            Gestion des demandes
                        </h1>
                        <p className="mt-2 text-sm text-gray-500">
                            Consultez et gérez toutes les demandes de sang
                            enregistrées sur Hemora.
                        </p>
                    </div>

                    <div className="flex items-center gap-2 rounded-xl border border-red-100 bg-red-50 px-4 py-3">
                        <FileText className="text-red-600" size={20} />
                        <span className="text-sm font-semibold text-red-700">
                            {statistiques.total} demandes
                        </span>
                    </div>
                </div>

                {/* Statistiques */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    <StatCard
                        title="Total des demandes"
                        value={statistiques.total}
                        icon={FileText}
                        color="bg-red-50 text-red-600"
                    />
                    <StatCard
                        title="En attente"
                        value={statistiques.enAttente}
                        icon={Clock}
                        color="bg-amber-50 text-amber-600"
                    />
                    <StatCard
                        title="En cours"
                        value={statistiques.enCours}
                        icon={RefreshCw}
                        color="bg-blue-50 text-blue-600"
                    />
                    <StatCard
                        title="Satisfaites"
                        value={statistiques.satisfaites}
                        icon={CheckCircle2}
                        color="bg-emerald-50 text-emerald-600"
                    />
                    <StatCard
                        title="Annulées"
                        value={statistiques.annulees}
                        icon={XCircle}
                        color="bg-red-50 text-red-600"
                    />
                    <StatCard
                        title="Expirées"
                        value={statistiques.expirees}
                        icon={AlertCircle}
                        color="bg-gray-100 text-gray-600"
                    />
                </div>

                {/* Recherche et filtres */}
                <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                    <div className="mb-4 flex items-center gap-2">
                        <Filter size={19} className="text-red-600" />
                        <h2 className="font-bold text-gray-900">
                            Recherche et filtres
                        </h2>
                    </div>

                    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_230px_auto_auto]">
                        <div className="relative">
                            <Search
                                size={19}
                                className="absolute top-1/2 left-3 -translate-y-1/2 text-gray-400"
                            />
                            <input
                                type="text"
                                value={recherche}
                                onChange={(event) =>
                                    setRecherche(event.target.value)
                                }
                                onKeyDown={(event) => {
                                    if (event.key === 'Enter') {
                                        appliquerFiltres();
                                    }
                                }}
                                placeholder="Bénéficiaire, groupe sanguin, ville, demandeur..."
                                className="w-full rounded-xl border border-gray-200 py-3 pr-4 pl-10 text-sm outline-none transition focus:border-red-400 focus:ring-2 focus:ring-red-100"
                            />
                        </div>

                        <select
                            value={statut}
                            onChange={(event) => setStatut(event.target.value)}
                            className="rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100"
                        >
                            <option value="tous">Tous les statuts</option>
                            <option value="en_attente">En attente</option>
                            <option value="en_cours">En cours</option>
                            <option value="satisfaite">Satisfaite</option>
                            <option value="annulee">Annulée</option>
                            <option value="expiree">Expirée</option>
                        </select>

                        <button
                            type="button"
                            onClick={appliquerFiltres}
                            className="flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700"
                        >
                            <Search size={17} />
                            Rechercher
                        </button>

                        <button
                            type="button"
                            onClick={reinitialiserFiltres}
                            className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
                        >
                            <RefreshCw size={16} />
                            Réinitialiser
                        </button>
                    </div>
                </div>

                {/* Tableau des demandes */}
                <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
                    <div className="flex flex-col justify-between gap-2 border-b border-gray-100 px-5 py-5 sm:flex-row sm:items-center">
                        <div>
                            <h2 className="text-lg font-bold text-gray-900">
                                Toutes les demandes
                            </h2>
                            <p className="mt-1 text-sm text-gray-500">
                                {demandes.total} résultat(s) trouvé(s)
                            </p>
                        </div>
                    </div>

                    {demandes.data.length === 0 ? (
                        <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
                            <div className="rounded-full bg-gray-100 p-5">
                                <Droplet
                                    size={30}
                                    className="text-gray-400"
                                />
                            </div>
                            <h3 className="mt-4 font-bold text-gray-800">
                                Aucune demande trouvée
                            </h3>
                            <p className="mt-1 text-sm text-gray-500">
                                Aucune demande ne correspond à votre recherche.
                            </p>
                        </div>
                    ) : (
                        <>
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[1050px] text-left">
                                    <thead className="bg-gray-50 text-xs font-semibold tracking-wide text-gray-500 uppercase">
                                        <tr>
                                            <th className="px-5 py-4">Bénéficiaire</th>
                                            <th className="px-5 py-4">Demandeur</th>
                                            <th className="px-5 py-4">Groupe sanguin</th>
                                            <th className="px-5 py-4">Localisation</th>
                                            <th className="px-5 py-4">Besoin</th>
                                            <th className="px-5 py-4">Statut</th>
                                            <th className="px-5 py-4 text-right">Action</th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-gray-100">
                                        {demandes.data.map((demande) => (
                                            <tr
                                                key={demande.id}
                                                className="transition hover:bg-gray-50/70"
                                            >
                                                <td className="px-5 py-4">
                                                    <p className="font-semibold text-gray-900">
                                                        {demande.nom_beneficiaire}
                                                    </p>
                                                    <p className="mt-1 text-xs text-gray-400">
                                                        Demande #{demande.id}
                                                    </p>
                                                </td>

                                                <td className="px-5 py-4">
                                                    <p className="font-medium text-gray-800">
                                                        {demande.demandeur
                                                            ? `${demande.demandeur.prenom} ${demande.demandeur.nom}`
                                                            : 'Demandeur inconnu'}
                                                    </p>
                                                    <p className="mt-1 text-xs text-gray-500">
                                                        {demande.demandeur?.email ?? '—'}
                                                    </p>
                                                </td>

                                                <td className="px-5 py-4">
                                                    <div className="inline-flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2">
                                                        <Droplet
                                                            size={15}
                                                            className="text-red-600"
                                                        />
                                                        <span className="font-bold text-red-700">
                                                            {demande.groupe_sanguin}
                                                            {demande.rhesus}
                                                        </span>
                                                    </div>
                                                </td>

                                                <td className="px-5 py-4">
                                                    <div className="flex items-center gap-1.5 text-sm text-gray-600">
                                                        <MapPin
                                                            size={15}
                                                            className="text-gray-400"
                                                        />
                                                        {demande.ville}
                                                    </div>
                                                </td>

                                                <td className="px-5 py-4">
                                                    <p className="text-sm font-semibold text-gray-800">
                                                        {demande.quantite_poches} poche(s)
                                                    </p>
                                                    <p className="mt-1 flex items-center gap-1 text-xs text-gray-500">
                                                        <CalendarDays size={13} />
                                                        {new Date(
                                                            demande.date_besoin,
                                                        ).toLocaleDateString('fr-FR')}
                                                    </p>
                                                </td>

                                                <td className="px-5 py-4">
                                                    <StatutBadge statut={demande.statut} />
                                                </td>

                                                <td className="px-5 py-4 text-right">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            ouvrirDemande(demande.id)
                                                        }
                                                        className="inline-flex items-center gap-2 rounded-lg border border-red-100 px-3 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                                                    >
                                                        <Eye size={16} />
                                                        Détails
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Pagination */}
                            <div className="flex flex-col justify-between gap-4 border-t border-gray-100 px-5 py-4 sm:flex-row sm:items-center">
                                <p className="text-sm text-gray-500">
                                    Affichage de {demandes.from ?? 0} à{' '}
                                    {demandes.to ?? 0} sur {demandes.total} demandes
                                </p>

                                <div className="flex flex-wrap items-center gap-1">
                                    {demandes.links.map((link, index) => {
                                        const estPrecedent =
                                            link.label.includes('Previous') ||
                                            link.label.includes('Précédent') ||
                                            link.label.includes('&laquo;');

                                        const estSuivant =
                                            link.label.includes('Next') ||
                                            link.label.includes('Suivant') ||
                                            link.label.includes('&raquo;');

                                        return (
                                            <button
                                                key={index}
                                                type="button"
                                                disabled={!link.url}
                                                onClick={() => {
                                                    if (link.url) {
                                                        router.get(
                                                            link.url,
                                                            {},
                                                            {
                                                                preserveState: true,
                                                                preserveScroll: true,
                                                            },
                                                        );
                                                    }
                                                }}
                                                className={`flex h-9 min-w-9 items-center justify-center rounded-lg px-3 text-sm font-medium transition ${
                                                    link.active
                                                        ? 'bg-red-600 text-white'
                                                        : link.url
                                                          ? 'border border-gray-200 text-gray-600 hover:bg-gray-50'
                                                          : 'cursor-not-allowed text-gray-300'
                                                }`}
                                            >
                                                {estPrecedent ? (
                                                    <ChevronLeft size={17} />
                                                ) : estSuivant ? (
                                                    <ChevronRight size={17} />
                                                ) : (
                                                    <span
                                                        dangerouslySetInnerHTML={{
                                                            __html: link.label,
                                                        }}
                                                    />
                                                )}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </AdministrateurLayout>
    );
}
