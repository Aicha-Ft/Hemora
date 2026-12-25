
import { useState } from "react";
import { Head, Link, router } from "@inertiajs/react";
import {
    Search,
    Plus,
    Droplet,
    Clock,
    CheckCircle2,
    Activity,
    MapPin,
    CalendarDays,
    Users,
    XCircle,
    Filter,
    AlertCircle,
} from "lucide-react";

import DemandeurLayout from "@/layouts/demandeur/layout";

interface Demande {
    id: number;
    nom_beneficiaire: string;
    groupe_sanguin: string;
    rhesus: string;
    quantite_poches: number;
    date_besoin: string | null;
    niveau_urgence: string;
    ville: string;
    nom_etablissement: string | null;
    adresse_etablissement: string;
    description: string | null;
    statut: string;
    reponses_dons_count: number;
    created_at: string | null;
}

interface Statistiques {
    total: number;
    en_attente: number;
    en_cours: number;
    satisfaites: number;
}

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface Props {
    demandes: {
        data: Demande[];
        current_page: number;
        last_page: number;
        total: number;
        links: PaginationLink[];
    };
    statistiques: Statistiques;
    filtres: {
        search: string;
        statut: string;
        urgence: string;
    };
}

const statutConfig: Record<string, {
    label: string;
    className: string;
}> = {
    en_attente: {
        label: "En attente",
        className: "bg-amber-50 text-amber-700 border-amber-200",
    },
    en_cours: {
        label: "En cours",
        className: "bg-blue-50 text-blue-700 border-blue-200",
    },
    satisfaite: {
        label: "Satisfaite",
        className: "bg-emerald-50 text-emerald-700 border-emerald-200",
    },
    annulee: {
        label: "Annulée",
        className: "bg-gray-100 text-gray-600 border-gray-200",
    },
    expiree: {
        label: "Expirée",
        className: "bg-red-50 text-red-700 border-red-200",
    },
};

const urgenceConfig: Record<string, string> = {
    faible: "Faible",
    moyen: "Moyenne",
    eleve: "Élevée",
    critique: "Critique",
};

export default function MesDemandes({
    demandes,
    statistiques,
    filtres,
}: Props) {
    const [search, setSearch] = useState(filtres.search);
    const [statut, setStatut] = useState(filtres.statut);
    const [urgence, setUrgence] = useState(filtres.urgence);

    const appliquerFiltres = () => {
        router.get(
            "/demandeur/demandes",
            {
                search,
                statut,
                urgence,
            },
            {
                preserveState: true,
                preserveScroll: true,
            }
        );
    };

    const reinitialiserFiltres = () => {
        setSearch("");
        setStatut("");
        setUrgence("");

        router.get(
            "/demandeur/demandes",
            {},
            {
                preserveState: true,
                preserveScroll: true,
            }
        );
    };

    const annulerDemande = (id: number) => {
        if (
            window.confirm(
                "Voulez-vous vraiment annuler cette demande de sang ?"
            )
        ) {
            router.delete(`/demandeur/demandes/${id}`, {
                preserveScroll: true,
            });
        }
    };

    const cartesStatistiques = [
        {
            titre: "Total des demandes",
            valeur: statistiques.total,
            icone: Droplet,
            couleur: "bg-rose-50 text-[#8F1728]",
        },
        {
            titre: "En attente",
            valeur: statistiques.en_attente,
            icone: Clock,
            couleur: "bg-amber-50 text-amber-600",
        },
        {
            titre: "En cours",
            valeur: statistiques.en_cours,
            icone: Activity,
            couleur: "bg-blue-50 text-blue-600",
        },
        {
            titre: "Satisfaites",
            valeur: statistiques.satisfaites,
            icone: CheckCircle2,
            couleur: "bg-emerald-50 text-emerald-600",
        },
    ];

    return (
        <DemandeurLayout>
            <Head title="Mes demandes de sang" />

            <div className="space-y-7">
                {/* En-tête */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <p className="mb-1 text-sm font-medium text-[#8F1728]">
                            Espace demandeur
                        </p>

                        <h1 className="text-2xl font-bold text-[#17243A] sm:text-3xl">
                            Mes demandes de sang
                        </h1>

                        <p className="mt-2 text-sm text-gray-500">
                            Consultez et gérez toutes vos demandes de sang.
                        </p>
                    </div>

                    <Link
                        href="/demandeur/demandes/create"
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#8F1728] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#741322]"
                    >
                        <Plus size={18} />
                        Nouvelle demande
                    </Link>
                </div>

                {/* Statistiques */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {cartesStatistiques.map((carte) => {
                        const Icone = carte.icone;

                        return (
                            <div
                                key={carte.titre}
                                className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
                            >
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm text-gray-500">
                                            {carte.titre}
                                        </p>

                                        <p className="mt-2 text-3xl font-bold text-[#17243A]">
                                            {carte.valeur}
                                        </p>
                                    </div>

                                    <div
                                        className={`flex h-12 w-12 items-center justify-center rounded-xl ${carte.couleur}`}
                                    >
                                        <Icone size={23} />
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Recherche et filtres */}
                <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                    <div className="mb-4 flex items-center gap-2">
                        <Filter size={18} className="text-[#8F1728]" />

                        <h2 className="font-semibold text-[#17243A]">
                            Rechercher et filtrer
                        </h2>
                    </div>

                    <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
                        <div className="relative md:col-span-2">
                            <Search
                                size={18}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                            />

                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter") appliquerFiltres();
                                }}
                                placeholder="Bénéficiaire, ville, établissement..."
                                className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-[#8F1728] focus:ring-2 focus:ring-[#8F1728]/10"
                            />
                        </div>

                        <select
                            value={statut}
                            onChange={(e) => setStatut(e.target.value)}
                            className="rounded-xl border border-gray-200 px-3 py-3 text-sm outline-none focus:border-[#8F1728]"
                        >
                            <option value="">Tous les statuts</option>
                            <option value="en_attente">En attente</option>
                            <option value="en_cours">En cours</option>
                            <option value="satisfaite">Satisfaite</option>
                            <option value="annulee">Annulée</option>
                            <option value="expiree">Expirée</option>
                        </select>

                        <select
                            value={urgence}
                            onChange={(e) => setUrgence(e.target.value)}
                            className="rounded-xl border border-gray-200 px-3 py-3 text-sm outline-none focus:border-[#8F1728]"
                        >
                            <option value="">Toutes les urgences</option>
                            <option value="faible">Faible</option>
                            <option value="moyen">Moyenne</option>
                            <option value="eleve">Élevée</option>
                            <option value="critique">Critique</option>
                        </select>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2">
                        <button
                            type="button"
                            onClick={appliquerFiltres}
                            className="rounded-xl bg-[#17243A] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#263b5b]"
                        >
                            Appliquer les filtres
                        </button>

                        <button
                            type="button"
                            onClick={reinitialiserFiltres}
                            className="rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-medium text-gray-600 transition hover:bg-gray-50"
                        >
                            Réinitialiser
                        </button>
                    </div>
                </div>

                {/* Liste des demandes */}
                <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <h2 className="text-lg font-bold text-[#17243A]">
                            Historique de mes demandes
                        </h2>

                        <span className="text-sm text-gray-500">
                            {demandes.total} demande(s)
                        </span>
                    </div>

                    {demandes.data.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-14 text-center">
                            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-rose-50 text-[#8F1728]">
                                <Droplet size={26} />
                            </div>

                            <h3 className="font-semibold text-[#17243A]">
                                Aucune demande trouvée
                            </h3>

                            <p className="mt-2 text-sm text-gray-500">
                                Vous n'avez pas encore de demande correspondant à ces critères.
                            </p>

                            <Link
                                href="/demandeur/demandes/create"
                                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#8F1728] px-5 py-3 text-sm font-semibold text-white hover:bg-[#741322]"
                            >
                                <Plus size={17} />
                                Créer une demande
                            </Link>
                        </div>
                    ) : (
                        demandes.data.map((demande) => {
                            const configuration =
                                statutConfig[demande.statut] ??
                                statutConfig.en_attente;

                            const peutAnnuler =
                                demande.statut === "en_attente";

                            return (
                                <div
                                    key={demande.id}
                                    className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:shadow-md"
                                >
                                    <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                                        <div className="space-y-3">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span className="rounded-lg bg-rose-50 px-3 py-1.5 text-sm font-bold text-[#8F1728]">
                                                    {demande.groupe_sanguin}
                                                    {demande.rhesus === "positif"
                                                        ? "+"
                                                        : "-"}
                                                </span>

                                                <span
                                                    className={`rounded-full border px-3 py-1 text-xs font-semibold ${configuration.className}`}
                                                >
                                                    {configuration.label}
                                                </span>

                                                <span className="text-xs text-gray-400">
                                                    Demande #{demande.id}
                                                </span>
                                            </div>

                                            <h3 className="text-lg font-bold text-[#17243A]">
                                                {demande.nom_beneficiaire}
                                            </h3>

                                            <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-gray-500">
                                                <span className="flex items-center gap-1.5">
                                                    <Droplet
                                                        size={16}
                                                        className="text-[#8F1728]"
                                                    />
                                                    {demande.quantite_poches} poche(s)
                                                </span>

                                                <span className="flex items-center gap-1.5">
                                                    <MapPin
                                                        size={16}
                                                        className="text-[#8F1728]"
                                                    />
                                                    {demande.ville}
                                                </span>

                                                <span className="flex items-center gap-1.5">
                                                    <CalendarDays
                                                        size={16}
                                                        className="text-[#8F1728]"
                                                    />
                                                    Besoin :{" "}
                                                    {demande.date_besoin
                                                        ? new Date(
                                                            demande.date_besoin + "T00:00:00"
                                                        ).toLocaleDateString("fr-FR")
                                                        : "Non précisée"}
                                                </span>
                                            </div>

                                            <div className="flex flex-wrap items-center gap-3 text-sm">
                                                <span className="text-gray-500">
                                                    Urgence :
                                                    <strong className="ml-1 text-[#17243A]">
                                                        {urgenceConfig[demande.niveau_urgence] ??
                                                            demande.niveau_urgence}
                                                    </strong>
                                                </span>

                                                <span className="flex items-center gap-1 text-gray-500">
                                                    <Users size={15} />
                                                    {demande.reponses_dons_count} réponse(s)
                                                    de donneur(s)
                                                </span>
                                            </div>

                                            {demande.nom_etablissement && (
                                                <p className="text-sm text-gray-500">
                                                    Établissement :{" "}
                                                    <span className="font-medium text-gray-700">
                                                        {demande.nom_etablissement}
                                                    </span>
                                                </p>
                                            )}
                                        </div>

                                        <div className="flex flex-wrap items-center gap-2 lg:justify-end">
                                            {peutAnnuler && (
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        annulerDemande(demande.id)
                                                    }
                                                    className="inline-flex items-center gap-2 rounded-xl border border-red-200 px-4 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-50"
                                                >
                                                    <XCircle size={16} />
                                                    Annuler
                                                </button>
                                            )}
                                        </div>
                                    </div>

                                    {demande.description && (
                                        <div className="mt-4 border-t border-gray-100 pt-3">
                                            <p className="line-clamp-2 text-sm text-gray-500">
                                                {demande.description}
                                            </p>
                                        </div>
                                    )}
                                </div>
                            );
                        })
                    )}
                </div>

                {/* Pagination */}
                {demandes.last_page > 1 && (
                    <div className="flex flex-wrap items-center justify-center gap-2">
                        {demandes.links.map((link, index) => (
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
                                            }
                                        );
                                    }
                                }}
                                className={`min-w-10 rounded-lg px-3 py-2 text-sm ${
                                    link.active
                                        ? "bg-[#8F1728] font-semibold text-white"
                                        : "border border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
                                } disabled:cursor-not-allowed disabled:opacity-40`}
                                dangerouslySetInnerHTML={{
                                    __html: link.label,
                                }}
                            />
                        ))}
                    </div>
                )}
            </div>
        </DemandeurLayout>
    );
}
