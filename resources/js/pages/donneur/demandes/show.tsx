
import { Head, Link, router } from "@inertiajs/react";
import {
    ArrowLeft,
    CalendarDays,
    Clock3,
    Droplet,
    HeartPulse,
    MapPin,
    Building2,
    AlertTriangle,
    CheckCircle2,
    XCircle,
    Ban,
    MapPinned,
    FileText,
    ClipboardList,
    Stethoscope,
    ShieldCheck,
    Printer,
    Copy,
    UserRound,
    Heart,
    LoaderCircle,
    CircleCheck,
} from "lucide-react";
import { useEffect, useState } from "react";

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
    created_at: string | null;
    deja_interesse: boolean;
}

interface MaReponse {
    id: number;
    statut: string;
    message: string | null;
    don_confirme_par_donneur: boolean;
    don_confirme_par_demandeur: boolean;
    date_confirmation_donneur: string | null;
    date_confirmation_demandeur: string | null;
}

interface Props {
    demande: Demande;
    ma_reponse: MaReponse | null;
}

const statuts: Record<
    string,
    {
        label: string;
        className: string;
        icon: typeof Clock3;
        dot: string;
    }
> = {
    en_attente: {
        label: "En attente",
        className: "bg-amber-50 text-amber-800 ring-amber-200/70",
        icon: Clock3,
        dot: "bg-amber-500",
    },
    en_cours: {
        label: "En cours",
        className: "bg-sky-50 text-sky-800 ring-sky-200/70",
        icon: HeartPulse,
        dot: "bg-sky-500",
    },
    satisfaite: {
        label: "Satisfaite",
        className: "bg-emerald-50 text-emerald-800 ring-emerald-200/70",
        icon: CheckCircle2,
        dot: "bg-emerald-500",
    },
    annulee: {
        label: "Annulée",
        className: "bg-gray-100 text-gray-700 ring-gray-200/70",
        icon: XCircle,
        dot: "bg-gray-400",
    },
    expiree: {
        label: "Expirée",
        className: "bg-[#FBEDEF] text-[#8F1728] ring-[#F1D9DD]",
        icon: Ban,
        dot: "bg-[#8F1728]",
    },
};

const urgences: Record<
    string,
    { label: string; className: string }
> = {
    faible: {
        label: "Faible",
        className: "bg-slate-100 text-slate-700",
    },
    moyen: {
        label: "Moyenne",
        className: "bg-amber-50 text-amber-700",
    },
    eleve: {
        label: "Élevée",
        className: "bg-orange-50 text-orange-700",
    },
    critique: {
        label: "Critique",
        className: "bg-[#8F1728] text-white",
    },
};

function formaterDate(date: string | null): string {
    if (!date) return "Non renseignée";

    const valeur = new Date(`${date.substring(0, 10)}T00:00:00`);

    if (Number.isNaN(valeur.getTime())) return date;

    return valeur.toLocaleDateString("fr-FR", {
        day: "numeric",
        month: "long",
        year: "numeric",
    });
}

function formaterDateCourte(date: string | null): string {
    if (!date) return "Date inconnue";

    const valeur = new Date(date);

    if (Number.isNaN(valeur.getTime())) return date;

    return valeur.toLocaleDateString("fr-FR", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });
}

function useEntree(delai = 80) {
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const timer = setTimeout(() => setVisible(true), delai);

        return () => clearTimeout(timer);
    }, [delai]);

    return visible;
}

export default function ShowDemande({
    demande,
    ma_reponse,
}: Props) {
    const statut = statuts[demande.statut] ?? {
        label: demande.statut,
        className: "bg-gray-100 text-gray-600 ring-gray-200/70",
        icon: Clock3,
        dot: "bg-gray-400",
    };

    const urgence = urgences[demande.niveau_urgence] ?? {
        label: demande.niveau_urgence,
        className: "bg-gray-100 text-gray-600",
    };

    const StatutIcon = statut.icon;

    const groupe = `${demande.groupe_sanguin}${
        demande.rhesus === "positif" ? "+" : "-"
    }`;

    const [copie, setCopie] = useState(false);
    const [confirmationEnCours, setConfirmationEnCours] = useState(false);

    const visible = useEntree(60);

    const donConfirmeParDonneur =
        ma_reponse?.don_confirme_par_donneur ?? false;

    const donConfirmeParDemandeur =
        ma_reponse?.don_confirme_par_demandeur ?? false;

    const donTermine =
        donConfirmeParDonneur && donConfirmeParDemandeur;

    const peutConfirmerDon =
        demande.statut === "en_cours" &&
        ma_reponse?.statut === "acceptee" &&
        !donConfirmeParDonneur &&
        !donTermine;

    const confirmerDon = () => {
        if (!ma_reponse || !peutConfirmerDon || confirmationEnCours) {
            return;
        }

        const confirme = window.confirm(
            "Confirmez-vous avoir réellement effectué le don de sang pour cette demande ?"
        );

        if (!confirme) return;

        setConfirmationEnCours(true);

        router.post(
            `/donneur/reponses/${ma_reponse.id}/confirmer-don`,
            {},
            {
                preserveScroll: true,
                onFinish: () => setConfirmationEnCours(false),
            }
        );
    };

    const copierReference = async () => {
        try {
            await navigator.clipboard.writeText(
                `HEMORA-${demande.id}`
            );

            setCopie(true);

            setTimeout(() => setCopie(false), 1800);
        } catch {
            /* Le navigateur peut bloquer l'accès au presse-papiers. */
        }
    };

    const etapes = [
        { cle: "en_attente", label: "Créée" },
        { cle: "en_cours", label: "En cours" },
        { cle: "satisfaite", label: "Satisfaite" },
    ];

    const indexStatut = etapes.findIndex(
        (etape) => etape.cle === demande.statut
    );

    const progression =
        demande.statut === "annulee" ||
        demande.statut === "expiree"
            ? 100
            : indexStatut === -1
              ? 33
              : ((indexStatut + 1) / etapes.length) * 100;

    return (
        <>
            <Head title={`Demande #${demande.id} - Hemora`} />

            <div className="min-h-screen w-full min-w-0 bg-[#F4F5F9]">
                <div className="mx-auto w-full min-w-0 max-w-6xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">

                    {/* EN-TÊTE */}
                    <header
                        className={`flex flex-col gap-4 transition-all duration-500 sm:flex-row sm:items-center sm:justify-between ${
                            visible
                                ? "translate-y-0 opacity-100"
                                : "translate-y-2 opacity-0"
                        }`}
                    >
                        <div className="min-w-0">
                            <Link
                                href="/donneur/demandes"
                                className="group mb-3 inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 transition hover:text-[#8F1728]"
                            >
                                <ArrowLeft
                                    size={15}
                                    className="transition-transform group-hover:-translate-x-0.5"
                                />
                                Retour aux demandes
                            </Link>

                            <div className="flex items-center gap-2">
                                <span className="flex h-2 w-2 rounded-full bg-[#8F1728]">
                                    <span className="h-2 w-2 animate-ping rounded-full bg-[#8F1728]/60" />
                                </span>

                                <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#8F1728]">
                                    Fiche de renseignement
                                </p>
                            </div>

                            <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[#17243A] sm:text-3xl">
                                Demande{" "}
                                <span className="text-[#8F1728]">
                                    #{demande.id}
                                </span>
                            </h1>

                            <p className="mt-1 text-sm text-gray-500">
                                Consultez les détails de cette demande de sang.
                            </p>

                            {demande.deja_interesse && (
                                <div className="mt-4 inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-700 shadow-sm">
                                    <CheckCircle2 size={17} />
                                    Vous êtes intéressé(e) par cette demande
                                </div>
                            )}
                        </div>

                        <div className="flex shrink-0 flex-wrap items-center gap-2">
                            <button
                                type="button"
                                onClick={copierReference}
                                className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-gray-700 transition hover:border-[#F1D9DD] hover:bg-[#FBEDEF] hover:text-[#8F1728] active:scale-[0.98]"
                            >
                                {copie ? (
                                    <>
                                        <CheckCircle2
                                            size={15}
                                            className="text-[#8F1728]"
                                        />
                                        Référence copiée
                                    </>
                                ) : (
                                    <>
                                        <Copy size={15} />
                                        HEMORA-{demande.id}
                                    </>
                                )}
                            </button>
                        </div>
                    </header>

                    {/* GRILLE PRINCIPALE */}
                    <div
                        className={`grid min-w-0 gap-6 transition-all duration-700 lg:grid-cols-3 ${
                            visible
                                ? "translate-y-0 opacity-100"
                                : "translate-y-4 opacity-0"
                        }`}
                    >
                        {/* COLONNE GAUCHE */}
                        <div className="min-w-0 space-y-6 lg:col-span-2">

                            {/* CARTE GROUPE SANGUIN */}
                            <section className="relative overflow-hidden rounded-3xl border border-[#F1D9DD] bg-gradient-to-br from-[#8F1728] via-[#741222] to-[#3E0D18] p-6 text-white shadow-xl shadow-[#8F1728]/20 sm:p-8">
                                <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/5 blur-2xl" />

                                <div className="pointer-events-none absolute -bottom-20 -left-10 h-48 w-48 rounded-full bg-white/5 blur-2xl" />

                                <Droplet
                                    size={220}
                                    strokeWidth={0.8}
                                    className="pointer-events-none absolute -bottom-12 -right-6 text-white/[0.06]"
                                />

                                <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center">
                                    <div className="relative flex h-32 w-32 shrink-0 items-center justify-center rounded-3xl border-2 border-white/25 bg-white/10 backdrop-blur-sm">
                                        <Droplet
                                            size={30}
                                            className="absolute top-3 text-white/80"
                                        />

                                        <span className="mt-6 text-5xl font-black tracking-tight">
                                            {groupe}
                                        </span>
                                    </div>

                                    <div className="min-w-0 flex-1">
                                        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-red-100/80">
                                            Groupe sanguin requis
                                        </p>

                                        <h2 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">
                                            {demande.groupe_sanguin}{" "}
                                            {demande.rhesus === "positif"
                                                ? "positif"
                                                : "négatif"}
                                        </h2>

                                        <p className="mt-2 max-w-md text-sm leading-relaxed text-red-100/80">
                                            {demande.quantite_poches} poche
                                            {demande.quantite_poches > 1
                                                ? "s"
                                                : ""}{" "}
                                            nécessaires pour{" "}
                                            <span className="font-semibold text-white">
                                                {demande.nom_beneficiaire}
                                            </span>
                                            , avant le{" "}
                                            <span className="font-semibold text-white">
                                                {formaterDate(
                                                    demande.date_besoin
                                                )}
                                            </span>
                                            .
                                        </p>

                                        <div className="mt-4 flex flex-wrap gap-2">
                                            <span
                                                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ring-1 backdrop-blur-sm ${statut.className}`}
                                            >
                                                <StatutIcon size={13} />
                                                {statut.label}
                                            </span>

                                            <span
                                                className={`rounded-full px-3 py-1.5 text-xs font-bold ${urgence.className}`}
                                            >
                                                Urgence · {urgence.label}
                                            </span>

                                            {demande.deja_interesse && (
                                                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1.5 text-xs font-bold text-emerald-800 ring-1 ring-emerald-200">
                                                    <CheckCircle2 size={13} />
                                                    Intérêt signalé
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* PROGRESSION */}
                                <div className="relative mt-7">
                                    <div className="flex items-center justify-between text-[11px] font-semibold text-red-100/70">
                                        <span>Progression</span>

                                        <span className="text-white">
                                            {Math.round(progression)}%
                                        </span>
                                    </div>

                                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                                        <div
                                            className="h-full rounded-full bg-gradient-to-r from-white to-red-200 transition-all duration-1000"
                                            style={{
                                                width: `${progression}%`,
                                            }}
                                        />
                                    </div>
                                </div>
                            </section>

                            {/* CONFIRMATION DU DON */}
                            {ma_reponse?.statut === "acceptee" &&
                                demande.statut === "en_cours" && (
                                    <section className="overflow-hidden rounded-3xl border border-[#F1D9DD] bg-white shadow-sm">
                                        <div className="border-b border-gray-100 px-6 py-4 sm:px-8">
                                            <div className="flex items-center gap-2">
                                                <Heart
                                                    size={19}
                                                    className="text-[#8F1728]"
                                                />

                                                <h2 className="text-sm font-bold text-[#17243A]">
                                                    Suivi et confirmation du don
                                                </h2>
                                            </div>

                                            <p className="mt-1 text-xs text-gray-500">
                                                Suivez les confirmations nécessaires pour terminer cette demande.
                                            </p>
                                        </div>

                                        <div className="space-y-4 p-6 sm:p-8">
                                            {donTermine ? (
                                                <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
                                                    <div className="flex items-center gap-3">
                                                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                                                            <CheckCircle2 size={23} />
                                                        </div>

                                                        <div>
                                                            <p className="text-sm font-extrabold text-emerald-800">
                                                                Don terminé
                                                            </p>

                                                            <p className="mt-1 text-xs leading-relaxed text-emerald-700">
                                                                Le donneur et le demandeur ont confirmé le don et sa réception.
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>
                                            ) : (
                                                <>
                                                    <div className="grid gap-3 sm:grid-cols-2">
                                                        <div className="rounded-2xl border border-gray-100 bg-gray-50/70 p-4">
                                                            <div className="flex items-center gap-2">
                                                                {donConfirmeParDonneur ? (
                                                                    <CheckCircle2
                                                                        size={18}
                                                                        className="text-emerald-600"
                                                                    />
                                                                ) : (
                                                                    <Clock3
                                                                        size={18}
                                                                        className="text-amber-500"
                                                                    />
                                                                )}

                                                                <p className="text-xs font-bold text-[#17243A]">
                                                                    Confirmation du donneur
                                                                </p>
                                                            </div>

                                                            <p
                                                                className={`mt-2 text-sm font-semibold ${
                                                                    donConfirmeParDonneur
                                                                        ? "text-emerald-700"
                                                                        : "text-amber-700"
                                                                }`}
                                                            >
                                                                {donConfirmeParDonneur
                                                                    ? "Don effectué et confirmé"
                                                                    : "En attente de confirmation"}
                                                            </p>
                                                        </div>

                                                        <div className="rounded-2xl border border-gray-100 bg-gray-50/70 p-4">
                                                            <div className="flex items-center gap-2">
                                                                {donConfirmeParDemandeur ? (
                                                                    <CheckCircle2
                                                                        size={18}
                                                                        className="text-emerald-600"
                                                                    />
                                                                ) : (
                                                                    <Clock3
                                                                        size={18}
                                                                        className="text-amber-500"
                                                                    />
                                                                )}

                                                                <p className="text-xs font-bold text-[#17243A]">
                                                                    Confirmation du demandeur
                                                                </p>
                                                            </div>

                                                            <p
                                                                className={`mt-2 text-sm font-semibold ${
                                                                    donConfirmeParDemandeur
                                                                        ? "text-emerald-700"
                                                                        : "text-amber-700"
                                                                }`}
                                                            >
                                                                {donConfirmeParDemandeur
                                                                    ? "Réception confirmée"
                                                                    : "En attente de confirmation"}
                                                            </p>
                                                        </div>
                                                    </div>

                                                    {peutConfirmerDon && (
                                                        <div className="rounded-2xl border border-[#F1D9DD] bg-[#FFF8F9] p-5">
                                                            <div className="flex items-start gap-3">
                                                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FBEDEF] text-[#8F1728]">
                                                                    <HeartPulse size={20} />
                                                                </div>

                                                                <div className="min-w-0 flex-1">
                                                                    <h3 className="text-sm font-bold text-[#17243A]">
                                                                        Avez-vous effectué le don ?
                                                                    </h3>

                                                                    <p className="mt-1 text-xs leading-relaxed text-gray-600">
                                                                        Après avoir réellement effectué le don, confirmez-le ici. Le demandeur sera ensuite invité à confirmer la réception.
                                                                    </p>
                                                                </div>
                                                            </div>

                                                            <button
                                                                type="button"
                                                                onClick={confirmerDon}
                                                                disabled={confirmationEnCours}
                                                                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#8F1728] px-5 py-3 text-sm font-bold text-white shadow-lg shadow-[#8F1728]/15 transition hover:bg-[#741222] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                                                            >
                                                                {confirmationEnCours ? (
                                                                    <>
                                                                        <LoaderCircle
                                                                            size={17}
                                                                            className="animate-spin"
                                                                        />
                                                                        Confirmation en cours...
                                                                    </>
                                                                ) : (
                                                                    <>
                                                                        <CircleCheck size={17} />
                                                                        Confirmer que j’ai effectué le don
                                                                    </>
                                                                )}
                                                            </button>
                                                        </div>
                                                    )}

                                                    {donConfirmeParDonneur &&
                                                        !donConfirmeParDemandeur && (
                                                            <div className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
                                                                <CheckCircle2
                                                                    size={19}
                                                                    className="mt-0.5 shrink-0 text-emerald-600"
                                                                />

                                                                <p className="text-xs leading-relaxed text-emerald-800">
                                                                    Votre confirmation est enregistrée. Le demandeur doit maintenant confirmer la réception du don.
                                                                </p>
                                                            </div>
                                                        )}

                                                    {!donConfirmeParDonneur &&
                                                        donConfirmeParDemandeur && (
                                                            <div className="flex items-start gap-3 rounded-2xl border border-sky-200 bg-sky-50 p-4">
                                                                <CheckCircle2
                                                                    size={19}
                                                                    className="mt-0.5 shrink-0 text-sky-600"
                                                                />

                                                                <p className="text-xs leading-relaxed text-sky-800">
                                                                    Le demandeur a confirmé la réception. Confirmez également le don après l’avoir effectué pour terminer la demande.
                                                                </p>
                                                            </div>
                                                        )}
                                                </>
                                            )}
                                        </div>
                                    </section>
                                )}

                            {/* FICHE DE RENSEIGNEMENT */}
                            <section className="overflow-hidden rounded-3xl border border-gray-200/70 bg-white shadow-sm">
                                <div className="border-b border-gray-100 px-6 py-4 sm:px-8">
                                    <div className="flex items-center gap-2">
                                        <ClipboardList
                                            size={18}
                                            className="text-[#8F1728]"
                                        />

                                        <h2 className="text-sm font-bold text-[#17243A]">
                                            Fiche de renseignement
                                        </h2>
                                    </div>

                                    <p className="mt-1 text-xs text-gray-500">
                                        Informations relatives au besoin de don.
                                    </p>
                                </div>

                                <div className="p-6 sm:p-8">
                                    <div className="animate-[fadeIn_0.4s_ease] space-y-8">

                                        {/* BÉNÉFICIAIRE */}
                                        <div>
                                            <GroupTitre
                                                icone={UserRound}
                                                titre="Bénéficiaire"
                                                sousTitre="Personne concernée par la demande."
                                            />

                                            <div className="mt-4 rounded-2xl border border-gray-100 bg-gray-50/60 p-5">
                                                <div className="flex items-center gap-3">
                                                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#FBEDEF] text-[#8F1728]">
                                                        <UserRound size={20} />
                                                    </div>

                                                    <div className="min-w-0">
                                                        <p className="truncate text-base font-extrabold text-[#17243A]">
                                                            {demande.nom_beneficiaire}
                                                        </p>

                                                        <p className="mt-0.5 text-xs text-gray-500">
                                                            Demande créée le{" "}
                                                            {formaterDateCourte(
                                                                demande.created_at
                                                            )}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* INFORMATIONS MÉDICALES */}
                                        <div>
                                            <GroupTitre
                                                icone={Stethoscope}
                                                titre="Informations médicales"
                                                sousTitre="Données cliniques de la demande."
                                            />

                                            <div className="mt-4 grid gap-3 sm:grid-cols-3">
                                                <LigneFiche
                                                    icone={Droplet}
                                                    label="Groupe sanguin"
                                                    valeur={groupe}
                                                    accent
                                                />

                                                <LigneFiche
                                                    icone={HeartPulse}
                                                    label="Quantité"
                                                    valeur={`${demande.quantite_poches} poche${
                                                        demande.quantite_poches > 1
                                                            ? "s"
                                                            : ""
                                                    }`}
                                                    accent
                                                />

                                                <LigneFiche
                                                    icone={CalendarDays}
                                                    label="Date du besoin"
                                                    valeur={formaterDate(
                                                        demande.date_besoin
                                                    )}
                                                    accent
                                                />
                                            </div>
                                        </div>

                                        {/* LIEU */}
                                        <div>
                                            <GroupTitre
                                                icone={Building2}
                                                titre="Lieu de prise en charge"
                                                sousTitre="Établissement et adresse du don."
                                            />

                                            <div className="mt-4 overflow-hidden rounded-2xl border border-gray-100">
                                                <div className="grid sm:grid-cols-2">
                                                    <div className="border-b border-gray-100 p-4 sm:border-b-0 sm:border-r">
                                                        <LigneFiche
                                                            icone={Building2}
                                                            label="Établissement"
                                                            valeur={
                                                                demande.nom_etablissement ||
                                                                "Non renseigné"
                                                            }
                                                            compact
                                                        />
                                                    </div>

                                                    <div className="p-4">
                                                        <LigneFiche
                                                            icone={MapPin}
                                                            label="Ville"
                                                            valeur={demande.ville}
                                                            compact
                                                        />
                                                    </div>
                                                </div>

                                                <div className="border-t border-gray-100 bg-gray-50/60 p-4">
                                                    <LigneFiche
                                                        icone={MapPinned}
                                                        label="Adresse"
                                                        valeur={
                                                            demande.adresse_etablissement
                                                        }
                                                        compact
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        {/* DESCRIPTION */}
                                        {demande.description && (
                                            <div>
                                                <GroupTitre
                                                    icone={FileText}
                                                    titre="Description complémentaire"
                                                    sousTitre="Informations supplémentaires."
                                                />

                                                <div className="mt-4 rounded-2xl border border-gray-100 bg-gray-50/70 p-5">
                                                    <p className="whitespace-pre-line text-sm leading-7 text-gray-700">
                                                        {demande.description}
                                                    </p>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* PIED DE FICHE */}
                                <div className="flex flex-col items-start justify-between gap-3 border-t border-gray-100 bg-gray-50/50 px-6 py-4 text-xs text-gray-500 sm:flex-row sm:items-center sm:px-8">
                                    <div className="inline-flex items-center gap-2">
                                        <ShieldCheck
                                            size={14}
                                            className="text-[#8F1728]"
                                        />

                                        Fiche générée par Hemora · données protégées
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => window.print()}
                                        className="inline-flex items-center gap-1.5 font-semibold text-gray-600 transition hover:text-[#8F1728]"
                                    >
                                        <Printer size={13} />
                                        Imprimer la fiche
                                    </button>
                                </div>
                            </section>
                        </div>

                        {/* COLONNE DROITE */}
                        <aside className="min-w-0 space-y-6">

                            {/* RÉSUMÉ DE LA DEMANDE */}
                            <section className="rounded-3xl border border-[#F1D9DD] bg-white p-6 shadow-sm">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FBEDEF] text-[#8F1728]">
                                        <ClipboardList size={20} />
                                    </div>

                                    <div>
                                        <h3 className="text-base font-bold text-[#17243A]">
                                            Résumé de la demande
                                        </h3>

                                        <p className="text-xs text-gray-500">
                                            Référence HEMORA-{demande.id}
                                        </p>
                                    </div>
                                </div>

                                <div className="mt-5 space-y-4">
                                    <div className="flex items-center justify-between gap-3 border-b border-gray-100 pb-3">
                                        <span className="text-xs text-gray-500">
                                            Statut
                                        </span>

                                        <span
                                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ring-1 ${statut.className}`}
                                        >
                                            <StatutIcon size={12} />
                                            {statut.label}
                                        </span>
                                    </div>

                                    <div className="flex items-center justify-between gap-3 border-b border-gray-100 pb-3">
                                        <span className="text-xs text-gray-500">
                                            Votre intérêt
                                        </span>

                                        {demande.deja_interesse ? (
                                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200">
                                                <CheckCircle2 size={12} />
                                                Signalé
                                            </span>
                                        ) : (
                                            <span className="text-xs font-medium text-gray-400">
                                                Non signalé
                                            </span>
                                        )}
                                    </div>

                                    <div className="flex items-center justify-between gap-3 border-b border-gray-100 pb-3">
                                        <span className="text-xs text-gray-500">
                                            Urgence
                                        </span>

                                        <span
                                            className={`rounded-full px-2.5 py-1 text-xs font-bold ${urgence.className}`}
                                        >
                                            {urgence.label}
                                        </span>
                                    </div>

                                    <div className="flex items-center justify-between gap-3 border-b border-gray-100 pb-3">
                                        <span className="text-xs text-gray-500">
                                            Groupe sanguin
                                        </span>

                                        <span className="text-sm font-extrabold text-[#8F1728]">
                                            {groupe}
                                        </span>
                                    </div>

                                    <div className="flex items-center justify-between gap-3 border-b border-gray-100 pb-3">
                                        <span className="text-xs text-gray-500">
                                            Poches demandées
                                        </span>

                                        <span className="text-sm font-bold text-[#17243A]">
                                            {demande.quantite_poches}
                                        </span>
                                    </div>

                                    <div className="flex items-center justify-between gap-3">
                                        <span className="text-xs text-gray-500">
                                            Ville
                                        </span>

                                        <span className="text-sm font-bold text-[#17243A]">
                                            {demande.ville}
                                        </span>
                                    </div>
                                </div>
                            </section>

                            {/* RAPPEL IMPORTANT */}
                            <div className="flex items-start gap-3 rounded-2xl border border-amber-200/70 bg-amber-50/70 p-5">
                                <AlertTriangle
                                    size={19}
                                    className="mt-0.5 shrink-0 text-amber-600"
                                />

                                <div>
                                    <p className="text-sm font-semibold text-amber-900">
                                        Information importante
                                    </p>

                                    <p className="mt-1 text-xs leading-relaxed text-amber-800">
                                        Les informations de cette fiche sont
                                        fournies par le demandeur. Avant tout
                                        don, assurez-vous de respecter les
                                        consignes de l'établissement de santé.
                                    </p>
                                </div>
                            </div>

                            {/* INFORMATION DONNEUR */}
                            <div className="rounded-2xl border border-[#F1D9DD] bg-gradient-to-br from-[#FFF8F9] to-white p-5">
                                <div className="flex items-center gap-2">
                                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#FBEDEF] text-[#8F1728]">
                                        <HeartPulse size={17} />
                                    </div>

                                    <h3 className="text-sm font-bold text-[#17243A]">
                                        Votre engagement compte
                                    </h3>
                                </div>

                                <p className="mt-3 text-xs leading-relaxed text-gray-600">
                                    Chaque don de sang peut contribuer à
                                    sauver des vies. Consultez les
                                    informations de la demande et rapprochez-vous
                                    de l'établissement concerné pour les
                                    modalités du don.
                                </p>
                            </div>
                        </aside>
                    </div>

                    {/* RETOUR */}
                    <div className="flex justify-start">
                        <Link
                            href="/donneur/demandes"
                            className="group inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-700 transition hover:border-[#F1D9DD] hover:bg-[#FBEDEF] hover:text-[#8F1728] active:scale-[0.98]"
                        >
                            <ArrowLeft
                                size={17}
                                className="transition-transform group-hover:-translate-x-0.5"
                            />

                            Retour aux demandes
                        </Link>
                    </div>
                </div>
            </div>

            <style>{`
                @keyframes fadeIn {
                    from {
                        opacity: 0;
                        transform: translateY(6px);
                    }

                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }

                @media print {
                    body {
                        background: white !important;
                    }

                    button,
                    a {
                        print-color-adjust: exact;
                    }
                }
            `}</style>
        </>
    );
}

/* ========== SOUS-COMPOSANTS ========== */

function GroupTitre({
    icone: Icone,
    titre,
    sousTitre,
}: {
    icone: typeof Stethoscope;
    titre: string;
    sousTitre: string;
}) {
    return (
        <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#FBEDEF] text-[#8F1728]">
                <Icone size={17} />
            </div>

            <div>
                <h3 className="text-sm font-bold text-[#17243A]">
                    {titre}
                </h3>

                <p className="text-[11px] text-gray-500">
                    {sousTitre}
                </p>
            </div>
        </div>
    );
}

function LigneFiche({
    icone: Icone,
    label,
    valeur,
    accent = false,
    compact = false,
}: {
    icone: typeof Droplet;
    label: string;
    valeur: string;
    accent?: boolean;
    compact?: boolean;
}) {
    return (
        <div
            className={`flex items-start gap-3 ${
                compact
                    ? ""
                    : accent
                      ? "rounded-xl border border-gray-100 bg-white p-4 transition hover:-translate-y-0.5 hover:border-[#F1D9DD] hover:shadow-sm"
                      : "rounded-xl border border-gray-100 bg-white p-4"
            }`}
        >
            <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                    accent
                        ? "bg-[#FBEDEF] text-[#8F1728]"
                        : "bg-gray-100 text-gray-600"
                }`}
            >
                <Icone size={16} />
            </div>

            <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">
                    {label}
                </p>

                <p className="mt-0.5 break-words text-sm font-bold text-[#17243A]">
                    {valeur || "Non renseigné"}
                </p>
            </div>
        </div>
    );
}
