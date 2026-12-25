
import { Head, Link, router, usePage } from '@inertiajs/react';
import { useMemo, useState } from 'react';
import {
    Search,
    MapPin,
    Droplet,
    CalendarDays,
    Heart,
    SlidersHorizontal,
    AlertCircle,
    CheckCircle2,
    ArrowRight,
    LoaderCircle,
} from 'lucide-react';
import DonneurLayout from '@/layouts/donneur/layout';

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
    adresse_etablissement: string | null;
}

interface PageProps {
    demandes: Demande[];
    demandesDejaRepondues?: number[];
    flash?: {
        success?: string;
        info?: string;
        error?: string;
    };
    [key: string]: unknown;
}

const groupes = ['Tous', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

const formaterDate = (date: string) => {
    if (!date) return 'Date non précisée';

    const [annee, mois, jour] = date.substring(0, 10).split('-').map(Number);

    return new Date(annee, mois - 1, jour).toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    });
};

const formaterUrgence = (urgence: string) => {
    const valeurs: Record<string, string> = {
        critique: 'Critique',
        eleve: 'Urgente',
        moyen: 'Normale',
        faible: 'Faible',
    };

    return valeurs[urgence] ?? urgence;
};

export default function DemandesDonneur() {
    const {
        demandes = [],
        demandesDejaRepondues = [],
        flash,
    } = usePage<PageProps>().props;

    const [recherche, setRecherche] = useState('');
    const [groupe, setGroupe] = useState('Tous');
    const [ville, setVille] = useState('Toutes');
    const [urgence, setUrgence] = useState('Toutes');

    // Réponses déjà enregistrées en base de données.
    // Les intérêts locaux servent uniquement à actualiser immédiatement l'affichage.
    const [interetsLocaux, setInteretsLocaux] = useState<number[]>([]);

    const [demandesEnCours, setDemandesEnCours] = useState<number[]>([]);

    const villesDisponibles = useMemo(
        () =>
            [
                ...new Set(
                    demandes
                        .map((demande) => demande.ville)
                        .filter(Boolean),
                ),
            ].sort(),
        [demandes],
    );

    const demandesFiltrees = useMemo(() => {
        return demandes.filter((demande) => {
            const groupeSanguin = `${demande.groupe_sanguin}${
                demande.rhesus === 'positif' ? '+' : '-'
            }`;

            const urgenceFormatee = formaterUrgence(
                demande.niveau_urgence,
            );

            const terme = recherche.toLowerCase();

            const correspondRecherche =
                demande.nom_beneficiaire?.toLowerCase().includes(terme) ||
                demande.nom_etablissement?.toLowerCase().includes(terme) ||
                demande.ville?.toLowerCase().includes(terme) ||
                String(demande.id).includes(recherche);

            const correspondGroupe =
                groupe === 'Tous' || groupeSanguin === groupe;

            const correspondVille =
                ville === 'Toutes' || demande.ville === ville;

            const correspondUrgence =
                urgence === 'Toutes' || urgenceFormatee === urgence;

            return (
                correspondRecherche &&
                correspondGroupe &&
                correspondVille &&
                correspondUrgence
            );
        });
    }, [demandes, recherche, groupe, ville, urgence]);

    const demandesUrgentes = demandes.filter((demande) =>
        ['critique', 'eleve'].includes(demande.niveau_urgence),
    ).length;

    // Combiner les réponses enregistrées et l'actualisation locale.
    const demandesRepondues = useMemo(
        () => new Set([...demandesDejaRepondues, ...interetsLocaux]),
        [demandesDejaRepondues, interetsLocaux],
    );

    /**
     * Enregistrer l'intérêt du donneur dans la base de données.
     */
    const signalerInteret = (id: number) => {
        if (
            demandesRepondues.has(id) ||
            demandesEnCours.includes(id)
        ) {
            return;
        }

        setDemandesEnCours((anciennes) => [...anciennes, id]);

        router.post(
            `/donneur/demandes/${id}/interesser`,
            {},
            {
                preserveScroll: true,

                onSuccess: () => {
                    setInteretsLocaux((anciens) =>
                        anciens.includes(id)
                            ? anciens
                            : [...anciens, id],
                    );
                },

                onFinish: () => {
                    setDemandesEnCours((anciennes) =>
                        anciennes.filter((item) => item !== id),
                    );
                },
            },
        );
    };

    const reinitialiserFiltres = () => {
        setRecherche('');
        setGroupe('Tous');
        setVille('Toutes');
        setUrgence('Toutes');
    };

    return (
        <DonneurLayout>
            <Head title="Demandes de sang - Hemora" />

            <div className="min-h-screen">
                <header className="border-b border-gray-100 bg-white px-6 py-7 lg:px-10">
                    <p className="text-sm font-semibold text-red-600">
                        Espace donneur
                    </p>

                    <h1 className="mt-1 text-2xl font-bold text-gray-900">
                        Demandes de sang
                    </h1>

                    <p className="mt-2 text-sm text-gray-500">
                        Découvrez les personnes qui ont besoin de votre aide.
                    </p>
                </header>

                <div className="space-y-7 px-6 py-8 lg:px-10">

                    {/* MESSAGES LARAVEL */}
                    {flash?.success && (
                        <div className="flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4">
                            <CheckCircle2
                                size={20}
                                className="mt-0.5 shrink-0 text-green-600"
                            />

                            <p className="text-sm font-medium text-green-800">
                                {flash.success}
                            </p>
                        </div>
                    )}

                    {flash?.info && (
                        <div className="flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4">
                            <AlertCircle
                                size={20}
                                className="mt-0.5 shrink-0 text-blue-600"
                            />

                            <p className="text-sm font-medium text-blue-800">
                                {flash.info}
                            </p>
                        </div>
                    )}

                    {flash?.error && (
                        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4">
                            <AlertCircle
                                size={20}
                                className="mt-0.5 shrink-0 text-red-600"
                            />

                            <p className="text-sm font-medium text-red-800">
                                {flash.error}
                            </p>
                        </div>
                    )}

                    {/* STATISTIQUES */}
                    <div className="grid gap-4 sm:grid-cols-3">
                        <div className="rounded-2xl border border-gray-100 bg-white p-5">
                            <div className="flex items-center justify-between">
                                <p className="text-sm text-gray-500">
                                    Demandes disponibles
                                </p>

                                <Droplet className="text-red-600" size={21} />
                            </div>

                            <p className="mt-3 text-3xl font-bold text-gray-900">
                                {demandes.length.toString().padStart(2, '0')}
                            </p>
                        </div>

                        <div className="rounded-2xl border border-gray-100 bg-white p-5">
                            <div className="flex items-center justify-between">
                                <p className="text-sm text-gray-500">
                                    Demandes urgentes
                                </p>

                                <AlertCircle className="text-orange-500" size={21} />
                            </div>

                            <p className="mt-3 text-3xl font-bold text-gray-900">
                                {demandesUrgentes.toString().padStart(2, '0')}
                            </p>
                        </div>

                        <div className="rounded-2xl border border-gray-100 bg-white p-5">
                            <div className="flex items-center justify-between">
                                <p className="text-sm text-gray-500">
                                    Mes manifestations d'intérêt
                                </p>

                                <Heart className="text-pink-600" size={21} />
                            </div>

                            <p className="mt-3 text-3xl font-bold text-gray-900">
                                {demandesRepondues.size.toString().padStart(2, '0')}
                            </p>
                        </div>
                    </div>

                    {/* FILTRES */}
                    <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                        <div className="mb-4 flex items-center gap-2">
                            <SlidersHorizontal size={18} className="text-red-600" />

                            <h2 className="font-semibold text-gray-900">
                                Rechercher et filtrer
                            </h2>
                        </div>

                        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                            <div className="relative">
                                <Search
                                    size={18}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                                />

                                <input
                                    value={recherche}
                                    onChange={(e) => setRecherche(e.target.value)}
                                    placeholder="Rechercher une demande..."
                                    className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-3 text-sm outline-none transition focus:border-red-400 focus:ring-2 focus:ring-red-100"
                                />
                            </div>

                            <select
                                value={groupe}
                                onChange={(e) => setGroupe(e.target.value)}
                                className="rounded-xl border border-gray-200 px-3 py-3 text-sm text-gray-700 outline-none focus:border-red-400"
                            >
                                {groupes.map((item) => (
                                    <option key={item} value={item}>
                                        {item === 'Tous'
                                            ? 'Tous les groupes'
                                            : `Groupe ${item}`}
                                    </option>
                                ))}
                            </select>

                            <select
                                value={ville}
                                onChange={(e) => setVille(e.target.value)}
                                className="rounded-xl border border-gray-200 px-3 py-3 text-sm text-gray-700 outline-none focus:border-red-400"
                            >
                                <option value="Toutes">
                                    Toutes les villes
                                </option>

                                {villesDisponibles.map((item) => (
                                    <option key={item} value={item}>
                                        {item}
                                    </option>
                                ))}
                            </select>

                            <select
                                value={urgence}
                                onChange={(e) => setUrgence(e.target.value)}
                                className="rounded-xl border border-gray-200 px-3 py-3 text-sm text-gray-700 outline-none focus:border-red-400"
                            >
                                <option value="Toutes">
                                    Toutes les urgences
                                </option>

                                <option value="Critique">Critiques</option>
                                <option value="Urgente">Urgentes</option>
                                <option value="Normale">Normales</option>
                                <option value="Faible">Faibles</option>
                            </select>
                        </div>
                    </section>

                    {/* RÉSULTATS */}
                    <section>
                        <div className="mb-5">
                            <h2 className="text-lg font-bold text-gray-900">
                                Demandes disponibles
                            </h2>

                            <p className="mt-1 text-sm text-gray-500">
                                {demandesFiltrees.length} résultat(s) trouvé(s)
                            </p>
                        </div>

                        <div className="space-y-4">
                            {demandesFiltrees.map((demande) => {
                                const interesse = demandesRepondues.has(demande.id);
                                const enCours = demandesEnCours.includes(demande.id);

                                const groupeSanguin = `${demande.groupe_sanguin}${
                                    demande.rhesus === 'positif' ? '+' : '-'
                                }`;

                                const urgenceFormatee = formaterUrgence(
                                    demande.niveau_urgence,
                                );

                                return (
                                    <article
                                        key={demande.id}
                                        className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:border-red-100 hover:shadow-md md:p-6"
                                    >
                                        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">

                                            {/* INFORMATIONS */}
                                            <div className="flex min-w-0 gap-4">
                                                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-red-50 text-red-600">
                                                    <Droplet size={27} />
                                                </div>

                                                <div className="min-w-0">
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <h3 className="text-lg font-bold text-gray-900">
                                                            Groupe sanguin {groupeSanguin}
                                                        </h3>

                                                        <span
                                                            className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                                                ['Critique', 'Urgente'].includes(urgenceFormatee)
                                                                    ? 'bg-red-50 text-red-700'
                                                                    : 'bg-blue-50 text-blue-700'
                                                            }`}
                                                        >
                                                            {urgenceFormatee}
                                                        </span>
                                                    </div>

                                                    <p className="mt-1 text-sm text-gray-500">
                                                        {demande.nom_etablissement ||
                                                            'Établissement non précisé'}
                                                    </p>

                                                    <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-gray-500">
                                                        <span className="flex items-center gap-1.5">
                                                            <MapPin size={14} />
                                                            {demande.ville}
                                                        </span>

                                                        <span className="flex items-center gap-1.5">
                                                            <CalendarDays size={14} />
                                                            {formaterDate(demande.date_besoin)}
                                                        </span>

                                                        <span className="flex items-center gap-1.5">
                                                            <Droplet size={14} />
                                                            {demande.quantite_poches} poche(s)
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* ACTIONS */}
                                            <div className="flex shrink-0 flex-wrap items-center gap-3 lg:justify-end">

                                                {/* VOIR DÉTAILS */}
                                                <Link
                                                    href={`/donneur/demandes/${demande.id}`}
                                                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-400 focus:ring-offset-2"
                                                >
                                                    Voir détails
                                                    <ArrowRight size={16} />
                                                </Link>

                                                {/* MANIFESTER SON INTÉRÊT */}
                                                <button
                                                    type="button"
                                                    disabled={interesse || enCours}
                                                    onClick={() => signalerInteret(demande.id)}
                                                    className={`inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition ${
                                                        interesse
                                                            ? 'cursor-not-allowed border-green-200 bg-green-50 text-green-700'
                                                            : enCours
                                                                ? 'cursor-wait border-gray-200 bg-gray-50 text-gray-500'
                                                                : 'border-red-200 text-red-600 hover:bg-red-50'
                                                    }`}
                                                >
                                                    {enCours ? (
                                                        <LoaderCircle
                                                            size={17}
                                                            className="animate-spin"
                                                        />
                                                    ) : interesse ? (
                                                        <CheckCircle2 size={17} />
                                                    ) : (
                                                        <Heart size={17} />
                                                    )}

                                                    {enCours
                                                        ? 'Enregistrement...'
                                                        : interesse
                                                            ? 'Intérêt signalé'
                                                            : 'Je suis intéressé(e)'}
                                                </button>

                                                <span className="w-full text-right text-xs text-gray-400 lg:w-auto">
                                                    DEM-{String(demande.id).padStart(3, '0')}
                                                </span>
                                            </div>
                                        </div>
                                    </article>
                                );
                            })}

                            {/* AUCUN RÉSULTAT */}
                            {demandesFiltrees.length === 0 && (
                                <div className="rounded-2xl border border-dashed border-gray-200 bg-white px-6 py-14 text-center">
                                    <Search
                                        className="mx-auto text-gray-300"
                                        size={35}
                                    />

                                    <h3 className="mt-4 font-semibold text-gray-800">
                                        Aucune demande trouvée
                                    </h3>

                                    <p className="mt-2 text-sm text-gray-500">
                                        Aucune demande ne correspond à vos critères.
                                    </p>

                                    <button
                                        type="button"
                                        onClick={reinitialiserFiltres}
                                        className="mt-4 text-sm font-semibold text-red-600 hover:underline"
                                    >
                                        Réinitialiser les filtres
                                    </button>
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
                            Les demandes sont chargées depuis la base de données.
                            La compatibilité médicale doit être validée par les
                            professionnels de santé. Signaler son intérêt ne
                            constitue pas une confirmation de don.
                        </p>
                    </div>
                </div>
            </div>
        </DonneurLayout>
    );
}
