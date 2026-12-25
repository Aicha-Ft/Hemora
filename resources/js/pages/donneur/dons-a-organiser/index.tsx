
import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    Handshake,
    Droplet,
    MapPin,
    CalendarDays,
    Phone,
    Mail,
    Building2,
    Clock3,
    ArrowLeft,
    CheckCircle2,
    ClipboardList,
    UserRound,
    MapPinned,
    AlertCircle,
    CircleCheck,
    LoaderCircle,
} from 'lucide-react';
import { useState } from 'react';
import DonneurLayout from '@/layouts/donneur/layout';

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

interface Demandeur {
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
    demandeur: Demandeur | null;
}

interface PageProps {
    dons: DonAOrganiser[];
    total: number;
    [key: string]: unknown;
}

const formaterDate = (date: string | null) => {
    if (!date) return 'Date non précisée';

    const [annee, mois, jour] = date.substring(0, 10).split('-').map(Number);

    return new Date(annee, mois - 1, jour).toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    });
};

export default function DonsAOrganiserDonneur() {
    const { dons = [], total = 0 } = usePage<PageProps>().props;
    const [confirmationEnCours, setConfirmationEnCours] = useState<number | null>(null);

    const confirmerDon = (reponseId: number) => {
        if (confirmationEnCours !== null) return;

        const confirmation = window.confirm(
            'Confirmez-vous avoir effectué le don de sang pour cette demande ?',
        );

        if (!confirmation) return;

        setConfirmationEnCours(reponseId);

        router.post(
            `/donneur/reponses/${reponseId}/confirmer-don`,
            {},
            {
                preserveScroll: true,
                onFinish: () => setConfirmationEnCours(null),
            },
        );
    };

    return (
        <DonneurLayout>
            <Head title="Dons à organiser - Hemora" />

            <div className="min-h-screen">
                <header className="border-b border-gray-100 bg-white px-6 py-7 lg:px-10">
                    <p className="text-sm font-semibold text-red-600">
                        Espace donneur
                    </p>

                    <h1 className="mt-1 text-2xl font-bold text-gray-900">
                        Dons à organiser
                    </h1>

                    <p className="mt-2 text-sm text-gray-500">
                        Retrouvez les demandeurs qui ont accepté votre proposition
                        et contactez-les pour organiser votre don.
                    </p>
                </header>

                <div className="space-y-7 px-6 py-8 lg:px-10">
                    {/* STATISTIQUES */}
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="rounded-2xl border border-gray-100 bg-white p-5">
                            <div className="flex items-center justify-between">
                                <p className="text-sm text-gray-500">
                                    Dons à organiser
                                </p>

                                <Handshake className="text-red-600" size={22} />
                            </div>

                            <p className="mt-3 text-3xl font-bold text-gray-900">
                                {String(total).padStart(2, '0')}
                            </p>

                            <p className="mt-1 text-xs text-gray-400">
                                Propositions acceptées
                            </p>
                        </div>

                        <div className="rounded-2xl border border-gray-100 bg-white p-5">
                            <div className="flex items-center justify-between">
                                <p className="text-sm text-gray-500">
                                    Statut des propositions
                                </p>

                                <CheckCircle2 className="text-green-600" size={22} />
                            </div>

                            <p className="mt-3 text-lg font-bold text-green-700">
                                Acceptées
                            </p>

                            <p className="mt-1 text-xs text-gray-400">
                                En attente de réalisation du don
                            </p>
                        </div>
                    </div>

                    {/* TITRE */}
                    <section>
                        <div className="mb-5">
                            <h2 className="text-lg font-bold text-gray-900">
                                Mes propositions acceptées
                            </h2>

                            <p className="mt-1 text-sm text-gray-500">
                                {total} demande(s) pour lesquelles vous pouvez
                                maintenant contacter le demandeur.
                            </p>
                        </div>

                        {/* LISTE */}
                        <div className="space-y-5">
                            {dons.map((don) => {
                                const demande = don.demande;
                                const demandeur = don.demandeur;

                                if (!demande || !demandeur) return null;

                                const groupeSanguin = `${demande.groupe_sanguin}${
                                    demande.rhesus === 'positif' ? '+' : '-'
                                }`;

                                const donConfirme = Boolean(don.don_confirme_par_donneur);
                                const receptionConfirmee = Boolean(don.don_confirme_par_demandeur);
                                const confirmationEnAttente = confirmationEnCours === don.reponse_id;

                                return (
                                    <article
                                        key={don.reponse_id}
                                        className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition hover:border-red-100 hover:shadow-md"
                                    >
                                        {/* EN-TÊTE */}
                                        <div className="flex flex-col gap-3 border-b border-gray-100 p-5 sm:flex-row sm:items-center sm:justify-between md:px-6">
                                            <div className="flex items-center gap-3">
                                                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
                                                    <Droplet size={25} />
                                                </div>

                                                <div>
                                                    <h3 className="font-bold text-gray-900">
                                                        Demande de sang #{demande.id}
                                                    </h3>

                                                    <p className="mt-1 text-xs text-gray-500">
                                                        Bénéficiaire : {demande.nom_beneficiaire}
                                                    </p>
                                                </div>
                                            </div>

                                            <span className="inline-flex w-fit items-center gap-2 rounded-full bg-green-50 px-3 py-2 text-xs font-semibold text-green-700">
                                                <CheckCircle2 size={15} />
                                                Proposition acceptée
                                            </span>
                                        </div>

                                        <div className="grid gap-6 p-5 md:grid-cols-2 md:p-6">
                                            {/* INFORMATIONS DEMANDE */}
                                            <div className="space-y-4">
                                                <h4 className="flex items-center gap-2 font-semibold text-gray-900">
                                                    <ClipboardList size={18} className="text-red-600" />
                                                    Informations du don
                                                </h4>

                                                <div className="rounded-xl bg-red-50 p-4">
                                                    <p className="text-xs font-medium text-red-600">
                                                        Groupe sanguin demandé
                                                    </p>

                                                    <p className="mt-1 text-2xl font-bold text-red-700">
                                                        {groupeSanguin}
                                                    </p>

                                                    <p className="mt-1 text-xs text-red-600">
                                                        {demande.quantite_poches} poche(s) demandée(s)
                                                    </p>
                                                </div>

                                                <div className="space-y-3 text-sm text-gray-600">
                                                    <div className="flex items-start gap-2">
                                                        <CalendarDays
                                                            size={17}
                                                            className="mt-0.5 shrink-0 text-gray-400"
                                                        />

                                                        <span>
                                                            Date du besoin :{' '}
                                                            <strong className="text-gray-800">
                                                                {formaterDate(demande.date_besoin)}
                                                            </strong>
                                                        </span>
                                                    </div>

                                                    <div className="flex items-start gap-2">
                                                        <MapPin
                                                            size={17}
                                                            className="mt-0.5 shrink-0 text-gray-400"
                                                        />

                                                        <span>
                                                            Ville :{' '}
                                                            <strong className="text-gray-800">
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
                                                            Établissement :{' '}
                                                            <strong className="text-gray-800">
                                                                {demande.nom_etablissement || 'Non précisé'}
                                                            </strong>
                                                        </span>
                                                    </div>

                                                    {demande.adresse_etablissement && (
                                                        <div className="flex items-start gap-2">
                                                            <MapPinned
                                                                size={17}
                                                                className="mt-0.5 shrink-0 text-gray-400"
                                                            />

                                                            <span>
                                                                Adresse : {demande.adresse_etablissement}
                                                            </span>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>

                                            {/* COORDONNÉES DEMANDEUR */}
                                            <div className="space-y-4">
                                                <h4 className="flex items-center gap-2 font-semibold text-gray-900">
                                                    <UserRound size={18} className="text-red-600" />
                                                    Contacter le demandeur
                                                </h4>

                                                <div className="rounded-xl border border-gray-100 p-4">
                                                    <p className="text-base font-bold text-gray-900">
                                                        {demandeur.prenom} {demandeur.nom}
                                                    </p>

                                                    <p className="mt-1 text-xs text-gray-500">
                                                        Demandeur de sang
                                                    </p>

                                                    <div className="mt-5 space-y-3">
                                                        {demandeur.telephone ? (
                                                            <a
                                                                href={`tel:${demandeur.telephone}`}
                                                                className="flex items-center gap-3 rounded-xl border border-gray-200 px-4 py-3 text-sm font-semibold text-gray-700 transition hover:border-green-300 hover:bg-green-50 hover:text-green-700"
                                                            >
                                                                <Phone size={18} className="text-green-600" />
                                                                <span>
                                                                    {demandeur.telephone}
                                                                </span>
                                                            </a>
                                                        ) : (
                                                            <div className="rounded-xl bg-gray-50 px-4 py-3 text-sm text-gray-400">
                                                                Téléphone non renseigné
                                                            </div>
                                                        )}

                                                        {demandeur.email ? (
                                                            <a
                                                                href={`mailto:${demandeur.email}`}
                                                                className="flex items-center gap-3 rounded-xl border border-gray-200 px-4 py-3 text-sm font-semibold text-gray-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                                                            >
                                                                <Mail size={18} className="shrink-0 text-blue-600" />
                                                                <span className="break-all">
                                                                    {demandeur.email}
                                                                </span>
                                                            </a>
                                                        ) : (
                                                            <div className="rounded-xl bg-gray-50 px-4 py-3 text-sm text-gray-400">
                                                                E-mail non renseigné
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>

                                                {don.date_acceptation && (
                                                    <p className="flex items-center gap-2 text-xs text-gray-400">
                                                        <Clock3 size={14} />
                                                        Acceptée le {don.date_acceptation}
                                                    </p>
                                                )}
                                            </div>
                                        </div>

                                        {/* MESSAGE DU DONNEUR */}
                                        {don.message && (
                                            <div className="mx-5 mb-5 rounded-xl bg-gray-50 p-4 md:mx-6">
                                                <p className="text-xs font-semibold text-gray-500">
                                                    Votre message initial
                                                </p>

                                                <p className="mt-2 whitespace-pre-line text-sm leading-6 text-gray-700">
                                                    {don.message}
                                                </p>
                                            </div>
                                        )}

                                        {/* CONFIRMATIONS DU DON */}
                                        <div className="mx-5 mb-5 space-y-3 rounded-xl border border-gray-100 p-4 md:mx-6">
                                            <h4 className="font-semibold text-gray-900">
                                                Confirmation du don
                                            </h4>

                                            <div className="flex items-center gap-2 text-sm">
                                                {donConfirme ? (
                                                    <CircleCheck size={18} className="shrink-0 text-green-600" />
                                                ) : (
                                                    <Clock3 size={18} className="shrink-0 text-amber-500" />
                                                )}

                                                <span className={donConfirme ? 'text-green-700' : 'text-gray-600'}>
                                                    {donConfirme
                                                        ? 'Vous avez confirmé avoir effectué le don.'
                                                        : 'Votre confirmation du don est en attente.'}
                                                </span>
                                            </div>

                                            <div className="flex items-center gap-2 text-sm">
                                                {receptionConfirmee ? (
                                                    <CircleCheck size={18} className="shrink-0 text-green-600" />
                                                ) : (
                                                    <Clock3 size={18} className="shrink-0 text-amber-500" />
                                                )}

                                                <span className={receptionConfirmee ? 'text-green-700' : 'text-gray-600'}>
                                                    {receptionConfirmee
                                                        ? 'Le demandeur a confirmé la réception du don.'
                                                        : 'En attente de la confirmation du demandeur.'}
                                                </span>
                                            </div>

                                            {donConfirme && receptionConfirmee && (
                                                <div className="rounded-lg bg-green-50 p-3 text-sm font-semibold text-green-700">
                                                    <div className="flex items-center gap-2">
                                                        <CheckCircle2 size={18} />
                                                        Don terminé : les deux confirmations sont enregistrées.
                                                    </div>
                                                </div>
                                            )}

                                            {!donConfirme && (
                                                <button
                                                    type="button"
                                                    onClick={() => confirmerDon(don.reponse_id)}
                                                    disabled={confirmationEnAttente || confirmationEnCours !== null}
                                                    className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-green-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                                                >
                                                    {confirmationEnAttente ? (
                                                        <>
                                                            <LoaderCircle size={17} className="animate-spin" />
                                                            Confirmation en cours...
                                                        </>
                                                    ) : (
                                                        <>
                                                            <CheckCircle2 size={17} />
                                                            Confirmer que j’ai effectué le don
                                                        </>
                                                    )}
                                                </button>
                                            )}
                                        </div>

                                        {/* PIED DE CARTE */}
                                        <div className="flex flex-col gap-3 border-t border-gray-100 bg-gray-50/70 px-5 py-4 sm:flex-row sm:items-center sm:justify-between md:px-6">
                                            <p className="text-xs leading-5 text-gray-500">
                                                Contactez le demandeur pour convenir
                                                des modalités du don.
                                            </p>

                                            <Link
                                                href={`/donneur/demandes/${demande.id}`}
                                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
                                            >
                                                Voir la demande
                                                <ArrowLeft
                                                    size={16}
                                                    className="rotate-180"
                                                />
                                            </Link>
                                        </div>
                                    </article>
                                );
                            })}

                            {/* AUCUN DON */}
                            {dons.length === 0 && (
                                <div className="rounded-2xl border border-dashed border-gray-200 bg-white px-6 py-16 text-center">
                                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-500">
                                        <Handshake size={32} />
                                    </div>

                                    <h3 className="mt-5 font-bold text-gray-900">
                                        Aucun don à organiser
                                    </h3>

                                    <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
                                        Les propositions que les demandeurs accepteront
                                        apparaîtront ici. Vous pourrez alors consulter
                                        leurs coordonnées et les contacter pour organiser
                                        le don.
                                    </p>

                                    <Link
                                        href="/donneur/demandes"
                                        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700"
                                    >
                                        Consulter les demandes
                                        <ArrowLeft size={16} className="rotate-180" />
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
                            Une proposition acceptée ne signifie pas que le don
                            a déjà été réalisé. Après le don, confirmez sa réalisation.
                            Le demandeur devra également confirmer la réception pour
                            que la demande soit marquée comme satisfaite.
                        </p>
                    </div>
                </div>
            </div>
        </DonneurLayout>
    );
}
