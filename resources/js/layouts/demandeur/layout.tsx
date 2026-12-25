import { Link, router, usePage } from "@inertiajs/react";
import { PropsWithChildren, useState } from "react";
import {
    Activity,
    Bell,
    Droplet,
    Handshake,
    LayoutDashboard,
    LogOut,
    Menu,
    UserRound,
    X,
} from "lucide-react";

const navigation = [
    { titre: "Tableau de bord", href: "/demandeur/dashboard", icone: LayoutDashboard },
    { titre: "Mes demandes", href: "/demandeur/demandes", icone: Activity },
    { titre: "Dons à organiser", href: "/demandeur/dons-a-organiser", icone: Handshake },
    { titre: "Notifications", href: "/demandeur/notifications", icone: Bell, notification: true },
    { titre: "Mon profil", href: "/demandeur/profil", icone: UserRound },
];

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
    notificationsNonLues?: number;
}

export default function DemandeurLayout({ children }: PropsWithChildren) {
    const { url, props } = usePage<PageProps>();
    const [menuOuvert, setMenuOuvert] = useState(false);

    const utilisateur = props.auth?.user;
    const notificationsNonLues = props.notificationsNonLues ?? 0;

    const nomComplet = utilisateur
        ? `${utilisateur.prenom ?? ""} ${utilisateur.nom ?? ""}`.trim()
        : "Demandeur";

    const initiales = utilisateur
        ? `${utilisateur.prenom?.[0] ?? ""}${utilisateur.nom?.[0] ?? ""}`.toUpperCase()
        : "";

    const photoProfil = utilisateur?.photo_profil
        ? utilisateur.photo_profil.startsWith("http") ||
          utilisateur.photo_profil.startsWith("/")
            ? utilisateur.photo_profil
            : `/storage/${utilisateur.photo_profil}`
        : null;

    const deconnexion = () => {
        router.post("/logout");
    };

    const lienActif = (href: string) => {
        if (href === "/demandeur/dashboard") {
            return url === href;
        }

        return url === href || url.startsWith(`${href}/`);
    };

    const compteur = () => {
        if (notificationsNonLues <= 0) return null;

        return (
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1.5 text-[10px] font-bold text-white shadow-sm">
                {notificationsNonLues > 99 ? "99+" : notificationsNonLues}
            </span>
        );
    };

    return (
        <div className="min-h-screen w-full bg-[#F1F3F7]">
            {/* BARRE SUPÉRIEURE DESKTOP */}
            <header className="fixed inset-x-0 top-0 z-40 hidden h-[70px] items-center bg-gradient-to-r from-[#8F1728] via-[#6E1220] to-[#3E0D18] shadow-md shadow-[#3E0D18]/20 md:flex">
                <div className="h-full w-72 shrink-0 border-r border-white/10" />

                <div className="flex-1" />

                <div className="flex shrink-0 items-center gap-3 pr-6">
                    <Link
                        href="/demandeur/notifications"
                        className="relative flex h-10 w-10 items-center justify-center rounded-full text-white/90 transition hover:bg-white/15"
                        aria-label="Notifications"
                    >
                        <Bell size={19} />
                        {notificationsNonLues > 0 && (
                            <span className="absolute -right-1 -top-1">
                                {compteur()}
                            </span>
                        )}
                    </Link>

                    <Link
                        href="/demandeur/profil"
                        className="flex items-center gap-3 rounded-full py-1 pl-3 pr-2 transition hover:bg-white/10"
                    >
                        <div className="text-right">
                            <p className="max-w-40 truncate text-sm font-semibold text-white">
                                {nomComplet}
                            </p>
                            <p className="text-[10px] text-white/60">Mon profil</p>
                        </div>

                        <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-white/40 bg-white">
                            {photoProfil ? (
                                <img
                                    src={photoProfil}
                                    alt={`Photo de ${nomComplet}`}
                                    className="h-full w-full object-cover"
                                />
                            ) : initiales ? (
                                <span className="text-xs font-bold text-[#8F1728]">
                                    {initiales}
                                </span>
                            ) : (
                                <UserRound size={18} className="text-[#8F1728]" />
                            )}
                        </div>
                    </Link>
                </div>
            </header>

            {/* BARRE SUPÉRIEURE MOBILE */}
            <header className="sticky top-0 z-40 flex h-16 items-center justify-between bg-gradient-to-r from-[#8F1728] to-[#5B1220] px-5 shadow-md md:hidden">
                <div className="flex items-center gap-2">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#8F1728]">
                        <Droplet size={19} fill="currentColor" />
                    </div>
                    <span className="text-base font-bold tracking-tight text-white">
                        Espace demandeur
                    </span>
                </div>

                <div className="flex items-center gap-1">
                    <Link
                        href="/demandeur/notifications"
                        className="relative flex h-9 w-9 items-center justify-center rounded-full text-white/90 transition hover:bg-white/15"
                        aria-label="Notifications"
                    >
                        <Bell size={18} />
                        {notificationsNonLues > 0 && (
                            <span className="absolute -right-1 -top-1">
                                {compteur()}
                            </span>
                        )}
                    </Link>

                    <button
                        type="button"
                        onClick={() => setMenuOuvert(!menuOuvert)}
                        className="flex h-9 w-9 items-center justify-center rounded-full text-white transition hover:bg-white/15"
                        aria-label={menuOuvert ? "Fermer le menu" : "Ouvrir le menu"}
                    >
                        {menuOuvert ? <X size={21} /> : <Menu size={21} />}
                    </button>
                </div>
            </header>

            {/* FOND DU MENU MOBILE */}
            {menuOuvert && (
                <button
                    type="button"
                    aria-label="Fermer le menu"
                    onClick={() => setMenuOuvert(false)}
                    className="fixed inset-0 z-40 bg-gray-950/50 md:hidden"
                />
            )}

            {/* SIDEBAR */}
            <aside
                className={`fixed bottom-0 left-0 top-0 z-50 flex w-72 flex-col bg-[#1E1F26] transition-transform duration-300 ease-out md:top-[70px] md:translate-x-0 ${
                    menuOuvert ? "translate-x-0" : "-translate-x-full"
                }`}
            >
                <div className="relative flex flex-col items-center px-4 pt-0">
                    <div className="absolute -top-10 left-1/2 -translate-x-1/2">
                        <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border-4 border-[#1E1F26] bg-white shadow-xl">
                            {photoProfil ? (
                                <img
                                    src={photoProfil}
                                    alt={`Photo de ${nomComplet}`}
                                    className="h-full w-full object-cover"
                                />
                            ) : initiales ? (
                                <span className="text-xl font-extrabold text-[#8F1728]">
                                    {initiales}
                                </span>
                            ) : (
                                <UserRound size={34} className="text-[#8F1728]" />
                            )}
                        </div>
                    </div>

                    <div className="h-12" />

                    <p className="max-w-full truncate text-sm font-bold text-white">
                        {nomComplet}
                    </p>

                    <p className="mt-0.5 text-[11px] text-white/40">
                        Espace demandeur
                    </p>
                </div>

                <div className="mx-5 mt-4 h-px bg-white/5" />

                <nav className="flex-1 overflow-y-auto px-3 pb-5 pt-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                    <ul className="space-y-1">
                        {navigation.map((item) => {
                            const Icone = item.icone;
                            const active = lienActif(item.href);

                            return (
                                <li key={item.href}>
                                    <Link
                                        href={item.href}
                                        onClick={() => setMenuOuvert(false)}
                                        aria-current={active ? "page" : undefined}
                                        className={`group relative flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200 ${
                                            active
                                                ? "bg-white/[0.08] text-white shadow-sm"
                                                : "text-white/55 hover:bg-white/[0.04] hover:text-white"
                                        }`}
                                    >
                                        {active && (
                                            <span className="absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-[#C42D46]" />
                                        )}

                                        <Icone
                                            size={18}
                                            className={
                                                active
                                                    ? "text-[#C42D46]"
                                                    : "text-white/45 group-hover:text-white"
                                            }
                                        />

                                        <span className="flex-1">{item.titre}</span>

                                        {item.notification && compteur()}
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                </nav>

                <div className="border-t border-white/5 p-4">
                    <button
                        type="button"
                        onClick={deconnexion}
                        className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-white/55 transition hover:bg-white/[0.06] hover:text-white"
                    >
                        <LogOut size={18} className="text-white/45" />
                        Déconnexion
                    </button>

                    <p className="mt-3 px-4 text-[10px] text-white/25">
                        © 2026 Hemora
                    </p>
                </div>
            </aside>

            {/* CONTENU PRINCIPAL AVEC ESPACEMENTS UNIFORMES */}
            <main className="min-h-screen min-w-0 md:ml-72 md:pt-[70px]">
                <div className="mx-auto w-full max-w-[1600px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8 xl:px-10">
                    {children}
                </div>
            </main>
        </div>
    );
}
