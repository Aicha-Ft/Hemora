
import { Head, router, useForm } from '@inertiajs/react';
import {
    ArrowLeft,
    Droplet,
    UserRound,
    Mail,
    Phone,
    MapPin,
    CalendarDays,
    Building2,
    FileText,
    CheckCircle2,
    Clock,
    XCircle,
    AlertCircle,
    Save,
    Loader2,
    MessageSquare,
    ShieldCheck,
} from 'lucide-react';

import AdministrateurLayout from '@/layouts/administrateur/layout';

type Utilisateur = {
    id: number;
    nom: string;
    prenom: string;
    email: string;
    telephone?: string | null;
};

type ProfilDonneur = {
    groupe_sanguin?: string;
    rhesus?: string;
    ville?: string;
    gouvernorat?: string;
};

type Donneur = Utilisateur & {
    profil_donneur?: ProfilDonneur | null;
    profilDonneur?: ProfilDonneur | null;
};

type ReponseDon = {
    id: number;
    message?: string | null;
    statut: string;
    don_confirme_par_donneur: boolean;
    don_confirme_par_demandeur: boolean;
    date_confirmation_donneur?: string | null;
    date_confirmation_demandeur?: string | null;
    created_at: string;
    donneur?: Donneur | null;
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
    adresse_etablissement?: string | null;
    nom_etablissement?: string | null;
    description?: string | null;
    statut: string;
    created_at: string;
    demandeur?: Utilisateur | null;
    reponses_dons?: ReponseDon[];
    reponsesDons?: ReponseDon[];
};

type Props = {
    demande: Demande;
};

const statuts: Record<string, { label: string; color: string }> = {
    en_attente: {
        label: 'En attente',
        color: 'bg-amber-50 text-amber-700 border-amber-200',
    },
    en_cours: {
        label: 'En cours',
        color: 'bg-blue-50 text-blue-700 border-blue-200',
    },
    satisfaite: {
        label: 'Satisfaite',
        color: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    },
    annulee: {
        label: 'Annulée',
        color: 'bg-red-50 text-red-700 border-red-200',
    },
    expiree: {
        label: 'Expirée',
        color: 'bg-gray-100 text-gray-600 border-gray-200',
    },
};

const statutsReponse: Record<string, string> = {
    en_attente: 'En attente',
    acceptee: 'Acceptée',
    refusee: 'Refusée',
    annulee: 'Annulée',
};

function Badge({
    value,
    configuration,
}: {
    value: string;
    configuration: Record<string, { label: string; color: string }>;
}) {
    const item = configuration[value] ?? {
        label: value,
        color: 'bg-gray-100 text-gray-600 border-gray-200',
    };

    return (
        <span
            className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${item.color}`}
        >
            {item.label}
        </span>
    );
}

function InfoItem({
    icon: Icon,
    label,
    value,
}: {
    icon: React.ElementType;
    label: string;
    value?: string | number | null;
}) {
    return (
        <div className="flex items-start gap-3">
            <div className="rounded-lg bg-red-50 p-2 text-red-600">
                <Icon size={18} />
            </div>
            <div className="min-w-0">
                <p className="text-xs font-medium text-gray-500">{label}</p>
                <p className="mt-1 break-words text-sm font-semibold text-gray-900">
                    {value || 'Non renseigné'}
                </p>
            </div>
        </div>
    );
}

function formatDate(date?: string | null) {
    if (!date) return 'Non renseignée';

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) return date;

    return parsed.toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
    });
}

export default function Show({ demande }: Props) {
    const reponses = demande.reponses_dons ?? demande.reponsesDons ?? [];

    const { data, setData, patch, processing, errors } = useForm({
        statut: demande.statut,
    });

    const enregistrerStatut = (event: React.FormEvent) => {
        event.preventDefault();

        patch(`/administrateur/demandes/${demande.id}/statut`, {
            preserveScroll: true,
        });
    };

    const donneurAvecConfirmation = reponses.filter(
        (reponse) => reponse.statut === 'acceptee',
    );

    return (
        <AdministrateurLayout>
            <Head title={`Demande #${demande.id} - Hemora`} />

            <div className="space-y-7">
                {/* En-tête */}
                <div>
                    <button
                        type="button"
                        onClick={() =>
                            router.get('/administrateur/demandes')
                        }
                        className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-gray-500 transition hover:text-red-600"
                    >
                        <ArrowLeft size={18} />
                        Retour aux demandes
                    </button>

                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                            <p className="text-sm font-semibold text-red-600">
                                Administration / Demandes / Détails
                            </p>
                            <h1 className="mt-1 text-2xl font-bold text-gray-900 sm:text-3xl">
                                Demande #{demande.id}
                            </h1>
                            <p className="mt-2 text-sm text-gray-500">
                                Consultation des informations et suivi de la demande.
                            </p>
                        </div>

                        <Badge
                            value={demande.statut}
                            configuration={statuts}
                        />
                    </div>
                </div>

                {/* Informations principales */}
                <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
                    <div className="space-y-6 xl:col-span-2">
                        <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                            <div className="mb-6 flex items-center gap-3 border-b border-gray-100 pb-4">
                                <div className="rounded-xl bg-red-50 p-3 text-red-600">
                                    <Droplet size={22} />
                                </div>
                                <div>
                                    <h2 className="font-bold text-gray-900">
                                        Informations de la demande
                                    </h2>
                                    <p className="text-sm text-gray-500">
                                        Besoin transfusionnel
                                    </p>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                                <InfoItem
                                    icon={UserRound}
                                    label="Nom du bénéficiaire"
                                    value={demande.nom_beneficiaire}
                                />
                                <InfoItem
                                    icon={Droplet}
                                    label="Groupe sanguin"
                                    value={`${demande.groupe_sanguin} ${demande.rhesus}`}
                                />
                                <InfoItem
                                    icon={FileText}
                                    label="Quantité demandée"
                                    value={`${demande.quantite_poches} poche(s)`}
                                />
                                <InfoItem
                                    icon={CalendarDays}
                                    label="Date du besoin"
                                    value={formatDate(demande.date_besoin)}
                                />
                                <InfoItem
                                    icon={AlertCircle}
                                    label="Niveau d'urgence"
                                    value={demande.niveau_urgence}
                                />
                                <InfoItem
                                    icon={MapPin}
                                    label="Ville"
                                    value={demande.ville}
                                />
                                <InfoItem
                                    icon={Building2}
                                    label="Établissement"
                                    value={demande.nom_etablissement}
                                />
                                <InfoItem
                                    icon={MapPin}
                                    label="Adresse de l'établissement"
                                    value={demande.adresse_etablissement}
                                />
                                <InfoItem
                                    icon={CalendarDays}
                                    label="Date de création"
                                    value={formatDate(demande.created_at)}
                                />
                            </div>

                            {demande.description && (
                                <div className="mt-6 rounded-xl bg-gray-50 p-4">
                                    <p className="mb-2 text-sm font-semibold text-gray-700">
                                        Description complémentaire
                                    </p>
                                    <p className="whitespace-pre-line text-sm leading-6 text-gray-600">
                                        {demande.description}
                                    </p>
                                </div>
                            )}
                        </section>

                        {/* Demandeur */}
                        <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                            <div className="mb-6 flex items-center gap-3 border-b border-gray-100 pb-4">
                                <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                                    <UserRound size={22} />
                                </div>
                                <div>
                                    <h2 className="font-bold text-gray-900">
                                        Informations du demandeur
                                    </h2>
                                    <p className="text-sm text-gray-500">
                                        Coordonnées du compte à l'origine de la demande
                                    </p>
                                </div>
                            </div>

                            {demande.demandeur ? (
                                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                                    <InfoItem
                                        icon={UserRound}
                                        label="Nom complet"
                                        value={`${demande.demandeur.prenom} ${demande.demandeur.nom}`}
                                    />
                                    <InfoItem
                                        icon={Mail}
                                        label="Adresse email"
                                        value={demande.demandeur.email}
                                    />
                                    <InfoItem
                                        icon={Phone}
                                        label="Téléphone"
                                        value={demande.demandeur.telephone}
                                    />
                                </div>
                            ) : (
                                <p className="text-sm text-gray-500">
                                    Les informations du demandeur ne sont pas disponibles.
                                </p>
                            )}
                        </section>

                        {/* Réponses des donneurs */}
                        <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                            <div className="mb-6 flex items-center justify-between border-b border-gray-100 pb-4">
                                <div className="flex items-center gap-3">
                                    <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
                                        <MessageSquare size={22} />
                                    </div>
                                    <div>
                                        <h2 className="font-bold text-gray-900">
                                            Réponses des donneurs
                                        </h2>
                                        <p className="text-sm text-gray-500">
                                            {reponses.length} réponse(s) enregistrée(s)
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {reponses.length === 0 ? (
                                <div className="py-8 text-center">
                                    <div className="mx-auto w-fit rounded-full bg-gray-100 p-4">
                                        <Clock
                                            size={25}
                                            className="text-gray-400"
                                        />
                                    </div>
                                    <p className="mt-3 font-semibold text-gray-700">
                                        Aucune réponse pour le moment
                                    </p>
                                    <p className="mt-1 text-sm text-gray-500">
                                        Aucun donneur n'a encore répondu à cette demande.
                                    </p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {reponses.map((reponse) => {
                                        const donneur = reponse.donneur;
                                        const profil =
                                            donneur?.profil_donneur ??
                                            donneur?.profilDonneur;

                                        return (
                                            <div
                                                key={reponse.id}
                                                className="rounded-xl border border-gray-100 p-4"
                                            >
                                                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                                                    <div>
                                                        <p className="font-bold text-gray-900">
                                                            {donneur
                                                                ? `${donneur.prenom} ${donneur.nom}`
                                                                : 'Donneur inconnu'}
                                                        </p>
                                                        <p className="mt-1 text-xs text-gray-500">
                                                            Réponse du{' '}
                                                            {formatDate(reponse.created_at)}
                                                        </p>
                                                    </div>

                                                    <Badge
                                                        value={reponse.statut}
                                                        configuration={{
                                                            en_attente: {
                                                                label: 'En attente',
                                                                color: 'bg-amber-50 text-amber-700 border-amber-200',
                                                            },
                                                            acceptee: {
                                                                label: 'Acceptée',
                                                                color: 'bg-emerald-50 text-emerald-700 border-emerald-200',
                                                            },
                                                            refusee: {
                                                                label: 'Refusée',
                                                                color: 'bg-red-50 text-red-700 border-red-200',
                                                            },
                                                            annulee: {
                                                                label: 'Annulée',
                                                                color: 'bg-gray-100 text-gray-600 border-gray-200',
                                                            },
                                                        }}
                                                    />
                                                </div>

                                                {donneur && (
                                                    <div className="mt-4 grid grid-cols-1 gap-3 border-t border-gray-100 pt-4 sm:grid-cols-2">
                                                        <InfoItem
                                                            icon={Mail}
                                                            label="Email"
                                                            value={donneur.email}
                                                        />
                                                        <InfoItem
                                                            icon={Phone}
                                                            label="Téléphone"
                                                            value={donneur.telephone}
                                                        />
                                                        <InfoItem
                                                            icon={Droplet}
                                                            label="Groupe sanguin"
                                                            value={
                                                                profil?.groupe_sanguin
                                                                    ? `${profil.groupe_sanguin} ${profil.rhesus ?? ''}`
                                                                    : null
                                                            }
                                                        />
                                                        <InfoItem
                                                            icon={MapPin}
                                                            label="Localisation"
                                                            value={
                                                                profil?.ville
                                                                    ? `${profil.ville}${profil.gouvernorat ? `, ${profil.gouvernorat}` : ''}`
                                                                    : null
                                                            }
                                                        />
                                                    </div>
                                                )}

                                                {reponse.message && (
                                                    <div className="mt-4 rounded-lg bg-gray-50 p-3">
                                                        <p className="mb-1 text-xs font-semibold text-gray-500">
                                                            Message du donneur
                                                        </p>
                                                        <p className="whitespace-pre-line text-sm text-gray-700">
                                                            {reponse.message}
                                                        </p>
                                                    </div>
                                                )}

                                                {reponse.statut === 'acceptee' && (
                                                    <div className="mt-4 grid grid-cols-1 gap-3 border-t border-gray-100 pt-4 sm:grid-cols-2">
                                                        <div className="flex items-center gap-2 text-sm">
                                                            {reponse.don_confirme_par_donneur ? (
                                                                <CheckCircle2
                                                                    size={17}
                                                                    className="text-emerald-600"
                                                                />
                                                            ) : (
                                                                <Clock
                                                                    size={17}
                                                                    className="text-amber-500"
                                                                />
                                                            )}
                                                            <span className="text-gray-700">
                                                                Donneur :{' '}
                                                                {reponse.don_confirme_par_donneur
                                                                    ? 'Don confirmé'
                                                                    : 'En attente de confirmation'}
                                                            </span>
                                                        </div>

                                                        <div className="flex items-center gap-2 text-sm">
                                                            {reponse.don_confirme_par_demandeur ? (
                                                                <CheckCircle2
                                                                    size={17}
                                                                    className="text-emerald-600"
                                                                />
                                                            ) : (
                                                                <Clock
                                                                    size={17}
                                                                    className="text-amber-500"
                                                                />
                                                            )}
                                                            <span className="text-gray-700">
                                                                Demandeur :{' '}
                                                                {reponse.don_confirme_par_demandeur
                                                                    ? 'Réception confirmée'
                                                                    : 'En attente de confirmation'}
                                                            </span>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </section>
                    </div>

                    {/* Colonne latérale */}
                    <div className="space-y-6">
                        {/* Modification du statut */}
                        <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                            <div className="mb-5 flex items-center gap-3">
                                <div className="rounded-xl bg-red-50 p-3 text-red-600">
                                    <ShieldCheck size={21} />
                                </div>
                                <div>
                                    <h2 className="font-bold text-gray-900">
                                        Gestion du statut
                                    </h2>
                                    <p className="text-xs text-gray-500">
                                        Administration
                                    </p>
                                </div>
                            </div>

                            <form
                                onSubmit={enregistrerStatut}
                                className="space-y-4"
                            >
                                <div>
                                    <label
                                        htmlFor="statut"
                                        className="mb-2 block text-sm font-semibold text-gray-700"
                                    >
                                        Nouveau statut
                                    </label>

                                    <select
                                        id="statut"
                                        value={data.statut}
                                        onChange={(event) =>
                                            setData('statut', event.target.value)
                                        }
                                        className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100"
                                    >
                                        <option value="en_attente">
                                            En attente
                                        </option>
                                        <option value="en_cours">
                                            En cours
                                        </option>
                                        <option value="satisfaite">
                                            Satisfaite
                                        </option>
                                        <option value="annulee">
                                            Annulée
                                        </option>
                                        <option value="expiree">
                                            Expirée
                                        </option>
                                    </select>

                                    {errors.statut && (
                                        <p className="mt-2 text-sm text-red-600">
                                            {errors.statut}
                                        </p>
                                    )}
                                </div>

                                <button
                                    type="submit"
                                    disabled={
                                        processing ||
                                        data.statut === demande.statut
                                    }
                                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {processing ? (
                                        <Loader2
                                            size={17}
                                            className="animate-spin"
                                        />
                                    ) : (
                                        <Save size={17} />
                                    )}
                                    Enregistrer le statut
                                </button>
                            </form>

                            <div className="mt-5 rounded-xl bg-amber-50 p-4">
                                <div className="flex items-start gap-2">
                                    <AlertCircle
                                        size={17}
                                        className="mt-0.5 shrink-0 text-amber-600"
                                    />
                                    <p className="text-xs leading-5 text-amber-800">
                                        Une demande ne peut être déclarée satisfaite
                                        que si le donneur et le demandeur ont tous
                                        les deux confirmé le don.
                                    </p>
                                </div>
                            </div>
                        </section>

                        {/* Résumé des réponses */}
                        <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                            <h2 className="mb-5 font-bold text-gray-900">
                                Résumé des réponses
                            </h2>

                            <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-gray-600">
                                        Total des réponses
                                    </span>
                                    <span className="font-bold text-gray-900">
                                        {reponses.length}
                                    </span>
                                </div>

                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-gray-600">
                                        Acceptées
                                    </span>
                                    <span className="font-bold text-emerald-600">
                                        {reponses.filter(
                                            (item) => item.statut === 'acceptee',
                                        ).length}
                                    </span>
                                </div>

                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-gray-600">
                                        En attente
                                    </span>
                                    <span className="font-bold text-amber-600">
                                        {reponses.filter(
                                            (item) => item.statut === 'en_attente',
                                        ).length}
                                    </span>
                                </div>

                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-gray-600">
                                        Refusées
                                    </span>
                                    <span className="font-bold text-red-600">
                                        {reponses.filter(
                                            (item) => item.statut === 'refusee',
                                        ).length}
                                    </span>
                                </div>

                                <div className="flex items-center justify-between border-t border-gray-100 pt-4">
                                    <span className="text-sm font-semibold text-gray-700">
                                        Dons acceptés
                                    </span>
                                    <span className="font-bold text-blue-600">
                                        {donneurAvecConfirmation.length}
                                    </span>
                                </div>
                            </div>
                        </section>
                    </div>
                </div>
            </div>
        </AdministrateurLayout>
    );
}
