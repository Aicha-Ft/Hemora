
import { classementDonneurs } from "@/actions/App/Http/Controllers/Demandeur/DemandeSangController";
import { Head, Link, router, useHttp } from "@inertiajs/react";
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
    Users,
    ShieldCheck,
    Printer,
    Copy,
    MessageCircle,
    UserRound,
    CircleCheck,
    LoaderCircle,
} from "lucide-react";
import { useEffect, useState } from "react";

interface ReponseDon {
    id: number;
    message: string | null;
    statut: string;
    created_at: string | null;
    don_confirme_par_donneur: boolean;
    don_confirme_par_demandeur: boolean;
    date_confirmation_donneur: string | null;
    date_confirmation_demandeur: string | null;
    donneur: {
        id: number;
        nom: string;
        prenom: string;
        email: string;
        telephone: string | null;
    } | null;
}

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
    reponses_dons: ReponseDon[];
    created_at: string | null;
}

interface Props {
    demande: Demande;
}

interface DonneurRecommande {
    score: number;
    raison: string;
}

interface ClassementDonneurs {
    mode: "ia" | "classique";
    total: number;
    donneurs: DonneurRecommande[];
}

const statuts: Record<
    string,
    { label: string; className: string; icon: typeof Clock3; dot: string }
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

const urgences: Record<string, { label: string; className: string }> = {
    faible: { label: "Faible", className: "bg-slate-100 text-slate-700" },
    moyen: { label: "Moyenne", className: "bg-amber-50 text-amber-700" },
    eleve: { label: "Élevée", className: "bg-orange-50 text-orange-700" },
    critique: { label: "Critique", className: "bg-[#8F1728] text-white" },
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
    const v = new Date(date);
    if (Number.isNaN(v.getTime())) return date;
    return v.toLocaleDateString("fr-FR", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });
}

function useEntree(delai = 80) {
    const [visible, setVisible] = useState(false);
    useEffect(() => {
        const t = setTimeout(() => setVisible(true), delai);
        return () => clearTimeout(t);
    }, [delai]);
    return visible;
}

export default function ShowDemande({ demande }: Props) {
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
    const groupe = `${demande.groupe_sanguin}${demande.rhesus === "positif" ? "+" : "-"}`;

    const [onglet, setOnglet] = useState<"fiche" | "reponses">("fiche");
    const [copie, setCopie] = useState(false);
    const [reponseEnCours, setReponseEnCours] = useState<number | null>(null);
    const [confirmationEnCours, setConfirmationEnCours] = useState<number | null>(null);
    const [classementTermine, setClassementTermine] = useState(false);
    const [classementIndisponible, setClassementIndisponible] = useState(false);
    const {
        get: chargerClassement,
        response: classement,
        cancel: annulerChargementClassement,
    } = useHttp<Record<string, string>, ClassementDonneurs>({});
    const visible = useEntree(60);

    useEffect(() => {
        let actif = true;

        setClassementTermine(false);
        setClassementIndisponible(false);

        void chargerClassement(classementDonneurs.url({ demande: demande.id }), {
            onError: () => {
                if (actif) setClassementIndisponible(true);
            },
            onHttpException: () => {
                if (actif) setClassementIndisponible(true);
            },
            onNetworkError: () => {
                if (actif) setClassementIndisponible(true);
            },
            onFinish: () => {
                if (actif) setClassementTermine(true);
            },
        }).catch(() => {
            if (actif) setClassementIndisponible(true);
        });

        return () => {
            actif = false;
            annulerChargementClassement();
        };
    }, [demande.id, chargerClassement, annulerChargementClassement]);

    const annulerDemande = () => {
        if (
            window.confirm(
                "Voulez-vous vraiment annuler cette demande de sang ?"
            )
        ) {
            router.delete(`/demandeur/demandes/${demande.id}`);
        }
    };

    const traiterReponse = (
        reponse: ReponseDon,
        action: "accepter" | "refuser"
    ) => {
        const nomDonneur = reponse.donneur
            ? `${reponse.donneur.prenom} ${reponse.donneur.nom}`
            : "ce donneur";

        const confirmation =
            action === "accepter"
                ? `Accepter la proposition de ${nomDonneur} ? Les autres réponses resteront en attente.`
                : `Refuser la proposition de ${nomDonneur} ?`;

        if (!window.confirm(confirmation)) {
            return;
        }

        setReponseEnCours(reponse.id);

        router.patch(
            `/demandeur/demandes/${demande.id}/reponses/${reponse.id}/${action}`,
            {},
            {
                onFinish: () => setReponseEnCours(null),
            }
        );
    };

    const confirmerReception = (reponse: ReponseDon) => {
        if (confirmationEnCours !== null) return;

        const nomDonneur = reponse.donneur
            ? `${reponse.donneur.prenom} ${reponse.donneur.nom}`
            : "ce donneur";

        if (
            !window.confirm(
                `Confirmez-vous avoir effectivement reçu le don de ${nomDonneur} ?`
            )
        ) {
            return;
        }

        setConfirmationEnCours(reponse.id);

        router.post(
            `/demandeur/demandes/${demande.id}/reponses/${reponse.id}/confirmer-reception`,
            {},
            {
                preserveScroll: true,
                onFinish: () => setConfirmationEnCours(null),
            }
        );
    };

    const demandeOuverte = ["en_attente", "en_cours"].includes(demande.statut);

    const statutReponse = (statutReponse: string) => {
        const valeurs: Record<string, { label: string; classe: string }> = {
            en_attente: {
                label: "En attente",
                classe: "bg-amber-50 text-amber-700 ring-amber-200",
            },
            acceptee: {
                label: "Acceptée",
                classe: "bg-emerald-50 text-emerald-700 ring-emerald-200",
            },
            refusee: {
                label: "Refusée",
                classe: "bg-rose-50 text-rose-700 ring-rose-200",
            },
            annulee: {
                label: "Annulée",
                classe: "bg-gray-100 text-gray-600 ring-gray-200",
            },
        };

        return valeurs[statutReponse] ?? {
            label: statutReponse,
            classe: "bg-gray-100 text-gray-600 ring-gray-200",
        };
    };

    const copierReference = async () => {
        try {
            await navigator.clipboard.writeText(`HEMORA-${demande.id}`);
            setCopie(true);
            setTimeout(() => setCopie(false), 1800);
        } catch {
            /* ignore */
        }
    };

    const etapes = [
        { cle: "en_attente", label: "Créée" },
        { cle: "en_cours", label: "En cours" },
        { cle: "satisfaite", label: "Satisfaite" },
    ];
    const indexStatut = etapes.findIndex((e) => e.cle === demande.statut);
    const progression =
        demande.statut === "annulee" || demande.statut === "expiree"
            ? 100
            : indexStatut === -1
              ? 33
              : ((indexStatut + 1) / etapes.length) * 100;

    return (
        <>
            <Head title={`Demande #${demande.id} - Hemora`} />

            <div className="min-h-screen w-full min-w-0 bg-[#F4F5F9]">
                <div className="mx-auto w-full min-w-0 max-w-6xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                    {/* ===== EN-TÊTE ===== */}
                    <header
                        className={`flex flex-col gap-4 transition-all duration-500 sm:flex-row sm:items-center sm:justify-between ${
                            visible
                                ? "translate-y-0 opacity-100"
                                : "translate-y-2 opacity-0"
                        }`}
                    >
                        <div className="min-w-0">
                            <Link
                                href="/demandeur/demandes"
                                className="group mb-3 inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 transition hover:text-[#8F1728]"
                            >
                                <ArrowLeft
                                    size={15}
                                    className="transition-transform group-hover:-translate-x-0.5"
                                />
                                Retour à mes demandes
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
                                Fiche détaillée de votre demande de sang.
                            </p>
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

                            {demande.statut === "en_attente" && (
                                <button
                                    type="button"
                                    onClick={annulerDemande}
                                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:border-[#F1D9DD] hover:bg-[#FBEDEF] hover:text-[#8F1728] active:scale-[0.98]"
                                >
                                    <XCircle size={17} />
                                    Annuler
                                </button>
                            )}
                        </div>
                    </header>

                    {/* ===== GRILLE PRINCIPALE ===== */}
                    <div
                        className={`grid min-w-0 gap-6 transition-all duration-700 lg:grid-cols-3 ${
                            visible
                                ? "translate-y-0 opacity-100"
                                : "translate-y-4 opacity-0"
                        }`}
                    >
                        {/* ===== COLONNE GAUCHE ===== */}
                        <div className="min-w-0 space-y-6 lg:col-span-2">
                            {/* CARTE GROUPE SANGUIN */}
                            <section className="relative overflow-hidden rounded-3xl border border-[#F1D9DD] bg-gradient-to-br from-[#8F1728] via-[#741222] to-[#3E0D18] p-6 text-white shadow-xl shadow-[#8F1728]/20 sm:p-8">
                                <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/5 blur-2xl" />
                                <div className="pointer-events-none absolute -bottom-20 -left-10 h-48 w-48 rounded-full bg-white/5 blur-2xl" />
                                <Droplet
                                    size={240}
                                    strokeWidth={0.7}
                                    className="pointer-events-none absolute -bottom-14 -right-8 text-white/[0.05]"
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
                                                {formaterDate(demande.date_besoin)}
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
                                        </div>
                                    </div>
                                </div>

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
                                            style={{ width: `${progression}%` }}
                                        />
                                    </div>
                                </div>
                            </section>

                            {/* FICHE DE RENSEIGNEMENT */}
                            <section className="overflow-hidden rounded-3xl border border-gray-200/70 bg-white shadow-sm">
                                <div className="flex border-b border-gray-100">
                                    <button
                                        type="button"
                                        onClick={() => setOnglet("fiche")}
                                        className={`relative flex-1 px-5 py-3.5 text-sm font-semibold transition sm:flex-none sm:px-6 ${
                                            onglet === "fiche"
                                                ? "text-[#8F1728]"
                                                : "text-gray-500 hover:text-gray-700"
                                        }`}
                                    >
                                        <span className="inline-flex items-center justify-center gap-2">
                                            <ClipboardList size={16} />
                                            Fiche de renseignement
                                        </span>
                                        {onglet === "fiche" && (
                                            <span className="absolute inset-x-4 bottom-0 h-0.5 rounded-t bg-[#8F1728]" />
                                        )}
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => setOnglet("reponses")}
                                        className={`relative flex-1 px-5 py-3.5 text-sm font-semibold transition sm:flex-none sm:px-6 ${
                                            onglet === "reponses"
                                                ? "text-[#8F1728]"
                                                : "text-gray-500 hover:text-gray-700"
                                        }`}
                                    >
                                        <span className="inline-flex items-center justify-center gap-2">
                                            <Users size={16} />
                                            Réponses
                                            <span
                                                className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                                                    onglet === "reponses"
                                                        ? "bg-[#FBEDEF] text-[#8F1728]"
                                                        : "bg-gray-100 text-gray-500"
                                                }`}
                                            >
                                                {demande.reponses_dons_count}
                                            </span>
                                        </span>
                                        {onglet === "reponses" && (
                                            <span className="absolute inset-x-4 bottom-0 h-0.5 rounded-t bg-[#8F1728]" />
                                        )}
                                    </button>
                                </div>

                                <div className="p-6 sm:p-8">
                                    {onglet === "fiche" ? (
                                        <div className="animate-[fadeIn_0.4s_ease] space-y-8">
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
                                                                Créée le{" "}
                                                                {formaterDateCourte(demande.created_at)}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                            <div>
                                                <GroupTitre
                                                    icone={Stethoscope}
                                                    titre="Informations médicales"
                                                    sousTitre="Données cliniques de la demande."
                                                />

                                                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                                                    <LigneFiche icone={Droplet} label="Groupe sanguin" valeur={groupe} accent />
                                                    <LigneFiche
                                                        icone={HeartPulse}
                                                        label="Quantité"
                                                        valeur={`${demande.quantite_poches} poche${demande.quantite_poches > 1 ? "s" : ""}`}
                                                        accent
                                                    />
                                                    <LigneFiche
                                                        icone={CalendarDays}
                                                        label="Date du besoin"
                                                        valeur={formaterDate(demande.date_besoin)}
                                                        accent
                                                    />
                                                </div>
                                            </div>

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
                                                                valeur={demande.nom_etablissement || "Non renseigné"}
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
                                                            valeur={demande.adresse_etablissement}
                                                            compact
                                                        />
                                                    </div>
                                                </div>
                                            </div>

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
                                    ) : (
                                        <div className="animate-[fadeIn_0.4s_ease] space-y-4">
                                            <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
                                                <div>
                                                    <h3 className="text-base font-extrabold text-[#17243A]">
                                                        Propositions des donneurs
                                                    </h3>
                                                    <p className="mt-1 text-xs text-gray-500">
                                                        Consultez chaque proposition et choisissez individuellement de l’accepter ou de la refuser.
                                                    </p>
                                                </div>
                                                <span className="text-xs font-bold text-[#8F1728]">
                                                    {demande.reponses_dons.length} réponse(s)
                                                </span>
                                            </div>

                                            {demande.reponses_dons.length === 0 ? (
                                                <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-[#F1D9DD] bg-gradient-to-br from-[#FFF8F9] to-white p-8 text-center">
                                                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#FBEDEF] text-[#8F1728]">
                                                        <MessageCircle size={27} />
                                                    </div>
                                                    <p className="text-sm font-bold text-[#17243A]">
                                                        Aucune réponse pour le moment
                                                    </p>
                                                    <p className="max-w-md text-xs leading-relaxed text-gray-500">
                                                        Votre demande reste visible auprès des donneurs compatibles. Les propositions apparaîtront ici.
                                                    </p>
                                                </div>
                                            ) : (
                                                demande.reponses_dons.map((reponse) => {
                                                    const donneur = reponse.donneur;
                                                    const badge = statutReponse(reponse.statut);
                                                    const estEnAttente = reponse.statut === "en_attente";
                                                    const estAcceptee = reponse.statut === "acceptee";
                                                    const traitement = reponseEnCours === reponse.id;
                                                    const confirmationEnAttente = confirmationEnCours === reponse.id;

                                                    const donConfirme = Boolean(reponse.don_confirme_par_donneur);
                                                    const receptionConfirmee = Boolean(reponse.don_confirme_par_demandeur);

                                                    return (
                                                        <article
                                                            key={reponse.id}
                                                            className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:border-[#F1D9DD] hover:shadow-md"
                                                        >
                                                            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                                                                <div className="flex min-w-0 items-start gap-3">
                                                                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FBEDEF] text-[#8F1728]">
                                                                        <UserRound size={20} />
                                                                    </div>
                                                                    <div className="min-w-0">
                                                                        <p className="break-words text-sm font-extrabold text-[#17243A]">
                                                                            {donneur
                                                                                ? `${donneur.prenom} ${donneur.nom}`
                                                                                : "Donneur indisponible"}
                                                                        </p>
                                                                        {donneur && (
                                                                            <div className="mt-1 space-y-0.5 text-xs text-gray-500">
                                                                                <p className="break-all">{donneur.email}</p>
                                                                                <p>{donneur.telephone || "Téléphone non renseigné"}</p>
                                                                            </div>
                                                                        )}
                                                                        <p className="mt-2 text-[11px] text-gray-400">
                                                                            Proposition envoyée le {reponse.created_at || "date inconnue"}
                                                                        </p>
                                                                    </div>
                                                                </div>

                                                                <span className={`inline-flex w-fit shrink-0 items-center rounded-full px-3 py-1.5 text-[11px] font-bold ring-1 ${badge.classe}`}>
                                                                    {badge.label}
                                                                </span>
                                                            </div>

                                                            {reponse.message && (
                                                                <div className="mt-4 rounded-xl border border-gray-100 bg-gray-50/70 p-4">
                                                                    <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                                                                        Message du donneur
                                                                    </p>
                                                                    <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-gray-700">
                                                                        {reponse.message}
                                                                    </p>
                                                                </div>
                                                            )}

                                                            {/* SUIVI DES CONFIRMATIONS */}
                                                            {estAcceptee && (
                                                                <div className="mt-4 space-y-3 rounded-xl border border-gray-100 bg-gray-50/70 p-4">
                                                                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#17243A]">
                                                                        Suivi de réalisation du don
                                                                    </h4>

                                                                    <div className="flex items-start gap-2 text-xs">
                                                                        {donConfirme ? (
                                                                            <CircleCheck size={17} className="mt-0.5 shrink-0 text-emerald-600" />
                                                                        ) : (
                                                                            <Clock3 size={17} className="mt-0.5 shrink-0 text-amber-500" />
                                                                        )}
                                                                        <span className={donConfirme ? "text-emerald-700" : "text-gray-600"}>
                                                                            {donConfirme
                                                                                ? "Le donneur a confirmé avoir effectué le don."
                                                                                : "En attente de la confirmation du donneur."}
                                                                        </span>
                                                                    </div>

                                                                    <div className="flex items-start gap-2 text-xs">
                                                                        {receptionConfirmee ? (
                                                                            <CircleCheck size={17} className="mt-0.5 shrink-0 text-emerald-600" />
                                                                        ) : (
                                                                            <Clock3 size={17} className="mt-0.5 shrink-0 text-amber-500" />
                                                                        )}
                                                                        <span className={receptionConfirmee ? "text-emerald-700" : "text-gray-600"}>
                                                                            {receptionConfirmee
                                                                                ? "Vous avez confirmé la réception du don."
                                                                                : "Votre confirmation de réception est en attente."}
                                                                        </span>
                                                                    </div>

                                                                    {donConfirme && receptionConfirmee && (
                                                                        <div className="rounded-lg bg-emerald-50 p-3 text-xs font-semibold text-emerald-700">
                                                                            <div className="flex items-center gap-2">
                                                                                <CheckCircle2 size={17} />
                                                                                Don terminé : les deux confirmations sont enregistrées.
                                                                            </div>
                                                                        </div>
                                                                    )}

                                                                    {!receptionConfirmee && demande.statut === "en_cours" && (
                                                                        <button
                                                                            type="button"
                                                                            disabled={confirmationEnCours !== null}
                                                                            onClick={() => confirmerReception(reponse)}
                                                                            className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                                                                        >
                                                                            {confirmationEnAttente ? (
                                                                                <>
                                                                                    <LoaderCircle size={15} className="animate-spin" />
                                                                                    Confirmation en cours...
                                                                                </>
                                                                            ) : (
                                                                                <>
                                                                                    <CheckCircle2 size={15} />
                                                                                    Confirmer la réception du don
                                                                                </>
                                                                            )}
                                                                        </button>
                                                                    )}
                                                                </div>
                                                            )}

                                                            {estEnAttente && demandeOuverte && (
                                                                <div className="mt-4 flex flex-col gap-2 border-t border-gray-100 pt-4 sm:flex-row sm:justify-end">
                                                                    <button
                                                                        type="button"
                                                                        disabled={reponseEnCours !== null}
                                                                        onClick={() => traiterReponse(reponse, "refuser")}
                                                                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-rose-200 bg-white px-4 py-2.5 text-xs font-bold text-rose-700 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50"
                                                                    >
                                                                        <XCircle size={15} />
                                                                        Refuser
                                                                    </button>
                                                                    <button
                                                                        type="button"
                                                                        disabled={reponseEnCours !== null}
                                                                        onClick={() => traiterReponse(reponse, "accepter")}
                                                                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#8F1728] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#741222] disabled:cursor-not-allowed disabled:opacity-50"
                                                                    >
                                                                        <CheckCircle2 size={15} />
                                                                        {traitement ? "Traitement..." : "Accepter"}
                                                                    </button>
                                                                </div>
                                                            )}

                                                            {estEnAttente && !demandeOuverte && (
                                                                <p className="mt-4 border-t border-gray-100 pt-3 text-xs text-gray-500">
                                                                    Cette demande n’est plus ouverte au traitement des réponses.
                                                                </p>
                                                            )}
                                                        </article>
                                                    );
                                                })
                                            )}
                                        </div>
                                    )}
                                </div>

                                {/* Pied de fiche */}
                                <div className="flex flex-col items-start justify-between gap-3 border-t border-gray-100 bg-gray-50/50 px-6 py-4 text-xs text-gray-500 sm:flex-row sm:items-center sm:px-8">
                                    <div className="inline-flex items-center gap-2">
                                        <ShieldCheck size={14} className="text-[#8F1728]" />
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

                        {/* ===== COLONNE DROITE ===== */}
                        <aside className="min-w-0 space-y-6">
                            <section
                                aria-labelledby="donneurs-recommandes-titre"
                                className="rounded-3xl border border-[#F1D9DD] bg-white p-6 shadow-sm"
                            >
                                <div className="flex items-start gap-3">
                                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FBEDEF] text-[#8F1728]">
                                        <MapPinned size={20} />
                                    </div>
                                    <div className="min-w-0">
                                        <h2
                                            id="donneurs-recommandes-titre"
                                            className="text-base font-bold text-[#17243A]"
                                        >
                                            Donneurs compatibles recommandés
                                        </h2>
                                        {classementTermine && !classementIndisponible && classement && (
                                            <span
                                                className={`mt-2 inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold ${
                                                    classement.mode === "ia"
                                                        ? "bg-violet-50 text-violet-700"
                                                        : "bg-gray-100 text-gray-700"
                                                }`}
                                            >
                                                {classement.mode === "ia"
                                                    ? "Classement par IA"
                                                    : "Classement classique"}
                                            </span>
                                        )}
                                    </div>
                                </div>

                                <p className="mt-4 text-xs leading-relaxed text-gray-500">
                                    Le score indique une pertinence géographique et technique, pas une
                                    probabilité de réussite médicale. La compatibilité ABO/Rh est vérifiée
                                    par Hemora.
                                </p>

                                {!classementTermine ? (
                                    <div
                                        className="mt-5 flex items-center gap-2 text-sm text-gray-500"
                                        role="status"
                                    >
                                        <LoaderCircle size={17} className="animate-spin" />
                                        Chargement du classement…
                                    </div>
                                ) : classementIndisponible ? (
                                    <p className="mt-5 rounded-xl bg-gray-50 p-4 text-sm text-gray-600" role="status">
                                        Le classement est temporairement indisponible. Veuillez réessayer plus tard.
                                    </p>
                                ) : classement?.donneurs.length ? (
                                    <div className="mt-5 space-y-3">
                                        {classement.donneurs.map((donneur, index) => (
                                            <article
                                                key={index}
                                                className="rounded-2xl border border-gray-100 bg-gray-50/60 p-4"
                                            >
                                                <div className="flex flex-wrap items-start justify-between gap-3">
                                                    <p className="font-bold text-[#17243A]">
                                                        Recommandation {index + 1}
                                                    </p>
                                                    <span className="rounded-full bg-[#FBEDEF] px-2.5 py-1 text-[11px] font-bold text-[#8F1728]">
                                                        Pertinence : {donneur.score}/100
                                                    </span>
                                                </div>
                                                <p className="mt-3 text-xs leading-relaxed text-gray-600">
                                                    {donneur.raison}
                                                </p>
                                            </article>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="mt-5 rounded-xl bg-gray-50 p-4 text-sm text-gray-600" role="status">
                                        Aucun donneur compatible n’est disponible actuellement.
                                    </p>
                                )}
                            </section>

                            <section className="rounded-3xl border border-[#F1D9DD] bg-white p-6 shadow-sm">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FBEDEF] text-[#8F1728]">
                                        <MessageCircle size={20} />
                                    </div>
                                    <div>
                                        <h3 className="text-base font-bold text-[#17243A]">
                                            Réponses des donneurs
                                        </h3>
                                        <p className="text-xs text-gray-500">
                                            Suivi en temps réel
                                        </p>
                                    </div>
                                </div>

                                <div className="mt-5 rounded-2xl border border-[#F1D9DD] bg-gradient-to-br from-[#FFF8F9] to-white p-5">
                                    <p className="text-4xl font-extrabold text-[#8F1728] tabular-nums">
                                        {demande.reponses_dons_count}
                                    </p>
                                    <p className="mt-1 text-sm font-semibold text-[#17243A]">
                                        {demande.reponses_dons_count > 1
                                            ? "donneurs ont répondu"
                                            : "donneur a répondu"}
                                    </p>
                                    <div className="mt-4 space-y-2 border-t border-[#F1D9DD] pt-4 text-xs">
                                        <div className="flex items-center justify-between gap-3">
                                            <span className="text-gray-500">En attente</span>
                                            <strong className="text-amber-700">
                                                {demande.reponses_dons.filter((r) => r.statut === "en_attente").length}
                                            </strong>
                                        </div>
                                        <div className="flex items-center justify-between gap-3">
                                            <span className="text-gray-500">Acceptées</span>
                                            <strong className="text-emerald-700">
                                                {demande.reponses_dons.filter((r) => r.statut === "acceptee").length}
                                            </strong>
                                        </div>
                                        <div className="flex items-center justify-between gap-3">
                                            <span className="text-gray-500">Refusées</span>
                                            <strong className="text-rose-700">
                                                {demande.reponses_dons.filter((r) => r.statut === "refusee").length}
                                            </strong>
                                        </div>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => setOnglet("reponses")}
                                        className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#8F1728] px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-[#8F1728]/25 transition hover:bg-[#741222] active:scale-[0.98]"
                                    >
                                        Consulter les réponses
                                    </button>
                                </div>
                            </section>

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
                                        Le statut peut évoluer selon les réponses et le traitement. En cas d'urgence, contactez directement l'établissement de santé. Ne confirmez la réception qu'après avoir effectivement reçu le don.
                                    </p>
                                </div>
                            </div>
                        </aside>
                    </div>

                    <div className="flex justify-start">
                        <Link
                            href="/demandeur/demandes"
                            className="group inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-700 transition hover:border-[#F1D9DD] hover:bg-[#FBEDEF] hover:text-[#8F1728] active:scale-[0.98]"
                        >
                            <ArrowLeft
                                size={17}
                                className="transition-transform group-hover:-translate-x-0.5"
                            />
                            Retour à mes demandes
                        </Link>
                    </div>
                </div>
            </div>

            <style>{`
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(6px); }
                    to { opacity: 1; transform: translateY(0); }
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
                <h3 className="text-sm font-bold text-[#17243A]">{titre}</h3>
                <p className="text-[11px] text-gray-500">{sousTitre}</p>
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
