
import { useState } from "react";
import { Head, Link, router, usePage } from "@inertiajs/react";
import {
    Handshake,
    Droplet,
    CalendarDays,
    MapPin,
    Phone,
    Mail,
    Building2,
    UserRound,
    CheckCircle2,
    Clock,
    ArrowRight,
    Users,
    AlertCircle,
    CircleCheck,
    LoaderCircle,
} from "lucide-react";

import DemandeurLayout from "@/layouts/demandeur/layout";

interface Demande {
    id: number;
    nom_beneficiaire: string;
    groupe_sanguin: string;
    rhesus: string;
    quantite_poches: number;
    date_besoin: string | null;
    ville: string;
    nom_etablissement: string | null;
    adresse_etablissement: string | null;
    statut: string;
}

interface Donneur {
    id: number;
    nom: string;
    prenom: string;
    email: string | null;
    telephone: string | null;
}

interface DonAOrganiser {
    reponse_id: number;
    date_acceptation: string | null;
    message: string | null;
    don_confirme_par_donneur: boolean;
    don_confirme_par_demandeur: boolean;
    date_confirmation_donneur?: string | null;
    date_confirmation_demandeur?: string | null;
    demande: Demande | null;
    donneur: Donneur | null;
}

interface Props {
    dons: DonAOrganiser[];
    total: number;
    [key: string]: unknown;
}

const formaterDate = (date: string | null) => {
    if (!date) return "Date non précisée";

    const [annee, mois, jour] = date.substring(0, 10).split("-").map(Number);

    return new Date(annee, mois - 1, jour).toLocaleDateString("fr-FR", {
        day: "numeric",
        month: "long",
        year: "numeric",
    });
};

export default function DonsAOrganiserDemandeur() {
    const { dons = [], total = 0 } = usePage<Props>().props;

    const [confirmationEnCours, setConfirmationEnCours] = useState<number | null>(null);

    const confirmerReception = (demandeId: number, reponseId: number) => {
        if (confirmationEnCours !== null) return;

        const confirmation = window.confirm(
            "Confirmez-vous avoir effectivement reçu le don de sang de ce donneur ?",
        );

        if (!confirmation) return;

        setConfirmationEnCours(reponseId);

        router.post(
            `/demandeur/demandes/${demandeId}/reponses/${reponseId}/confirmer-reception`,
            {},
            {
                preserveScroll: true,
                onFinish: () => setConfirmationEnCours(null),
            },
        );
    };

    return (
        <DemandeurLayout>
            <Head title="Dons à organiser" />

            <div className="space-y-7">
                {/* EN-TÊTE */}
                <div>
                    <p className="mb-1 text-sm font-medium text-[#8F1728]">
                        Espace demandeur
                    </p>

                    <h1 className="text-2xl font-bold text-[#17243A] sm:text-3xl">
                        Dons à organiser
                    </h1>

                    <p className="mt-2 text-sm text-gray-500">
                        Retrouvez les donneurs dont vous avez accepté les
                        propositions et contactez-les pour organiser le don.
                    </p>
                </div>

                {/* STATISTIQUES */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500">
                                    Dons à organiser
                                </p>

                                <p className="mt-2 text-3xl font-bold text-[#17243A]">
                                    {String(total).padStart(2, "0")}
                                </p>
                            </div>

                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-rose-50 text-[#8F1728]">
                                <Handshake size={23} />
                            </div>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500">
                                    Statut des propositions
                                </p>

                                <p className="mt-2 text-lg font-bold text-emerald-600">
                                    Acceptées
                                </p>

                                <p className="mt-1 text-xs text-gray-400">
                                    En attente de réalisation du don
                                </p>
                            </div>

                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                                <CheckCircle2 size={23} />
                            </div>
                        </div>
                    </div>
                </div>

                {/* LISTE DES DONNEURS */}
                <section className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                            <h2 className="text-lg font-bold text-[#17243A]">
                                Mes donneurs acceptés
                            </h2>

                            <p className="mt-1 text-sm text-gray-500">
                                Coordonnées des donneurs à contacter.
                            </p>
                        </div>

                        <span className="rounded-full bg-rose-50 px-3 py-1.5 text-xs font-semibold text-[#8F1728]">
                            {total} proposition(s)
                        </span>
                    </div>

                    <div className="space-y-5">
                        {dons.map((don) => {
                            const demande = don.demande;
                            const donneur = don.donneur;

                            if (!demande || !donneur) return null;

                            const groupeSanguin = `${demande.groupe_sanguin}${
                                demande.rhesus === "positif" ? "+" : "-"
                            }`;

                            const donConfirme = Boolean(don.don_confirme_par_donneur);
                            const receptionConfirmee = Boolean(don.don_confirme_par_demandeur);
                            const confirmationEnAttente = confirmationEnCours === don.reponse_id;

                            return (
                                <article
                                    key={don.reponse_id}
                                    className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition hover:shadow-md"
                                >
                                    {/* EN-TÊTE DE LA CARTE */}
                                    <div className="flex flex-col justify-between gap-3 border-b border-gray-100 p-5 sm:flex-row sm:items-center md:px-6">
                                        <div className="flex items-center gap-3">
                                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-[#8F1728]">
                                                <Droplet size={25} />
                                            </div>

                                            <div>
                                                <h3 className="font-bold text-[#17243A]">
                                                    Demande #{demande.id}
                                                </h3>

                                                <p className="mt-1 text-xs text-gray-500">
                                                    Bénéficiaire :{" "}
                                                    {demande.nom_beneficiaire}
                                                </p>
                                            </div>
                                        </div>

                                        <span className="inline-flex w-fit items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">
                                            <CheckCircle2 size={15} />
                                            Proposition acceptée
                                        </span>
                                    </div>

                                    {/* CONTENU */}
                                    <div className="grid gap-6 p-5 md:grid-cols-2 md:p-6">
                                        {/* INFORMATIONS DE LA DEMANDE */}
                                        <div className="space-y-4">
                                            <h4 className="flex items-center gap-2 font-semibold text-[#17243A]">
                                                <Droplet
                                                    size={18}
                                                    className="text-[#8F1728]"
                                                />
                                                Informations de la demande
                                            </h4>

                                            <div className="rounded-xl bg-rose-50 p-4">
                                                <p className="text-xs font-medium text-[#8F1728]">
                                                    Groupe sanguin demandé
                                                </p>

                                                <p className="mt-1 text-2xl font-bold text-[#8F1728]">
                                                    {groupeSanguin}
                                                </p>

                                                <p className="mt-1 text-xs text-[#8F1728]">
                                                    {demande.quantite_poches}{" "}
                                                    poche(s) demandée(s)
                                                </p>
                                            </div>

                                            <div className="space-y-3 text-sm text-gray-600">
                                                <div className="flex items-start gap-2">
                                                    <CalendarDays
                                                        size={17}
                                                        className="mt-0.5 shrink-0 text-gray-400"
                                                    />

                                                    <span>
                                                        Date du besoin :{" "}
                                                        <strong className="text-[#17243A]">
                                                            {formaterDate(
                                                                demande.date_besoin
                                                            )}
                                                        </strong>
                                                    </span>
                                                </div>

                                                <div className="flex items-start gap-2">
                                                    <MapPin
                                                        size={17}
                                                        className="mt-0.5 shrink-0 text-gray-400"
                                                    />

                                                    <span>
                                                        Ville :{" "}
                                                        <strong className="text-[#17243A]">
                                                            {demande.ville}
                                                        </strong>
                                                    </span>
                                                </div>

                                                <div className="flex items-start gap-2">
                                                    <Building2
                                                        size={17}
                                                        className="mt-0.5 shrink-0 text-gray-400"
                                                    />

                                                    <span>
                                                        Établissement :{" "}
                                                        <strong className="text-[#17243A]">
                                                            {demande.nom_etablissement ||
                                                                "Non précisé"}
                                                        </strong>
                                                    </span>
                                                </div>

                                                {demande.adresse_etablissement && (
                                                    <div className="flex items-start gap-2">
                                                        <MapPin
                                                            size={17}
                                                            className="mt-0.5 shrink-0 text-gray-400"
                                                        />

                                                        <span>
                                                            Adresse :{" "}
                                                            {demande.adresse_etablissement}
                                                        </span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {/* COORDONNÉES DU DONNEUR */}
                                        <div className="space-y-4">
                                            <h4 className="flex items-center gap-2 font-semibold text-[#17243A]">
                                                <Users
                                                    size={18}
                                                    className="text-[#8F1728]"
                                                />
                                                Coordonnées du donneur
                                            </h4>

                                            <div className="rounded-xl border border-gray-100 p-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-rose-50 text-[#8F1728]">
                                                        <UserRound size={23} />
                                                    </div>

                                                    <div className="min-w-0">
                                                        <p className="font-bold text-[#17243A]">
                                                            {donneur.prenom}{" "}
                                                            {donneur.nom}
                                                        </p>

                                                        <p className="mt-1 text-xs text-gray-500">
                                                            Donneur volontaire
                                                        </p>
                                                    </div>
                                                </div>

                                                <div className="mt-5 space-y-3">
                                                    {donneur.telephone ? (
                                                        <a
                                                            href={`tel:${donneur.telephone}`}
                                                            className="flex items-center gap-3 rounded-xl border border-gray-200 px-4 py-3 text-sm font-semibold text-gray-700 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700"
                                                        >
                                                            <Phone
                                                                size={18}
                                                                className="shrink-0 text-emerald-600"
                                                            />

                                                            <span>
                                                                {donneur.telephone}
                                                            </span>
                                                        </a>
                                                    ) : (
                                                        <div className="rounded-xl bg-gray-50 px-4 py-3 text-sm text-gray-400">
                                                            Téléphone non
                                                            renseigné
                                                        </div>
                                                    )}

                                                    {donneur.email ? (
                                                        <a
                                                            href={`mailto:${donneur.email}`}
                                                            className="flex items-center gap-3 rounded-xl border border-gray-200 px-4 py-3 text-sm font-semibold text-gray-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                                                        >
                                                            <Mail
                                                                size={18}
                                                                className="shrink-0 text-blue-600"
                                                            />

                                                            <span className="break-all">
                                                                {donneur.email}
                                                            </span>
                                                        </a>
                                                    ) : (
                                                        <div className="rounded-xl bg-gray-50 px-4 py-3 text-sm text-gray-400">
                                                            E-mail non
                                                            renseigné
                                                        </div>
                                                    )}
                                                </div>
                                            </div>

                                            {don.date_acceptation && (
                                                <p className="flex items-center gap-2 text-xs text-gray-400">
                                                    <Clock size={14} />
                                                    Proposition acceptée le{" "}
                                                    {don.date_acceptation}
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    {/* MESSAGE DU DONNEUR */}
                                    {don.message && (
                                        <div className="mx-5 mb-5 rounded-xl bg-gray-50 p-4 md:mx-6">
                                            <p className="text-xs font-semibold text-gray-500">
                                                Message du donneur
                                            </p>

                                            <p className="mt-2 whitespace-pre-line text-sm leading-6 text-gray-700">
                                                {don.message}
                                            </p>
                                        </div>
                                    )}

                                    {/* CONFIRMATIONS DU DON */}
                                    <div className="mx-5 mb-5 space-y-3 rounded-xl border border-gray-100 p-4 md:mx-6">
                                        <h4 className="font-semibold text-[#17243A]">
                                            Confirmation du don
                                        </h4>

                                        <div className="flex items-center gap-2 text-sm">
                                            {donConfirme ? (
                                                <CircleCheck
                                                    size={18}
                                                    className="shrink-0 text-emerald-600"
                                                />
                                            ) : (
                                                <Clock
                                                    size={18}
                                                    className="shrink-0 text-amber-500"
                                                />
                                            )}

                                            <span
                                                className={
                                                    donConfirme
                                                        ? "text-emerald-700"
                                                        : "text-gray-600"
                                                }
                                            >
                                                {donConfirme
                                                    ? "Le donneur a confirmé avoir effectué le don."
                                                    : "En attente de la confirmation du donneur."}
                                            </span>
                                        </div>

                                        <div className="flex items-center gap-2 text-sm">
                                            {receptionConfirmee ? (
                                                <CircleCheck
                                                    size={18}
                                                    className="shrink-0 text-emerald-600"
                                                />
                                            ) : (
                                                <Clock
                                                    size={18}
                                                    className="shrink-0 text-amber-500"
                                                />
                                            )}

                                            <span
                                                className={
                                                    receptionConfirmee
                                                        ? "text-emerald-700"
                                                        : "text-gray-600"
                                                }
                                            >
                                                {receptionConfirmee
                                                    ? "Vous avez confirmé la réception du don."
                                                    : "Votre confirmation de réception est en attente."}
                                            </span>
                                        </div>

                                        {donConfirme && receptionConfirmee && (
                                            <div className="rounded-lg bg-emerald-50 p-3 text-sm font-semibold text-emerald-700">
                                                <div className="flex items-center gap-2">
                                                    <CheckCircle2 size={18} />
                                                    Don terminé : les deux confirmations sont enregistrées.
                                                </div>
                                            </div>
                                        )}

                                        {!receptionConfirmee && (
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    confirmerReception(
                                                        demande.id,
                                                        don.reponse_id
                                                    )
                                                }
                                                disabled={
                                                    confirmationEnAttente ||
                                                    confirmationEnCours !== null
                                                }
                                                className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                                            >
                                                {confirmationEnAttente ? (
                                                    <>
                                                        <LoaderCircle
                                                            size={17}
                                                            className="animate-spin"
                                                        />
                                                        Confirmation en cours...
                                                    </>
                                                ) : (
                                                    <>
                                                        <CheckCircle2 size={17} />
                                                        Confirmer la réception du don
                                                    </>
                                                )}
                                            </button>
                                        )}
                                    </div>

                                    {/* PIED DE CARTE */}
                                    <div className="flex flex-col gap-3 border-t border-gray-100 bg-gray-50/70 px-5 py-4 sm:flex-row sm:items-center sm:justify-between md:px-6">
                                        <p className="text-xs leading-5 text-gray-500">
                                            Contactez le donneur pour convenir
                                            des modalités et de la date du don.
                                        </p>

                                        <Link
                                            href={`/demandeur/demandes/${demande.id}`}
                                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#8F1728] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#741322]"
                                        >
                                            Voir ma demande
                                            <ArrowRight size={16} />
                                        </Link>
                                    </div>
                                </article>
                            );
                        })}

                        {/* AUCUN DON */}
                        {dons.length === 0 && (
                            <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
                                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-50 text-[#8F1728]">
                                    <Handshake size={32} />
                                </div>

                                <h3 className="mt-5 font-bold text-[#17243A]">
                                    Aucun don à organiser
                                </h3>

                                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
                                    Les donneurs dont vous acceptez les
                                    propositions apparaîtront ici. Vous pourrez
                                    consulter leurs coordonnées et les contacter
                                    directement pour organiser le don.
                                </p>

                                <Link
                                    href="/demandeur/demandes"
                                    className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#8F1728] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#741322]"
                                >
                                    Consulter mes demandes
                                    <ArrowRight size={16} />
                                </Link>
                            </div>
                        )}
                    </div>
                </section>

                {/* INFORMATION */}
                <div className="flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4">
                    <AlertCircle
                        size={20}
                        className="mt-0.5 shrink-0 text-blue-600"
                    />

                    <p className="text-xs leading-5 text-blue-800">
                        Une proposition acceptée ne signifie pas que le don a
                        déjà été réalisé. Après avoir effectivement reçu le don,
                        confirmez sa réception. Le donneur doit également
                        confirmer la réalisation pour que la demande soit
                        marquée comme satisfaite.
                    </p>
                </div>
            </div>
        </DemandeurLayout>
    );
}
