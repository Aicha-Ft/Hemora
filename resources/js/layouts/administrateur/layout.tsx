
import { Link, router, usePage } from '@inertiajs/react';
import {
    LayoutDashboard,
    Users,
    ClipboardList,
    UserRound,
    LogOut,
    Droplet,
    ShieldCheck,
    HeartPulse,
} from 'lucide-react';
import type { PropsWithChildren } from 'react';

const navigation = [
    {
        titre: 'Tableau de bord',
        href: '/administrateur/dashboard',
        icone: LayoutDashboard,
    },
    {
        titre: 'Gestion des utilisateurs',
        href: '/administrateur/utilisateurs',
        icone: Users,
    },
    {
        titre: 'Demandes de sang',
        href: '/administrateur/demandes',
        icone: ClipboardList,
    },
    {
        titre: 'Mon profil',
        href: '/administrateur/profil',
        icone: UserRound,
    },
];

export default function AdministrateurLayout({
    children,
}: PropsWithChildren) {
    const { url } = usePage();

    const deconnexion = () => {
        router.post('/logout');
    };

    return (
        <div className="min-h-screen bg-gray-50 md:flex">
            <aside className="flex w-full flex-col border-r border-gray-100 bg-white md:fixed md:inset-y-0 md:w-64">
                {/* Logo */}
                <div className="flex h-20 items-center gap-3 border-b border-gray-100 px-6">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-600 text-white">
                        <Droplet size={25} />
                    </div>

                    <div>
                        <h1 className="text-2xl font-extrabold tracking-tight text-gray-900">
                            Hemora
                        </h1>
                        <p className="text-xs text-gray-400">
                            Espace administrateur
                        </p>
                    </div>
                </div>

                {/* Navigation */}
                <nav className="flex-1 space-y-2 overflow-y-auto p-4">
                    <p className="mb-4 px-3 text-xs font-bold uppercase tracking-wider text-gray-400">
                        Administration
                    </p>

                    {navigation.map((item) => {
                        const active =
                            url === item.href ||
                            (item.href !== '/administrateur/dashboard' &&
                                url.startsWith(item.href));

                        const Icone = item.icone;

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                                    active
                                        ? 'bg-red-50 text-red-700'
                                        : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
                                }`}
                            >
                                <Icone size={19} />
                                {item.titre}
                            </Link>
                        );
                    })}
                </nav>

                {/* Bas de sidebar */}
                <div className="border-t border-gray-100 p-4">
                    <div className="mb-4 flex items-center gap-3 rounded-xl bg-red-50 p-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-red-600">
                            <ShieldCheck size={18} />
                        </div>

                        <div>
                            <p className="text-xs font-semibold text-gray-800">
                                Administration Hemora
                            </p>
                            <p className="text-xs text-gray-500">
                                Gestion de la plateforme
                            </p>
                        </div>
                    </div>

                    <button
                        onClick={deconnexion}
                        className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-gray-500 transition hover:bg-red-50 hover:text-red-600"
                    >
                        <LogOut size={19} />
                        Déconnexion
                    </button>

                    <p className="mt-4 text-center text-xs text-gray-400">
                        © 2026 Hemora
                    </p>
                </div>
            </aside>

            <main className="min-w-0 flex-1 md:ml-64">
                {children}
            </main>
        </div>
    );
}
