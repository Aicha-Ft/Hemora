
import { Head, router } from "@inertiajs/react";
import {
    ArrowLeft,
    UserRound,
    Mail,
    Phone,
    CalendarDays,
    MapPin,
    Droplet,
    HeartPulse,
    CheckCircle2,
    Clock,
    XCircle,
    Building2,
    FileText,
    ShieldCheck,
    Activity,
    Users,
} from "lucide-react";
import type { ElementType } from "react";

import AdministrateurLayout from "@/layouts/administrateur/layout";

interface ProfilDonneur {
    date_naissance?: string | null;
    sexe?: string | null;
    groupe_sanguin?: string | null;
    rhesus?: string | null;
    ville?: string | null;
    gouvernorat?: string | null;
    derniere_date_don?: string | null;
    disponible?: boolean;
    moyen_contact?: string | null;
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

interface Demande {
    id: number;
    nom_beneficiaire: string;
    groupe_sanguin: string;
    rhesus: string;
    quantite_poches: number;
    date_besoin: string;
    niveau_urgence: string;
    ville: string;
    nom_etablissement?: string | null;
    adresse_etablissement?: string | null;
    statut: string;
    created_at: string;
    reponses_dons?: ReponseDon[];
    reponsesDons?: ReponseDon[];
}

interface ReponseDon {
    id: number;
    statut: string;
    message?: string | null;
    don_confirme_par_donneur: boolean;
    don_confirme_par_demandeur: boolean;
    created_at: string;
    demande_sang?: Demande;
    demandeSang?: Demande;
    donneur?: {
        id: number;
        nom: string;
        prenom: string;
        email: string;
        telephone?: string | null;
    };
}

interface Statistiques {
    totalDons?: number;
    totalPoches?: number;
    totalDemandes?: number;
    demandesSatisfaites?: number;
    demandesEnAttente?: number;
    demandesEnCours?: number;
    totalDonsRecus?: number;
    totalPochesRecues?: number;
}

interface Props {
    utilisateur: Utilisateur;
    donsRealises: ReponseDon[];
    demandes: Demande[];
    statistiques: Statistiques;
}

function formatDate(date?: string | null) {
    if (!date) return "Non renseignée";

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) return date;

    return parsed.toLocaleDateString("fr-FR", {
        day: "2-digit",
        month: "long",
        year: "numeric",
    });
}

function StatCard({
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
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between gap-3">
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

function InfoItem({
    label,
    valeur,
    icone: Icone,
}: {
    label: string;
    valeur?: string | number | null;
    icone: ElementType;
}) {
    return (
        <div className="flex items-start gap-3">
            <div className="rounded-lg bg-red-50 p-2 text-red-600">
                <Icone size={18} />
            </div>
            <div className="min-w-0">
                <p className="text-xs text-gray-500">{label}</p>
                <p className="mt-1 break-words text-sm font-semibold text-gray-900">
                    {valeur === null || valeur === undefined || valeur === ""
                        ? "Non renseigné"
                        : valeur}
                </p>
            </div>
        </div>
    );
}

function StatutBadge({ statut }: { statut: string }) {
    const configurations: Record<string, { label: string; style: string }> = {
        en_attente: {
            label: "En attente",
            style: "bg-amber-50 text-amber-700",
        },
        en_cours: {
            label: "En cours",
            style: "bg-blue-50 text-blue-700",
        },
        satisfaite: {
            label: "Satisfaite",
            style: "bg-emerald-50 text-emerald-700",
        },
        annulee: {
            label: "Annulée",
            style: "bg-red-50 text-red-700",
        },
        expiree: {
            label: "Expirée",
            style: "bg-gray-100 text-gray-600",
        },
        acceptee: {
            label: "Acceptée",
            style: "bg-emerald-50 text-emerald-700",
        },
        refusee: {
            label: "Refusée",
            style: "bg-red-50 text-red-700",
        },
    };

    const configuration = configurations[statut] ?? {
        label: statut,
        style: "bg-gray-100 text-gray-600",
    };

    return (
        <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${configuration.style}`}>
            {configuration.label}
        </span>
    );
}

export default function Show({
    utilisateur,
    donsRealises,
    demandes,
    statistiques,
}: Props) {
    const estDonneur = utilisateur.role === "donneur";
    const profil =
        utilisateur.profilDonneur ?? utilisateur.profil_donneur;

    return (
        <AdministrateurLayout>
            <Head
                title={`Détails de ${utilisateur.prenom} ${utilisateur.nom}`}
            />

            <div className="space-y-7">
                {/* EN-TÊTE */}
                <div>
                    <button
                        type="button"
                        onClick={() =>
                            router.get("/administrateur/utilisateurs")
                        }
                        className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-gray-500 transition hover:text-red-600"
                    >
                        <ArrowLeft size={18} />
                        Retour aux utilisateurs
                    </button>

                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                            <p className="text-sm font-semibold text-red-600">
                                HEMORA / ADMINISTRATION / UTILISATEURS
                            </p>
                            <h1 className="mt-1 text-2xl font-bold text-gray-900 sm:text-3xl">
                                Détails de l'utilisateur
                            </h1>
                            <p className="mt-2 text-sm text-gray-500">
                                Consultez le profil et l'activité de cet utilisateur.
                            </p>
                        </div>

                        <span
                            className={`inline-flex w-fit items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold ${
                                utilisateur.actif
                                    ? "bg-green-50 text-green-700"
                                    : "bg-red-50 text-red-700"
                            }`}
                        >
                            <span className={`h-2 w-2 rounded-full ${utilisateur.actif ? "bg-green-500" : "bg-red-500"}`} />
                            {utilisateur.actif ? "Compte actif" : "Compte désactivé"}
                        </span>
                    </div>
                </div>

                {/* IDENTITÉ */}
                <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                    <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                        <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-red-50 text-2xl font-bold text-red-600">
                            {utilisateur.prenom?.charAt(0)}
                            {utilisateur.nom?.charAt(0)}
                        </div>

                        <div className="min-w-0 flex-1">
                            <h2 className="text-2xl font-bold text-gray-900">
                                {utilisateur.prenom} {utilisateur.nom}
                            </h2>

                            <p className="mt-1 text-sm text-gray-500">
                                Compte #{utilisateur.id}
                            </p>

                            <div className="mt-3 flex flex-wrap items-center gap-2">
                                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                    estDonneur
                                        ? "bg-emerald-50 text-emerald-700"
                                        : "bg-blue-50 text-blue-700"
                                }`}>
                                    {estDonneur ? "Donneur" : "Demandeur"}
                                </span>

                                <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-600">
                                    Inscrit le {formatDate(utilisateur.created_at)}
                                </span>
                            </div>
                        </div>
                    </div>
                </section>

                {/* INFORMATIONS PERSONNELLES */}
                <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                    <div className="mb-6 flex items-center gap-3 border-b border-gray-100 pb-4">
                        <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                            <UserRound size={21} />
                        </div>
                        <div>
                            <h2 className="font-bold text-gray-900">
                                Informations personnelles
                            </h2>
                            <p className="text-sm text-gray-500">
                                Coordonnées du compte utilisateur
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        <InfoItem
                            label="Nom"
                            valeur={utilisateur.nom}
                            icone={UserRound}
                        />
                        <InfoItem
                            label="Prénom"
                            valeur={utilisateur.prenom}
                            icone={UserRound}
                        />
                        <InfoItem
                            label="Adresse email"
                            valeur={utilisateur.email}
                            icone={Mail}
                        />
                        <InfoItem
                            label="Téléphone"
                            valeur={utilisateur.telephone}
                            icone={Phone}
                        />
                        <InfoItem
                            label="Rôle"
                            valeur={estDonneur ? "Donneur" : "Demandeur"}
                            icone={ShieldCheck}
                        />
                        <InfoItem
                            label="Date d'inscription"
                            valeur={formatDate(utilisateur.created_at)}
                            icone={CalendarDays}
                        />
                    </div>
                </section>

                {/* PROFIL DONNEUR */}
                {estDonneur && (
                    <>
                        <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                            <div className="mb-6 flex items-center gap-3 border-b border-gray-100 pb-4">
                                <div className="rounded-xl bg-red-50 p-3 text-red-600">
                                    <HeartPulse size={21} />
                                </div>
                                <div>
                                    <h2 className="font-bold text-gray-900">
                                        Profil donneur
                                    </h2>
                                    <p className="text-sm text-gray-500">
                                        Informations relatives au don du sang
                                    </p>
                                </div>
                            </div>

                            {profil ? (
                                <>
                                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                                        <InfoItem
                                            label="Groupe sanguin"
                                            valeur={
                                                profil.groupe_sanguin
                                                    ? `${profil.groupe_sanguin} ${profil.rhesus ?? ""}`
                                                    : null
                                            }
                                            icone={Droplet}
                                        />
                                        <InfoItem
                                            label="Date de naissance"
                                            valeur={formatDate(profil.date_naissance)}
                                            icone={CalendarDays}
                                        />
                                        <InfoItem
                                            label="Sexe"
                                            valeur={profil.sexe}
                                            icone={UserRound}
                                        />
                                        <InfoItem
                                            label="Ville"
                                            valeur={profil.ville}
                                            icone={MapPin}
                                        />
                                        <InfoItem
                                            label="Gouvernorat"
                                            valeur={profil.gouvernorat}
                                            icone={MapPin}
                                        />
                                        <InfoItem
                                            label="Dernier don"
                                            valeur={formatDate(profil.derniere_date_don)}
                                            icone={CalendarDays}
                                        />
                                        <InfoItem
                                            label="Moyen de contact"
                                            valeur={profil.moyen_contact}
                                            icone={Phone}
                                        />
                                        <InfoItem
                                            label="Disponibilité"
                                            valeur={
                                                profil.disponible === undefined
                                                    ? "Non renseignée"
                                                    : profil.disponible
                                                        ? "Disponible"
                                                        : "Non disponible"
                                            }
                                            icone={Activity}
                                        />
                                    </div>
                                </>
                            ) : (
                                <p className="text-sm text-gray-500">
                                    Aucun profil donneur n'est associé à ce compte.
                                </p>
                            )}
                        </section>

                        {/* STATISTIQUES DONNEUR */}
                        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <StatCard
                                titre="Dons réellement réalisés"
                                valeur={statistiques.totalDons ?? 0}
                                icone={HeartPulse}
                                couleur="bg-emerald-50 text-emerald-600"
                            />
                            <StatCard
                                titre="Poches données"
                                valeur={statistiques.totalPoches ?? 0}
                                icone={Droplet}
                                couleur="bg-red-50 text-red-600"
                            />
                        </section>

                        {/* HISTORIQUE DES DONS */}
                        <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
                            <div className="border-b border-gray-100 px-6 py-5">
                                <h2 className="font-bold text-gray-900">
                                    Historique des dons réalisés
                                </h2>
                                <p className="mt-1 text-sm text-gray-500">
                                    Seuls les dons confirmés par les deux parties sont affichés.
                                </p>
                            </div>

                            {donsRealises.length > 0 ? (
                                <div className="overflow-x-auto">
                                    <table className="w-full min-w-[750px] text-left text-sm">
                                        <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                                            <tr>
                                                <th className="px-6 py-4">Bénéficiaire</th>
                                                <th className="px-6 py-4">Groupe sanguin</th>
                                                <th className="px-6 py-4">Quantité</th>
                                                <th className="px-6 py-4">Ville</th>
                                                <th className="px-6 py-4">Date du besoin</th>
                                                <th className="px-6 py-4">Statut</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-100">
                                            {donsRealises.map((don) => {
                                                const demande =
                                                    don.demandeSang ?? don.demande_sang;

                                                return (
                                                    <tr key={don.id}>
                                                        <td className="px-6 py-4 font-semibold text-gray-900">
                                                            {demande?.nom_beneficiaire ?? "—"}
                                                        </td>
                                                        <td className="px-6 py-4 font-semibold text-red-600">
                                                            {demande
                                                                ? `${demande.groupe_sanguin} ${demande.rhesus}`
                                                                : "—"}
                                                        </td>
                                                        <td className="px-6 py-4 text-gray-600">
                                                            {demande?.quantite_poches ?? 0} poche(s)
                                                        </td>
                                                        <td className="px-6 py-4 text-gray-600">
                                                            {demande?.ville ?? "—"}
                                                        </td>
                                                        <td className="px-6 py-4 text-gray-600">
                                                            {formatDate(demande?.date_besoin)}
                                                        </td>
                                                        <td className="px-6 py-4">
                                                            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                                                                <CheckCircle2 size={14} />
                                                                Confirmé
                                                            </span>
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <div className="px-6 py-12 text-center">
                                    <HeartPulse className="mx-auto text-gray-300" size={32} />
                                    <p className="mt-3 font-semibold text-gray-700">
                                        Aucun don réalisé
                                    </p>
                                    <p className="mt-1 text-sm text-gray-500">
                                        Cet utilisateur n'a pas encore de don confirmé.
                                    </p>
                                </div>
                            )}
                        </section>
                    </>
                )}

                {/* STATISTIQUES DEMANDEUR */}
                {!estDonneur && (
                    <>
                        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                            <StatCard
                                titre="Demandes créées"
                                valeur={statistiques.totalDemandes ?? 0}
                                icone={FileText}
                                couleur="bg-blue-50 text-blue-600"
                            />
                            <StatCard
                                titre="Demandes satisfaites"
                                valeur={statistiques.demandesSatisfaites ?? 0}
                                icone={CheckCircle2}
                                couleur="bg-emerald-50 text-emerald-600"
                            />
                            <StatCard
                                titre="Dons reçus confirmés"
                                valeur={statistiques.totalDonsRecus ?? 0}
                                icone={HeartPulse}
                                couleur="bg-red-50 text-red-600"
                            />
                            <StatCard
                                titre="Poches reçues"
                                valeur={statistiques.totalPochesRecues ?? 0}
                                icone={Droplet}
                                couleur="bg-violet-50 text-violet-600"
                            />
                        </section>

                        {/* HISTORIQUE DES DEMANDES */}
                        <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
                            <div className="border-b border-gray-100 px-6 py-5">
                                <h2 className="font-bold text-gray-900">
                                    Historique des demandes
                                </h2>
                                <p className="mt-1 text-sm text-gray-500">
                                    Toutes les demandes créées par cet utilisateur.
                                </p>
                            </div>

                            {demandes.length > 0 ? (
                                <div className="overflow-x-auto">
                                    <table className="w-full min-w-[900px] text-left text-sm">
                                        <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                                            <tr>
                                                <th className="px-6 py-4">Bénéficiaire</th>
                                                <th className="px-6 py-4">Groupe sanguin</th>
                                                <th className="px-6 py-4">Quantité</th>
                                                <th className="px-6 py-4">Ville</th>
                                                <th className="px-6 py-4">Date du besoin</th>
                                                <th className="px-6 py-4">Réponses confirmées</th>
                                                <th className="px-6 py-4">Statut</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-100">
                                            {demandes.map((demande) => {
                                                const reponses =
                                                    demande.reponsesDons ??
                                                    demande.reponses_dons ??
                                                    [];

                                                return (
                                                    <tr key={demande.id}>
                                                        <td className="px-6 py-4">
                                                            <p className="font-semibold text-gray-900">
                                                                {demande.nom_beneficiaire}
                                                            </p>
                                                            <p className="mt-1 text-xs text-gray-400">
                                                                Demande #{demande.id}
                                                            </p>
                                                        </td>
                                                        <td className="px-6 py-4 font-semibold text-red-600">
                                                            {demande.groupe_sanguin} {demande.rhesus}
                                                        </td>
                                                        <td className="px-6 py-4 text-gray-600">
                                                            {demande.quantite_poches} poche(s)
                                                        </td>
                                                        <td className="px-6 py-4 text-gray-600">
                                                            {demande.ville}
                                                        </td>
                                                        <td className="px-6 py-4 text-gray-600">
                                                            {formatDate(demande.date_besoin)}
                                                        </td>
                                                        <td className="px-6 py-4 text-gray-600">
                                                            {reponses.length}
                                                        </td>
                                                        <td className="px-6 py-4">
                                                            <StatutBadge statut={demande.statut} />
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <div className="px-6 py-12 text-center">
                                    <FileText className="mx-auto text-gray-300" size={32} />
                                    <p className="mt-3 font-semibold text-gray-700">
                                        Aucune demande créée
                                    </p>
                                    <p className="mt-1 text-sm text-gray-500">
                                        Cet utilisateur n'a pas encore créé de demande de sang.
                                    </p>
                                </div>
                            )}
                        </section>
                    </>
                )}
            </div>
        </AdministrateurLayout>
    );
}
