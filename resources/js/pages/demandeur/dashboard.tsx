import { Head, Link, usePage } from '@inertiajs/react';
import {
    Activity,
    ArrowRight,
    ArrowUpRight,
    Bell,
    CalendarDays,
    CheckCircle2,
    Clock3,
    Droplet,
    FilePlus2,
    HeartPulse,
    LayoutGrid,
    List,
    MapPin,
    Plus,
    Search,
    ShieldCheck,
    Sparkles,
    TrendingUp,
    X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';

import DemandeurLayout from '@/layouts/demandeur/layout';

interface Utilisateur {
    id: number;
    nom: string;
    prenom: string;
    email: string;
    telephone?: string | null;
    photo_profil?: string | null;
    role?: string;
}

interface PageProps {
    auth?: {
        user?: Utilisateur | null;
    };
}

interface Demande {
    id: number;
    groupe_sanguin: 'A' | 'B' | 'AB' | 'O';
    rhesus: 'positif' | 'negatif';
    quantite_poches: number;
    date_besoin: string;
    ville: string;
    statut:
        | 'en_attente'
        | 'en_cours'
        | 'satisfaite'
        | 'annulee'
        | 'expiree';
    niveau_urgence?: 'faible' | 'moyen' | 'eleve' | 'critique';
}

interface DashboardProps {
    demandes?: Demande[];
}

const statuts: Record<
    Demande['statut'],
    { label: string; texte: string; point: string; fond: string; barre: string }
> = {
    en_attente: {
        label: 'En attente',
        texte: 'text-amber-800',
        point: 'bg-amber-500',
        fond: 'bg-amber-50',
        barre: 'bg-amber-500',
    },
    en_cours: {
        label: 'En cours',
        texte: 'text-sky-800',
        point: 'bg-sky-500',
        fond: 'bg-sky-50',
        barre: 'bg-sky-500',
    },
    satisfaite: {
        label: 'Satisfaite',
        texte: 'text-emerald-800',
        point: 'bg-emerald-500',
        fond: 'bg-emerald-50',
        barre: 'bg-emerald-500',
    },
    annulee: {
        label: 'Annulée',
        texte: 'text-gray-600',
        point: 'bg-gray-400',
        fond: 'bg-gray-100',
        barre: 'bg-gray-400',
    },
    expiree: {
        label: 'Expirée',
        texte: 'text-[#8F1728]',
        point: 'bg-[#8F1728]',
        fond: 'bg-[#FBEDEF]',
        barre: 'bg-[#8F1728]',
    },
};

const urgences: Record<
    NonNullable<Demande['niveau_urgence']>,
    { label: string; classe: string; ordre: number }
> = {
    faible: { label: 'Faible', classe: 'bg-gray-100 text-gray-600', ordre: 1 },
    moyen: { label: 'Moyen', classe: 'bg-amber-100 text-amber-800', ordre: 2 },
    eleve: { label: 'Élevé', classe: 'bg-orange-100 text-orange-800', ordre: 3 },
    critique: { label: 'Critique', classe: 'bg-[#8F1728] text-white', ordre: 4 },
};

function formaterDate(date: string) {
    if (!date) return 'Date non renseignée';
    const v = new Date(`${date.substring(0, 10)}T00:00:00`);
    if (Number.isNaN(v.getTime())) return date;
    return new Intl.DateTimeFormat('fr-FR', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    }).format(v);
}

/* Compteur animé */
function useCompteur(cible: number, duree = 900) {
    const [valeur, setValeur] = useState(0);
    const ref = useRef<number | null>(null);

    useEffect(() => {
        const debut = performance.now();
        const tick = (t: number) => {
            const p = Math.min((t - debut) / duree, 1);
            const eased = 1 - Math.pow(1 - p, 3);
            setValeur(Math.round(cible * eased));
            if (p < 1) ref.current = requestAnimationFrame(tick);
        };
        ref.current = requestAnimationFrame(tick);
        return () => {
            if (ref.current !== null) cancelAnimationFrame(ref.current);
        };
    }, [cible, duree]);

    return valeur;
}

/* Jauge circulaire animée */
function JaugeCirculaire({ valeur }: { valeur: number }) {
    const r = 42;
    const circonference = 2 * Math.PI * r;
    const decalage = circonference - (valeur / 100) * circonference;

    return (
        <div className="relative flex h-28 w-28 shrink-0 items-center justify-center">
            <svg className="h-28 w-28 -rotate-90" viewBox="0 0 100 100">
                <circle
                    cx="50"
                    cy="50"
                    r={r}
                    fill="none"
                    stroke="rgba(255,255,255,0.12)"
                    strokeWidth="9"
                />
                <circle
                    cx="50"
                    cy="50"
                    r={r}
                    fill="none"
                    stroke="url(#degradeBordeaux)"
                    strokeWidth="9"
                    strokeLinecap="round"
                    strokeDasharray={circonference}
                    strokeDashoffset={decalage}
                    style={{
                        transition: 'stroke-dashoffset 1.2s cubic-bezier(.4,0,.2,1)',
                    }}
                />
                <defs>
                    <linearGradient
                        id="degradeBordeaux"
                        x1="0%"
                        y1="0%"
                        x2="100%"
                        y2="100%"
                    >
                        <stop offset="0%" stopColor="#ffffff" />
                        <stop offset="100%" stopColor="#E98A9A" />
                    </linearGradient>
                </defs>
            </svg>

            <div className="absolute flex flex-col items-center">
                <span className="text-2xl font-extrabold tabular-nums text-white">
                    {valeur}
                </span>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-white/60">
                    %
                </span>
            </div>
        </div>
    );
}

export default function DashboardDemandeur({
    demandes = [],
}: DashboardProps) {
    const { props } = usePage<PageProps>();
    const utilisateur = props.auth?.user;

    const prenomUtilisateur = utilisateur?.prenom ?? '';

    const [recherche, setRecherche] = useState('');
    const [filtreStatut, setFiltreStatut] = useState<
        'toutes' | Demande['statut']
    >('toutes');
    const [filtreUrgence, setFiltreUrgence] = useState<
        'toutes' | NonNullable<Demande['niveau_urgence']>
    >('toutes');
    const [tri, setTri] = useState<'recentes' | 'urgence' | 'date'>('recentes');
    const [vue, setVue] = useState<'liste' | 'grille'>('liste');

    const stats = useMemo(() => {
        const total = demandes.length;
        const enAttente = demandes.filter((d) => d.statut === 'en_attente').length;
        const enCours = demandes.filter((d) => d.statut === 'en_cours').length;
        const satisfaites = demandes.filter((d) => d.statut === 'satisfaite').length;
        const critiques = demandes.filter((d) => d.niveau_urgence === 'critique').length;
        const expirees = demandes.filter((d) => d.statut === 'expiree').length;
        const taux = total > 0 ? Math.round((satisfaites / total) * 100) : 0;

        return { total, enAttente, enCours, satisfaites, critiques, expirees, taux };
    }, [demandes]);

    const liste = useMemo(() => {
        const q = recherche.trim().toLowerCase();

        let resultat = demandes.filter((d) => {
            const okStatut = filtreStatut === 'toutes' || d.statut === filtreStatut;
            const okUrgence = filtreUrgence === 'toutes' || d.niveau_urgence === filtreUrgence;
            const okRecherche =
                !q ||
                `#${d.id}`.includes(q) ||
                d.ville.toLowerCase().includes(q) ||
                `${d.groupe_sanguin}${d.rhesus}`.includes(q);
            return okStatut && okUrgence && okRecherche;
        });

        if (tri === 'urgence') {
            resultat = [...resultat].sort(
                (a, b) =>
                    (urgences[b.niveau_urgence ?? 'faible']?.ordre ?? 0) -
                    (urgences[a.niveau_urgence ?? 'faible']?.ordre ?? 0),
            );
        } else if (tri === 'date') {
            resultat = [...resultat].sort((a, b) =>
                b.date_besoin.localeCompare(a.date_besoin),
            );
        }

        return resultat.slice(0, 8);
    }, [demandes, recherche, filtreStatut, filtreUrgence, tri]);

    const filtresActifs =
        filtreStatut !== 'toutes' ||
        filtreUrgence !== 'toutes' ||
        recherche.trim() !== '';

    const reinitialiserFiltres = () => {
        setFiltreStatut('toutes');
        setFiltreUrgence('toutes');
        setRecherche('');
    };

    const totalAnime = useCompteur(stats.total);
    const enAttenteAnime = useCompteur(stats.enAttente);
    const enCoursAnime = useCompteur(stats.enCours);
    const satisfaitesAnime = useCompteur(stats.satisfaites);
    const tauxAnime = useCompteur(stats.taux);

    const ongletsStatut: {
        cle: 'toutes' | Demande['statut'];
        label: string;
        compte: number;
    }[] = [
        { cle: 'toutes', label: 'Toutes', compte: stats.total },
        { cle: 'en_attente', label: 'En attente', compte: stats.enAttente },
        { cle: 'en_cours', label: 'En cours', compte: stats.enCours },
        { cle: 'satisfaite', label: 'Satisfaites', compte: stats.satisfaites },
        { cle: 'expiree', label: 'Expirées', compte: stats.expirees },
    ];

    return (
        <DemandeurLayout>
            <Head title="Tableau de bord - Hemora" />

            <div className="min-h-screen w-full min-w-0 bg-[#F4F5F9]">
                <div className="mx-auto w-full min-w-0 max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                    {/* ============ BANNIÈRE HÉRO ============ */}
                    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#1B2437] via-[#2A2236] to-[#8F1728] p-6 text-white shadow-xl shadow-[#17243A]/15 sm:p-8">
                        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-[#E98A9A]/10 blur-2xl" />
                        <div className="pointer-events-none absolute -bottom-20 -left-10 h-56 w-56 rounded-full bg-white/5 blur-2xl" />

                        <div className="relative flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
                            <div className="min-w-0 flex-1">
                                <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.15em] backdrop-blur-sm">
                                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#E98A9A]" />
                                    Espace demandeur
                                </div>

                                <h1 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl lg:text-4xl">
                                    Bonjour {prenomUtilisateur}
                                </h1>

                                <p className="mt-2 max-w-lg text-sm leading-relaxed text-white/70">
                                    Suivez vos demandes de sang en temps réel et
                                    agissez au bon moment.
                                </p>

                                <div className="mt-5 flex flex-wrap gap-2.5">
                                    <Link
                                        href="/demandeur/demandes/create"
                                        className="group inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-[#8F1728] shadow-sm transition hover:bg-red-50 active:scale-[0.98]"
                                    >
                                        <Plus
                                            size={17}
                                            className="transition-transform group-hover:rotate-90"
                                        />
                                        Nouvelle demande
                                    </Link>

                                    <Link
                                        href="/demandeur/demandes"
                                        className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/5 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/15"
                                    >
                                        Toutes mes demandes
                                        <ArrowRight size={16} />
                                    </Link>
                                </div>
                            </div>

                            {/* Bloc jauge + stats */}
                            <div className="flex shrink-0 flex-col items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur-md sm:flex-row sm:items-center sm:gap-6">
                                <JaugeCirculaire valeur={tauxAnime} />

                                <div className="grid grid-cols-2 gap-3 sm:grid-cols-1">
                                    <MiniStat
                                        icone={FilePlus2}
                                        label="Total"
                                        valeur={totalAnime}
                                    />
                                    <MiniStat
                                        icone={Clock3}
                                        label="En attente"
                                        valeur={enAttenteAnime}
                                    />
                                    <MiniStat
                                        icone={ShieldCheck}
                                        label="Satisfaites"
                                        valeur={satisfaitesAnime}
                                    />
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* ============ SECTION 1 : VUE SYNTHÉTIQUE ============ */}
                    <SectionTitre
                        numero="01"
                        titre="Vue synthétique"
                        sousTitre="Répartition de vos demandes par statut."
                    />

                    <section className="grid min-w-0 grid-cols-2 gap-4 lg:grid-cols-4">
                        <StatutCard
                            label="En attente"
                            valeur={enAttenteAnime}
                            total={stats.total}
                            icone={Clock3}
                            accent="amber"
                        />
                        <StatutCard
                            label="En cours"
                            valeur={enCoursAnime}
                            total={stats.total}
                            icone={Activity}
                            accent="sky"
                        />
                        <StatutCard
                            label="Satisfaites"
                            valeur={satisfaitesAnime}
                            total={stats.total}
                            icone={ShieldCheck}
                            accent="emerald"
                        />
                        <StatutCard
                            label="Urgences critiques"
                            valeur={stats.critiques}
                            total={stats.total}
                            icone={HeartPulse}
                            accent="bordeaux"
                            pulse={stats.critiques > 0}
                        />
                    </section>

                    {/* ============ SECTION 2 : EXPLORATEUR ============ */}
                    <SectionTitre
                        numero="02"
                        titre="Explorateur de demandes"
                        sousTitre="Recherchez, filtrez et triez vos demandes."
                    />

                    <div className="grid min-w-0 grid-cols-1 gap-6 lg:grid-cols-3">
                        {/* Colonne principale */}
                        <div className="min-w-0 space-y-4 lg:col-span-2">
                            {/* Barre d'outils */}
                            <div className="rounded-2xl border border-gray-200/70 bg-white p-4 shadow-sm">
                                <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
                                    <div className="relative min-w-0 flex-1">
                                        <Search
                                            size={16}
                                            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                                        />
                                        <input
                                            type="text"
                                            value={recherche}
                                            onChange={(e) =>
                                                setRecherche(e.target.value)
                                            }
                                            placeholder="N° de demande, ville, groupe sanguin…"
                                            className="w-full rounded-xl border border-gray-200 bg-gray-50/60 py-2.5 pl-10 pr-10 text-sm outline-none transition focus:border-[#8F1728] focus:bg-white focus:ring-4 focus:ring-[#8F1728]/10"
                                        />
                                        {recherche && (
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setRecherche('')
                                                }
                                                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                            >
                                                <X size={15} />
                                            </button>
                                        )}
                                    </div>

                                    <div className="flex flex-wrap items-center gap-2">
                                        <select
                                            value={tri}
                                            onChange={(e) =>
                                                setTri(
                                                    e.target
                                                        .value as typeof tri,
                                                )
                                            }
                                            className="rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-medium text-gray-700 outline-none transition focus:border-[#8F1728] focus:ring-2 focus:ring-[#8F1728]/10"
                                        >
                                            <option value="recentes">
                                                Plus récentes
                                            </option>
                                            <option value="urgence">
                                                Urgence
                                            </option>
                                            <option value="date">
                                                Date de besoin
                                            </option>
                                        </select>

                                        <div className="flex items-center rounded-xl border border-gray-200 bg-white p-0.5">
                                            <button
                                                type="button"
                                                onClick={() => setVue('liste')}
                                                aria-label="Vue liste"
                                                className={`flex h-8 w-8 items-center justify-center rounded-lg transition ${
                                                    vue === 'liste'
                                                        ? 'bg-[#8F1728] text-white'
                                                        : 'text-gray-400 hover:text-gray-600'
                                                }`}
                                            >
                                                <List size={15} />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setVue('grille')}
                                                aria-label="Vue grille"
                                                className={`flex h-8 w-8 items-center justify-center rounded-lg transition ${
                                                    vue === 'grille'
                                                        ? 'bg-[#8F1728] text-white'
                                                        : 'text-gray-400 hover:text-gray-600'
                                                }`}
                                            >
                                                <LayoutGrid size={15} />
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                {/* Puces filtres statut */}
                                <div className="mt-3 flex flex-wrap gap-1.5 border-t border-gray-100 pt-3">
                                    {ongletsStatut.map((o) => {
                                        const actif = filtreStatut === o.cle;
                                        return (
                                            <button
                                                key={o.cle}
                                                type="button"
                                                onClick={() =>
                                                    setFiltreStatut(o.cle)
                                                }
                                                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                                                    actif
                                                        ? 'bg-[#8F1728] text-white shadow-sm'
                                                        : 'bg-gray-50 text-gray-500 hover:bg-[#FBEDEF] hover:text-[#8F1728]'
                                                }`}
                                            >
                                                {o.label}
                                                <span
                                                    className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                                                        actif
                                                            ? 'bg-white/20 text-white'
                                                            : 'bg-white text-gray-500'
                                                    }`}
                                                >
                                                    {o.compte}
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>

                                {/* Urgences + reset */}
                                <div className="mt-2 flex flex-wrap items-center gap-2">
                                    {(
                                        [
                                            ['toutes', 'Toutes urgences'],
                                            ['critique', 'Critique'],
                                            ['eleve', 'Élevé'],
                                            ['moyen', 'Moyen'],
                                            ['faible', 'Faible'],
                                        ] as const
                                    ).map(([cle, label]) => {
                                        const actif =
                                            filtreUrgence === cle;
                                        return (
                                            <button
                                                key={cle}
                                                type="button"
                                                onClick={() =>
                                                    setFiltreUrgence(cle)
                                                }
                                                className={`rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                                                    actif
                                                        ? 'bg-[#17243A] text-white'
                                                        : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                                                }`}
                                            >
                                                {label}
                                            </button>
                                        );
                                    })}

                                    {filtresActifs && (
                                        <button
                                            type="button"
                                            onClick={reinitialiserFiltres}
                                            className="ml-auto inline-flex items-center gap-1 text-[11px] font-semibold text-[#8F1728] hover:underline"
                                        >
                                            <X size={12} />
                                            Réinitialiser
                                        </button>
                                    )}
                                </div>
                            </div>

                            {/* Résultats */}
                            {liste.length === 0 ? (
                                <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
                                    <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#FBEDEF] text-[#8F1728]">
                                        <Droplet size={26} />
                                    </div>
                                    <h3 className="mt-4 font-bold text-[#17243A]">
                                        {filtresActifs
                                            ? 'Aucun résultat'
                                            : 'Aucune demande pour le moment'}
                                    </h3>
                                    <p className="mt-1.5 max-w-sm text-sm text-gray-500">
                                        {filtresActifs
                                            ? 'Essayez d’élargir vos filtres ou de modifier votre recherche.'
                                            : 'Créez votre première demande pour commencer.'}
                                    </p>
                                    {filtresActifs ? (
                                        <button
                                            type="button"
                                            onClick={reinitialiserFiltres}
                                            className="mt-5 inline-flex items-center gap-2 rounded-xl border border-gray-200 px-4 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-50"
                                        >
                                            <X size={15} />
                                            Réinitialiser les filtres
                                        </button>
                                    ) : (
                                        <Link
                                            href="/demandeur/demandes/create"
                                            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#8F1728] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#741222]"
                                        >
                                            <Plus size={16} />
                                            Créer une demande
                                        </Link>
                                    )}
                                </div>
                            ) : vue === 'liste' ? (
                                <div className="overflow-hidden rounded-2xl border border-gray-200/70 bg-white shadow-sm">
                                    <ul className="divide-y divide-gray-100">
                                        {liste.map((demande) => (
                                            <LigneDemande
                                                key={demande.id}
                                                demande={demande}
                                            />
                                        ))}
                                    </ul>
                                </div>
                            ) : (
                                <div className="grid gap-4 sm:grid-cols-2">
                                    {liste.map((demande) => (
                                        <CarteDemande
                                            key={demande.id}
                                            demande={demande}
                                        />
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Colonne latérale */}
                        <aside className="min-w-0 space-y-4">
                            {/* Actions rapides */}
                            <div className="rounded-2xl border border-gray-200/70 bg-white p-5 shadow-sm">
                                <h2 className="font-bold text-[#17243A]">
                                    Actions rapides
                                </h2>
                                <p className="mt-0.5 text-xs text-gray-500">
                                    Raccourcis essentiels.
                                </p>

                                <div className="mt-4 space-y-2.5">
                                    <ActionRapide
                                        href="/demandeur/demandes/create"
                                        icone={FilePlus2}
                                        titre="Créer une demande"
                                        description="Signaler un besoin"
                                        accent
                                    />
                                    <ActionRapide
                                        href="/demandeur/demandes"
                                        icone={Activity}
                                        titre="Suivre mes demandes"
                                        description="Voir la progression"
                                    />
                                    <ActionRapide
                                        href="/demandeur/notifications"
                                        icone={Bell}
                                        titre="Notifications"
                                        description="Vos actualités"
                                    />
                                </div>
                            </div>

                            {/* Conseil */}
                            <div className="relative overflow-hidden rounded-2xl border border-[#F1D9DD] bg-gradient-to-br from-[#FFF8F9] to-[#FBEDEF] p-5">
                                <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-[#8F1728]/5" />
                                <div className="relative flex items-center gap-2">
                                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-[#8F1728] shadow-sm">
                                        <Sparkles size={18} />
                                    </div>
                                    <h2 className="font-bold text-[#17243A]">
                                        Conseil Hemora
                                    </h2>
                                </div>
                                <p className="relative mt-3 text-sm leading-relaxed text-gray-600">
                                    Vérifiez le groupe sanguin, la quantité et le
                                    lieu de prise en charge pour accélérer la
                                    mise en relation.
                                </p>
                                <div className="relative mt-3 flex items-center gap-1.5 text-xs font-semibold text-[#8F1728]">
                                    <CheckCircle2 size={14} />
                                    Données vérifiées = donneurs trouvés plus vite
                                </div>
                            </div>

                            {/* Légende urgences */}
                            <div className="rounded-2xl border border-gray-200/70 bg-white p-5 shadow-sm">
                                <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-gray-400">
                                    <TrendingUp size={13} />
                                    Niveaux d'urgence
                                </h3>
                                <div className="mt-3 space-y-2">
                                    {Object.entries(urgences).map(([cle, u]) => (
                                        <div
                                            key={cle}
                                            className="flex items-center gap-2 text-xs"
                                        >
                                            <span
                                                className={`h-2 w-2 rounded-full ${
                                                    cle === 'critique'
                                                        ? 'bg-[#8F1728]'
                                                        : cle === 'eleve'
                                                          ? 'bg-orange-400'
                                                          : cle === 'moyen'
                                                            ? 'bg-amber-400'
                                                            : 'bg-gray-300'
                                                }`}
                                            />
                                            <span className="text-gray-600">
                                                {u.label}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </aside>
                    </div>

                    {/* ============ FOOTER ============ */}
                    <footer className="flex flex-col items-center justify-between gap-3 border-t border-gray-200 pt-6 text-xs text-gray-400 sm:flex-row">
                        <p>© 2026 Hemora. Tous droits réservés.</p>
                        <p className="flex items-center gap-2">
                            <HeartPulse size={14} className="text-[#8F1728]" />
                            Donner du sang, sauver des vies.
                        </p>
                    </footer>
                </div>
            </div>
        </DemandeurLayout>
    );
}

/* ========== SOUS-COMPOSANTS ========== */

function SectionTitre({
    numero,
    titre,
    sousTitre,
}: {
    numero: string;
    titre: string;
    sousTitre: string;
}) {
    return (
        <div className="flex items-end gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#17243A] text-[11px] font-extrabold text-white">
                {numero}
            </span>
            <div>
                <h2 className="text-base font-bold text-[#17243A] sm:text-lg">
                    {titre}
                </h2>
                <p className="text-xs text-gray-500">{sousTitre}</p>
            </div>
        </div>
    );
}

function MiniStat({
    icone: Icone,
    label,
    valeur,
}: {
    icone: typeof FilePlus2;
    label: string;
    valeur: number;
}) {
    return (
        <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10 text-white/90">
                <Icone size={16} />
            </div>
            <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-white/50">
                    {label}
                </p>
                <p className="text-lg font-extrabold tabular-nums text-white">
                    {valeur.toString().padStart(2, '0')}
                </p>
            </div>
        </div>
    );
}

function StatutCard({
    label,
    valeur,
    total,
    icone: Icone,
    accent,
    pulse = false,
}: {
    label: string;
    valeur: number;
    total: number;
    icone: typeof FilePlus2;
    accent: 'amber' | 'sky' | 'emerald' | 'bordeaux';
    pulse?: boolean;
}) {
    const styles = {
        amber: {
            icone: 'bg-amber-50 text-amber-600',
            barre: 'bg-amber-500',
            texte: 'text-amber-700',
        },
        sky: {
            icone: 'bg-sky-50 text-sky-600',
            barre: 'bg-sky-500',
            texte: 'text-sky-700',
        },
        emerald: {
            icone: 'bg-emerald-50 text-emerald-600',
            barre: 'bg-emerald-500',
            texte: 'text-emerald-700',
        },
        bordeaux: {
            icone: 'bg-[#FBEDEF] text-[#8F1728]',
            barre: 'bg-[#8F1728]',
            texte: 'text-[#8F1728]',
        },
    }[accent];

    const pourcentage = total > 0 ? Math.round((valeur / total) * 100) : 0;

    return (
        <div className="group min-w-0 rounded-2xl border border-gray-200/70 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md">
            <div className="flex items-start justify-between">
                <div
                    className={`flex h-10 w-10 items-center justify-center rounded-xl ${styles.icone} transition-transform duration-300 group-hover:scale-110`}
                >
                    <Icone size={19} />
                </div>
                {pulse && (
                    <span className="relative flex h-2 w-2">
                        <span className="absolute inline-flex h-2 w-2 animate-ping rounded-full bg-[#8F1728]/60" />
                        <span className="relative inline-flex h-2 w-2 rounded-full bg-[#8F1728]" />
                    </span>
                )}
            </div>

            <p className="mt-4 text-xs font-medium text-gray-500">{label}</p>

            <div className="mt-1 flex items-baseline gap-2">
                <p className="text-3xl font-extrabold tracking-tight text-[#17243A] tabular-nums">
                    {valeur.toString().padStart(2, '0')}
                </p>
                <span className={`text-xs font-bold ${styles.texte}`}>
                    {pourcentage}%
                </span>
            </div>

            <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
                <div
                    className={`h-full rounded-full ${styles.barre} transition-all duration-1000`}
                    style={{ width: `${pourcentage}%` }}
                />
            </div>
        </div>
    );
}

function LigneDemande({ demande }: { demande: Demande }) {
    const s = statuts[demande.statut];
    const groupe = `${demande.groupe_sanguin}${demande.rhesus === 'positif' ? '+' : '-'}`;
    const u = demande.niveau_urgence ? urgences[demande.niveau_urgence] : null;

    return (
        <li>
            <Link
                href={`/demandeur/demandes/${demande.id}`}
                className="group flex min-w-0 items-center gap-4 px-5 py-4 transition hover:bg-[#FFFCFC] focus:bg-[#FFFCFC] focus:outline-none"
            >
                <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#FBEDEF] text-base font-extrabold text-[#8F1728] transition-transform group-hover:scale-105">
                    {groupe}
                    {demande.niveau_urgence === 'critique' && (
                        <span className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full border-2 border-white bg-[#8F1728]">
                            <span className="absolute inset-0 animate-ping rounded-full bg-[#8F1728]/60" />
                        </span>
                    )}
                </div>

                <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                        <p className="font-bold text-[#17243A]">
                            Demande #{demande.id}
                        </p>
                        <span
                            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${s.fond} ${s.texte}`}
                        >
                            <span
                                className={`h-1.5 w-1.5 rounded-full ${s.point}`}
                            />
                            {s.label}
                        </span>
                        {u && (
                            <span
                                className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${u.classe}`}
                            >
                                {u.label}
                            </span>
                        )}
                    </div>

                    <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-500">
                        <span className="inline-flex items-center gap-1">
                            <Droplet size={12} className="text-[#8F1728]" />
                            {demande.quantite_poches}{' '}
                            {demande.quantite_poches > 1 ? 'poches' : 'poche'}
                        </span>
                        <span className="inline-flex items-center gap-1">
                            <MapPin size={12} />
                            {demande.ville}
                        </span>
                        <span className="inline-flex items-center gap-1">
                            <CalendarDays size={12} />
                            {formaterDate(demande.date_besoin)}
                        </span>
                    </div>
                </div>

                <ArrowUpRight
                    size={17}
                    className="shrink-0 text-gray-300 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#8F1728]"
                />
            </Link>
        </li>
    );
}

function CarteDemande({ demande }: { demande: Demande }) {
    const s = statuts[demande.statut];
    const groupe = `${demande.groupe_sanguin}${demande.rhesus === 'positif' ? '+' : '-'}`;
    const u = demande.niveau_urgence ? urgences[demande.niveau_urgence] : null;

    return (
        <Link
            href={`/demandeur/demandes/${demande.id}`}
            className="group block min-w-0 rounded-2xl border border-gray-200/70 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-[#F1D9DD] hover:shadow-md"
        >
            <div className="flex items-start justify-between">
                <div className="relative flex h-12 w-12 items-center justify-center rounded-xl bg-[#FBEDEF] text-base font-extrabold text-[#8F1728]">
                    {groupe}
                    {demande.niveau_urgence === 'critique' && (
                        <span className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full border-2 border-white bg-[#8F1728]">
                            <span className="absolute inset-0 animate-ping rounded-full bg-[#8F1728]/60" />
                        </span>
                    )}
                </div>
                <span
                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${s.fond} ${s.texte}`}
                >
                    <span className={`h-1.5 w-1.5 rounded-full ${s.point}`} />
                    {s.label}
                </span>
            </div>

            <p className="mt-4 font-bold text-[#17243A]">
                Demande #{demande.id}
            </p>

            {u && (
                <span
                    className={`mt-1.5 inline-block rounded-full px-2 py-0.5 text-[10px] font-bold ${u.classe}`}
                >
                    {u.label}
                </span>
            )}

            <div className="mt-3 space-y-1.5 text-xs text-gray-500">
                <div className="flex items-center gap-1.5">
                    <Droplet size={12} className="text-[#8F1728]" />
                    {demande.quantite_poches}{' '}
                    {demande.quantite_poches > 1 ? 'poches' : 'poche'}
                </div>
                <div className="flex items-center gap-1.5">
                    <MapPin size={12} />
                    {demande.ville}
                </div>
                <div className="flex items-center gap-1.5">
                    <CalendarDays size={12} />
                    {formaterDate(demande.date_besoin)}
                </div>
            </div>

            <div className="mt-4 flex items-center justify-end text-xs font-semibold text-[#8F1728]">
                Voir le détail
                <ArrowRight
                    size={13}
                    className="ml-1 transition-transform group-hover:translate-x-0.5"
                />
            </div>
        </Link>
    );
}

function ActionRapide({
    href,
    icone: Icone,
    titre,
    description,
    accent = false,
}: {
    href: string;
    icone: typeof FilePlus2;
    titre: string;
    description: string;
    accent?: boolean;
}) {
    return (
        <Link
            href={href}
            className={`group flex min-w-0 items-center gap-3 rounded-xl border p-3.5 transition active:scale-[0.98] ${
                accent
                    ? 'border-[#F1D9DD] bg-[#FBEDEF] hover:bg-[#F8E1E5]'
                    : 'border-gray-200/70 bg-white hover:border-gray-300 hover:bg-gray-50'
            }`}
        >
            <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                    accent
                        ? 'bg-white text-[#8F1728]'
                        : 'bg-gray-50 text-gray-600'
                }`}
            >
                <Icone size={17} />
            </div>

            <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-[#17243A]">{titre}</p>
                <p className="text-[11px] text-gray-500">{description}</p>
            </div>

            <ArrowRight
                size={15}
                className="shrink-0 text-gray-400 transition-transform group-hover:translate-x-0.5"
            />
        </Link>
    );
}