
import { Head } from '@inertiajs/react';
import { dashboard } from '@/routes';

const indicateurs = [
    {
        titre: 'Donneurs inscrits',
        valeur: '—',
        description: 'Nombre total de donneurs',
    },
    {
        titre: 'Demandes de sang',
        valeur: '—',
        description: 'Demandes enregistrées',
    },
    {
        titre: 'Dons réalisés',
        valeur: '—',
        description: 'Dons confirmés',
    },
];

export default function Dashboard() {
    return (
        <>
            <Head title="Tableau de bord" />

            <div className="min-h-screen space-y-8 p-4 md:p-8">

                {/* En-tête */}
                <section>
                    <p className="text-sm font-semibold uppercase tracking-wider text-rose-700">
                        HEMORA
                    </p>

                    <h1 className="mt-2 text-2xl font-bold text-slate-900 dark:text-white md:text-3xl">
                        Bienvenue sur votre espace
                    </h1>

                    <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                        Votre plateforme intelligente de don de sang et de solidarité.
                    </p>
                </section>

                {/* Présentation */}
                <section className="rounded-2xl bg-rose-900 p-6 text-white shadow-sm md:p-8">
                    <p className="text-sm font-medium text-rose-100">
                        Ensemble, nous pouvons sauver des vies.
                    </p>

                    <h2 className="mt-3 text-2xl font-bold md:text-3xl">
                        Chaque don compte.
                    </h2>

                    <p className="mt-3 max-w-2xl text-sm leading-6 text-rose-100">
                        HEMORA facilite la mise en relation entre les personnes
                        ayant besoin de sang et les donneurs volontaires grâce
                        à une plateforme centralisée et à l'intelligence artificielle.
                    </p>
                </section>

                {/* Indicateurs */}
                <section>
                    <h2 className="mb-4 text-lg font-semibold text-slate-900 dark:text-white">
                        Vue d'ensemble
                    </h2>

                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                        {indicateurs.map((indicateur) => (
                            <div
                                key={indicateur.titre}
                                className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900"
                            >
                                <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                                    {indicateur.titre}
                                </p>

                                <p className="mt-3 text-3xl font-bold text-slate-900 dark:text-white">
                                    {indicateur.valeur}
                                </p>

                                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                                    {indicateur.description}
                                </p>
                            </div>
                        ))}
                    </div>

                    <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                        Les indicateurs seront connectés aux données réelles de la base de données.
                    </p>
                </section>

                {/* Présentation des fonctionnalités */}
                <section>
                    <h2 className="mb-4 text-lg font-semibold text-slate-900 dark:text-white">
                        Les fonctionnalités de HEMORA
                    </h2>

                    <div className="grid gap-4 md:grid-cols-3">
                        <div className="rounded-xl border border-slate-200 p-5 dark:border-slate-700">
                            <h3 className="font-semibold text-slate-900 dark:text-white">
                                Espace donneur
                            </h3>
                            <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
                                Gestion du profil, disponibilité et consultation des demandes de sang.
                            </p>
                        </div>

                        <div className="rounded-xl border border-slate-200 p-5 dark:border-slate-700">
                            <h3 className="font-semibold text-slate-900 dark:text-white">
                                Espace demandeur
                            </h3>
                            <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
                                Publication des demandes de sang et suivi des réponses des donneurs.
                            </p>
                        </div>

                        <div className="rounded-xl border border-slate-200 p-5 dark:border-slate-700">
                            <h3 className="font-semibold text-slate-900 dark:text-white">
                                Intelligence artificielle
                            </h3>
                            <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
                                Classement des donneurs selon la compatibilité prévalidée,
                                la localisation et la disponibilité.
                            </p>
                        </div>
                    </div>
                </section>

            </div>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [
        {
            title: 'Tableau de bord',
            href: dashboard(),
        },
    ],
};
