
import { Link } from '@inertiajs/react';
import {
    Droplet,
    Heart,
    ShieldCheck,
    Activity,
    ArrowRight,
} from 'lucide-react';
import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';

export default function AuthSplitLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    return (
        <div className="min-h-screen bg-slate-50 lg:grid lg:grid-cols-2">

            {/* Panneau gauche */}
            <section className="relative hidden min-h-screen overflow-hidden bg-[#80152b] px-12 py-10 text-white lg:flex lg:flex-col lg:justify-between xl:px-16">

                {/* Décoration */}
                <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full border border-white/10" />
                <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full border border-white/10" />
                <div className="absolute -bottom-40 -left-32 h-96 w-96 rounded-full bg-white/5" />

                {/* Logo */}
                <Link href={home()} className="relative z-10 flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-[#80152b] shadow-lg">
                        <Droplet size={29} fill="currentColor" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-black tracking-[0.18em]">
                            HEMORA
                        </h1>
                        <p className="text-xs tracking-widest text-rose-200">
                            DONNER DU SANG, SAUVER DES VIES
                        </p>
                    </div>
                </Link>

                {/* Présentation */}
                <div className="relative z-10 max-w-lg">
                    <div className="mb-7 flex h-20 w-20 items-center justify-center rounded-3xl border border-white/20 bg-white/10">
                        <Heart size={42} strokeWidth={1.5} />
                    </div>

                    <p className="mb-4 text-sm font-semibold uppercase tracking-[0.25em] text-rose-200">
                        Ensemble, faisons la différence
                    </p>

                    <h2 className="text-4xl font-bold leading-tight xl:text-5xl">
                        Une simple
                        <span className="block text-rose-200">
                            goutte de sang
                        </span>
                        peut sauver une vie.
                    </h2>

                    <p className="mt-6 max-w-md text-base leading-8 text-rose-100">
                        Hemora facilite la mise en relation entre les personnes
                        qui ont besoin de sang et les donneurs volontaires.
                        Rejoignez une communauté solidaire.
                    </p>

                    <div className="mt-10 space-y-5">
                        <div className="flex items-center gap-4">
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10">
                                <Activity size={21} />
                            </div>
                            <div>
                                <p className="font-semibold">Un réseau solidaire</p>
                                <p className="text-sm text-rose-200">
                                    Donneurs et demandeurs connectés.
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-4">
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10">
                                <ShieldCheck size={21} />
                            </div>
                            <div>
                                <p className="font-semibold">Une plateforme sécurisée</p>
                                <p className="text-sm text-rose-200">
                                    Vos informations restent protégées.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Bas du panneau */}
                <div className="relative z-10 flex items-center justify-between border-t border-white/20 pt-6 text-xs text-rose-200">
                    <span>© 2026 Hemora</span>
                    <span>Chaque don compte.</span>
                </div>
            </section>

            {/* Panneau droit */}
            <main className="flex min-h-screen items-center justify-center px-5 py-10 sm:px-10 lg:px-12">

                <div className="w-full max-w-[500px]">

                    {/* Logo mobile */}
                    <Link
                        href={home()}
                        className="mb-10 flex items-center justify-center gap-3 lg:hidden"
                    >
                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#80152b] text-white">
                            <Droplet size={28} fill="currentColor" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-black tracking-[0.18em] text-[#80152b]">
                                HEMORA
                            </h1>
                            <p className="text-[10px] tracking-widest text-slate-500">
                                DONNER DU SANG, SAUVER DES VIES
                            </p>
                        </div>
                    </Link>

                    {/* Titre */}
                    <div className="mb-8">
                        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-100 text-[#80152b]">
                            <Heart size={24} />
                        </div>

                        <h2 className="text-3xl font-bold tracking-tight text-slate-900">
                            {title}
                        </h2>

                        <p className="mt-3 text-sm leading-6 text-slate-500">
                            {description}
                        </p>
                    </div>

                    {/* Formulaire */}
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                        {children}
                    </div>

                    {/* Footer */}
                    <div className="mt-7 flex items-center justify-center gap-2 text-xs text-slate-400">
                        <ShieldCheck size={15} />
                        <span>Votre espace Hemora est sécurisé.</span>
                        <ArrowRight size={13} />
                    </div>
                </div>
            </main>
        </div>
    );
}
