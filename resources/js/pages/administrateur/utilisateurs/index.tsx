
import { Head, router } from "@inertiajs/react";
import { useEffect, useState } from "react";
import type { ElementType } from "react";
import {
    Search,
    Users,
    HeartPulse,
    UserRound,
    UserCheck,
    UserX,
    ShieldCheck,
    MapPin,
    Droplet,
    Mail,
    Phone,
    ChevronLeft,
    ChevronRight,
    Power,
    Filter,
    RefreshCw,
    Info,
} from "lucide-react";

import AdministrateurLayout from "@/layouts/administrateur/layout";

interface ProfilDonneur {
    groupe_sanguin: string | null;
    rhesus: string | null;
    ville: string | null;
    gouvernorat: string | null;
}

interface Utilisateur {
    id: number;
    nom: string;
    prenom: string;
    email: string;
    telephone: string | null;
    role: "donneur" | "demandeur";
    actif: boolean;
    created_at: string;
    profil_donneur?: ProfilDonneur | null;
    profilDonneur?: ProfilDonneur | null;
}

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface Pagination {
    data: Utilisateur[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    links: PaginationLink[];
    from: number | null;
    to: number | null;
}

interface Statistiques {
    total: number;
    donneurs: number;
    demandeurs: number;
    actifs: number;
    inactifs: number;
}

interface Props {
    utilisateurs: Pagination;
    statistiques: Statistiques;
    filtres: {
        recherche: string;
        role: string;
        statut: string;
    };
}

function formatDate(date: string) {
    if (!date) return "Date inconnue";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
        return "Date inconnue";
    }

    return parsedDate.toLocaleDateString("fr-FR", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
}

function StatistiqueCard({
    titre,
    valeur,
    icone: Icone,
    couleur,
}: {
    titre: string;
    valeur: number;
    icone: ElementType;
    couleur: string;
}) {
    return (
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-sm text-gray-500">{titre}</p>
                    <p className="mt-2 text-2xl font-bold text-gray-900">
                        {valeur}
                    </p>
                </div>

                <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${couleur}`}>
                    <Icone size={22} />
                </div>
            </div>
        </div>
    );
}

export default function GestionUtilisateurs({
    utilisateurs,
    statistiques,
    filtres,
}: Props) {
    const [recherche, setRecherche] = useState(filtres.recherche ?? "");
    const [role, setRole] = useState(filtres.role ?? "tous");
    const [statut, setStatut] = useState(filtres.statut ?? "tous");

    useEffect(() => {
        setRecherche(filtres.recherche ?? "");
        setRole(filtres.role ?? "tous");
        setStatut(filtres.statut ?? "tous");
    }, [filtres.recherche, filtres.role, filtres.statut]);

    const appliquerFiltres = () => {
        router.get(
            "/administrateur/utilisateurs",
            { recherche, role, statut },
            {
                preserveState: true,
                preserveScroll: true,
            }
        );
    };

    const reinitialiserFiltres = () => {
        setRecherche("");
        setRole("tous");
        setStatut("tous");

        router.get(
            "/administrateur/utilisateurs",
            {},
            {
                preserveState: true,
                preserveScroll: true,
            }
        );
    };

    const basculerStatut = (utilisateur: Utilisateur) => {
        const action = utilisateur.actif ? "désactiver" : "activer";

        if (
            window.confirm(
                `Voulez-vous vraiment ${action} le compte de ${utilisateur.prenom} ${utilisateur.nom} ?`
            )
        ) {
            router.patch(
                `/administrateur/utilisateurs/${utilisateur.id}/statut`,
                {},
                { preserveScroll: true }
            );
        }
    };

    const ouvrirDetails = (utilisateur: Utilisateur) => {
        router.get(`/administrateur/utilisateurs/${utilisateur.id}`);
    };

    const changerPage = (url: string | null) => {
        if (!url) return;

        router.get(
            url,
            {},
            {
                preserveState: true,
                preserveScroll: true,
            }
        );
    };

    return (
        <AdministrateurLayout>
            <Head title="Gestion des utilisateurs" />

            <div className="min-h-screen">
                {/* EN-TÊTE */}
                <header className="border-b border-gray-100 bg-white px-6 py-6 lg:px-10">
                    <p className="text-sm font-semibold text-red-600">
                        HEMORA / ADMINISTRATION
                    </p>

                    <h1 className="mt-1 text-2xl font-bold text-gray-900 sm:text-3xl">
                        Gestion des utilisateurs
                    </h1>

                    <p className="mt-1 text-sm text-gray-500">
                        Consultez, recherchez et gérez les comptes des donneurs
                        et des demandeurs.
                    </p>
                </header>

                <div className="mx-auto max-w-7xl space-y-8 px-6 py-8 lg:px-10">
                    {/* STATISTIQUES */}
                    <section>
                        <div className="mb-5">
                            <h2 className="text-lg font-bold text-gray-900">
                                Vue d'ensemble
                            </h2>
                            <p className="mt-1 text-sm text-gray-500">
                                État global des comptes utilisateurs.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
                            <StatistiqueCard
                                titre="Total utilisateurs"
                                valeur={statistiques.total}
                                icone={Users}
                                couleur="bg-violet-50 text-violet-600"
                            />

                            <StatistiqueCard
                                titre="Donneurs"
                                valeur={statistiques.donneurs}
                                icone={HeartPulse}
                                couleur="bg-emerald-50 text-emerald-600"
                            />

                            <StatistiqueCard
                                titre="Demandeurs"
                                valeur={statistiques.demandeurs}
                                icone={UserRound}
                                couleur="bg-blue-50 text-blue-600"
                            />

                            <StatistiqueCard
                                titre="Comptes actifs"
                                valeur={statistiques.actifs}
                                icone={UserCheck}
                                couleur="bg-green-50 text-green-600"
                            />

                            <StatistiqueCard
                                titre="Comptes désactivés"
                                valeur={statistiques.inactifs}
                                icone={UserX}
                                couleur="bg-red-50 text-red-600"
                            />
                        </div>
                    </section>

                    {/* RECHERCHE ET FILTRES */}
                    <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                        <div className="mb-5 flex items-center gap-2">
                            <Filter size={19} className="text-red-600" />
                            <h2 className="font-bold text-gray-900">
                                Rechercher et filtrer
                            </h2>
                        </div>

                        <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
                            <div className="relative">
                                <Search
                                    size={18}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                                />

                                <input
                                    type="text"
                                    value={recherche}
                                    onChange={(e) => setRecherche(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === "Enter") appliquerFiltres();
                                    }}
                                    placeholder="Nom, prénom, email ou téléphone..."
                                    className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-red-400 focus:ring-2 focus:ring-red-100"
                                />
                            </div>

                            <select
                                value={role}
                                onChange={(e) => setRole(e.target.value)}
                                className="rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-red-400"
                            >
                                <option value="tous">Tous les rôles</option>
                                <option value="donneur">Donneurs</option>
                                <option value="demandeur">Demandeurs</option>
                            </select>

                            <select
                                value={statut}
                                onChange={(e) => setStatut(e.target.value)}
                                className="rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-red-400"
                            >
                                <option value="tous">Tous les statuts</option>
                                <option value="actif">Actifs</option>
                                <option value="inactif">Désactivés</option>
                            </select>
                        </div>

                        <div className="mt-4 flex flex-wrap gap-2">
                            <button
                                type="button"
                                onClick={appliquerFiltres}
                                className="inline-flex items-center gap-2 rounded-xl bg-red-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-800"
                            >
                                <Search size={16} />
                                Appliquer les filtres
                            </button>

                            <button
                                type="button"
                                onClick={reinitialiserFiltres}
                                className="inline-flex items-center gap-2 rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-medium text-gray-600 transition hover:bg-gray-50"
                            >
                                <RefreshCw size={15} />
                                Réinitialiser
                            </button>
                        </div>
                    </section>

                    {/* LISTE DES UTILISATEURS */}
                    <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
                        <div className="flex flex-col justify-between gap-2 border-b border-gray-100 px-6 py-5 sm:flex-row sm:items-center">
                            <div>
                                <h2 className="font-bold text-gray-900">
                                    Liste des utilisateurs
                                </h2>
                                <p className="mt-1 text-sm text-gray-500">
                                    Consultez les informations et gérez les comptes.
                                </p>
                            </div>

                            <span className="text-sm font-medium text-gray-500">
                                {utilisateurs.total} résultat(s)
                            </span>
                        </div>

                        {utilisateurs.data.length > 0 ? (
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[1050px] text-left text-sm">
                                    <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                                        <tr>
                                            <th className="px-6 py-4">Utilisateur</th>
                                            <th className="px-6 py-4">Coordonnées</th>
                                            <th className="px-6 py-4">Rôle</th>
                                            <th className="px-6 py-4">Informations donneur</th>
                                            <th className="px-6 py-4">Inscription</th>
                                            <th className="px-6 py-4">Statut</th>
                                            <th className="px-6 py-4 text-right">Actions</th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-gray-100">
                                        {utilisateurs.data.map((utilisateur) => {
                                            const profil =
                                                utilisateur.profilDonneur ??
                                                utilisateur.profil_donneur;

                                            return (
                                                <tr
                                                    key={utilisateur.id}
                                                    className="transition hover:bg-gray-50"
                                                >
                                                    <td className="px-6 py-4">
                                                        <div className="flex items-center gap-3">
                                                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-50 font-bold text-red-600">
                                                                {utilisateur.prenom?.charAt(0)}
                                                                {utilisateur.nom?.charAt(0)}
                                                            </div>

                                                            <div>
                                                                <p className="font-semibold text-gray-900">
                                                                    {utilisateur.prenom}{" "}
                                                                    {utilisateur.nom}
                                                                </p>
                                                                <p className="mt-1 text-xs text-gray-400">
                                                                    ID #{utilisateur.id}
                                                                </p>
                                                            </div>
                                                        </div>
                                                    </td>

                                                    <td className="px-6 py-4">
                                                        <div className="space-y-2">
                                                            <p className="flex items-center gap-2 text-gray-600">
                                                                <Mail size={14} className="shrink-0 text-gray-400" />
                                                                {utilisateur.email}
                                                            </p>

                                                            <p className="flex items-center gap-2 text-gray-500">
                                                                <Phone size={14} className="shrink-0 text-gray-400" />
                                                                {utilisateur.telephone || "Non renseigné"}
                                                            </p>
                                                        </div>
                                                    </td>

                                                    <td className="px-6 py-4">
                                                        <span
                                                            className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                                                                utilisateur.role === "donneur"
                                                                    ? "bg-emerald-50 text-emerald-700"
                                                                    : "bg-blue-50 text-blue-700"
                                                            }`}
                                                        >
                                                            {utilisateur.role === "donneur"
                                                                ? "Donneur"
                                                                : "Demandeur"}
                                                        </span>
                                                    </td>

                                                    <td className="px-6 py-4">
                                                        {utilisateur.role === "donneur" ? (
                                                            <div className="space-y-2">
                                                                <p className="flex items-center gap-2 font-semibold text-red-600">
                                                                    <Droplet size={15} />
                                                                    {profil?.groupe_sanguin
                                                                        ? `${profil.groupe_sanguin} ${profil.rhesus ?? ""}`
                                                                        : "Non renseigné"}
                                                                </p>

                                                                <p className="flex items-center gap-2 text-gray-500">
                                                                    <MapPin size={14} />
                                                                    {profil?.ville || "Ville non renseignée"}
                                                                </p>
                                                            </div>
                                                        ) : (
                                                            <span className="text-gray-400">—</span>
                                                        )}
                                                    </td>

                                                    <td className="px-6 py-4 text-gray-500">
                                                        {formatDate(utilisateur.created_at)}
                                                    </td>

                                                    <td className="px-6 py-4">
                                                        <span
                                                            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                                                                utilisateur.actif
                                                                    ? "bg-green-50 text-green-700"
                                                                    : "bg-red-50 text-red-700"
                                                            }`}
                                                        >
                                                            <span
                                                                className={`h-1.5 w-1.5 rounded-full ${
                                                                    utilisateur.actif
                                                                        ? "bg-green-500"
                                                                        : "bg-red-500"
                                                                }`}
                                                            />
                                                            {utilisateur.actif ? "Actif" : "Désactivé"}
                                                        </span>
                                                    </td>

                                                    <td className="px-6 py-4">
                                                        <div className="flex items-center justify-end gap-2">
                                                            <button
                                                                type="button"
                                                                onClick={() => ouvrirDetails(utilisateur)}
                                                                title="Consulter les détails"
                                                                aria-label={`Consulter les détails de ${utilisateur.prenom} ${utilisateur.nom}`}
                                                                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-blue-200 text-blue-600 transition hover:bg-blue-50"
                                                            >
                                                                <Info size={18} />
                                                            </button>

                                                            <button
                                                                type="button"
                                                                onClick={() => basculerStatut(utilisateur)}
                                                                title={utilisateur.actif ? "Désactiver le compte" : "Activer le compte"}
                                                                className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition ${
                                                                    utilisateur.actif
                                                                        ? "border border-red-200 text-red-600 hover:bg-red-50"
                                                                        : "border border-green-200 text-green-700 hover:bg-green-50"
                                                                }`}
                                                            >
                                                                {utilisateur.actif ? (
                                                                    <>
                                                                        <Power size={14} />
                                                                        Désactiver
                                                                    </>
                                                                ) : (
                                                                    <>
                                                                        <ShieldCheck size={14} />
                                                                        Activer
                                                                    </>
                                                                )}
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <div className="px-6 py-16 text-center">
                                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gray-100 text-gray-400">
                                    <Users size={26} />
                                </div>

                                <h3 className="mt-4 font-semibold text-gray-900">
                                    Aucun utilisateur trouvé
                                </h3>

                                <p className="mt-1 text-sm text-gray-500">
                                    Aucun compte ne correspond à vos critères de recherche.
                                </p>
                            </div>
                        )}

                        {/* PAGINATION */}
                        {utilisateurs.last_page > 1 && (
                            <div className="flex flex-col items-center justify-between gap-4 border-t border-gray-100 px-6 py-4 sm:flex-row">
                                <p className="text-sm text-gray-500">
                                    Affichage de{" "}
                                    <span className="font-semibold text-gray-800">
                                        {utilisateurs.from ?? 0} à {utilisateurs.to ?? 0}
                                    </span>{" "}
                                    sur{" "}
                                    <span className="font-semibold text-gray-800">
                                        {utilisateurs.total}
                                    </span>{" "}
                                    utilisateurs
                                </p>

                                <div className="flex flex-wrap items-center gap-1">
                                    {utilisateurs.links.map((link, index) => {
                                        const precedent =
                                            link.label.includes("Previous") ||
                                            link.label.includes("Précédent") ||
                                            link.label.includes("&laquo;");

                                        const suivant =
                                            link.label.includes("Next") ||
                                            link.label.includes("Suivant") ||
                                            link.label.includes("&raquo;");

                                        return (
                                            <button
                                                key={index}
                                                type="button"
                                                disabled={!link.url}
                                                onClick={() => changerPage(link.url)}
                                                className={`flex h-9 min-w-9 items-center justify-center rounded-lg px-3 text-sm transition ${
                                                    link.active
                                                        ? "bg-red-700 font-semibold text-white"
                                                        : "border border-gray-200 text-gray-600 hover:bg-gray-50"
                                                } disabled:cursor-not-allowed disabled:opacity-40`}
                                                aria-label={
                                                    precedent
                                                        ? "Page précédente"
                                                        : suivant
                                                            ? "Page suivante"
                                                            : `Page ${link.label}`
                                                }
                                            >
                                                {precedent ? (
                                                    <ChevronLeft size={17} />
                                                ) : suivant ? (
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
                        )}
                    </section>
                </div>
            </div>
        </AdministrateurLayout>
    );
}
