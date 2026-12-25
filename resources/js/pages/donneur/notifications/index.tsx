import { Head, router } from '@inertiajs/react';
import { useState } from 'react';
import {
    Bell,
    CheckCheck,
    Droplet,
    Calendar,
    AlertTriangle,
    Heart,
    Filter,
    CheckCircle2,
    XCircle,
    ClipboardCheck,
} from 'lucide-react';
import DonneurLayout from '@/layouts/donneur/layout';

interface Notification {
    id: number;
    titre: string;
    contenu: string;
    type: string;
    lue: boolean;
    lue_le: string | null;
    created_at: string | null;
}

interface Pagination {
    data: Notification[];
    current_page: number;
    last_page: number;
    links: {
        url: string | null;
        label: string;
        active: boolean;
    }[];
}

interface Statistiques {
    total: number;
    non_lues: number;
    lues: number;
}

interface Props {
    notifications: Pagination;
    statistiques: Statistiques;
}

export default function Notifications({
    notifications,
    statistiques,
}: Props) {
    const [filtre, setFiltre] = useState<'toutes' | 'non_lues'>('toutes');

    const listeNotifications = notifications?.data ?? [];

    const afficher = listeNotifications.filter((notification) =>
        filtre === 'toutes' ? true : !notification.lue
    );

    const marquerCommeLue = (id: number) => {
        router.patch(
            `/donneur/notifications/${id}/lue`,
            {},
            {
                preserveScroll: true,
            }
        );
    };

    const toutMarquerCommeLu = () => {
        router.patch(
            '/donneur/notifications/lire-toutes',
            {},
            {
                preserveScroll: true,
            }
        );
    };

    const icone = (type: string) => {
        switch (type) {
            case 'nouvelle_demande':
                return <Droplet className="text-rose-600" size={21} />;

            case 'nouvelle_reponse':
                return <Heart className="text-pink-600" size={21} />;

            case 'reponse_acceptee':
                return <CheckCircle2 className="text-green-600" size={21} />;

            case 'reponse_refusee':
                return <XCircle className="text-red-600" size={21} />;

            case 'demande_satisfaite':
                return <CheckCheck className="text-green-600" size={21} />;

            case 'demande_annulee':
                return <AlertTriangle className="text-amber-600" size={21} />;

            case 'rappel':
                return <Calendar className="text-amber-600" size={21} />;

            default:
                return <Bell className="text-gray-500" size={21} />;
        }
    };

    return (
        <DonneurLayout>
            <Head title="Notifications - Hemora" />

            <div className="min-h-screen">

                {/* EN-TÊTE */}
                <header className="border-b border-gray-100 bg-white px-6 py-7 lg:px-10">
                    <p className="text-sm font-semibold text-red-600">
                        Espace donneur
                    </p>

                    <h1 className="mt-1 text-2xl font-bold text-gray-900">
                        Notifications
                    </h1>

                    <p className="mt-2 text-sm text-gray-500">
                        Restez informé des demandes et des actualités Hemora.
                    </p>
                </header>

                <div className="space-y-7 px-6 py-8 lg:px-10">

                    {/* STATISTIQUES */}
                    <div className="grid gap-4 sm:grid-cols-3">

                        <div className="rounded-2xl border border-gray-100 bg-white p-5">
                            <div className="flex items-center justify-between">
                                <p className="text-sm text-gray-500">
                                    Total des notifications
                                </p>

                                <Bell className="text-gray-400" size={21} />
                            </div>

                            <p className="mt-3 text-3xl font-bold text-gray-900">
                                {statistiques.total.toString().padStart(2, '0')}
                            </p>
                        </div>

                        <div className="rounded-2xl border border-rose-100 bg-rose-50/50 p-5">
                            <div className="flex items-center justify-between">
                                <p className="text-sm text-gray-500">
                                    Notifications non lues
                                </p>

                                <Bell className="text-rose-600" size={21} />
                            </div>

                            <p className="mt-3 text-3xl font-bold text-rose-600">
                                {statistiques.non_lues.toString().padStart(2, '0')}
                            </p>
                        </div>

                        <div className="rounded-2xl border border-gray-100 bg-white p-5">
                            <div className="flex items-center justify-between">
                                <p className="text-sm text-gray-500">
                                    Notifications lues
                                </p>

                                <CheckCheck className="text-green-600" size={21} />
                            </div>

                            <p className="mt-3 text-3xl font-bold text-gray-900">
                                {statistiques.lues.toString().padStart(2, '0')}
                            </p>
                        </div>
                    </div>

                    {/* LISTE DES NOTIFICATIONS */}
                    <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">

                        <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                            <div>
                                <h2 className="text-lg font-bold text-gray-900">
                                    Toutes les notifications
                                </h2>

                                <p className="mt-1 text-sm text-gray-500">
                                    Consultez les actualités de votre compte.
                                </p>
                            </div>

                            <div className="flex flex-wrap items-center gap-3">

                                <div className="flex items-center gap-2">
                                    <Filter size={18} className="text-gray-400" />

                                    <select
                                        value={filtre}
                                        onChange={(e) =>
                                            setFiltre(
                                                e.target.value as 'toutes' | 'non_lues'
                                            )
                                        }
                                        className="rounded-xl border border-gray-200 px-3 py-3 text-sm text-gray-700 outline-none transition focus:border-red-400"
                                    >
                                        <option value="toutes">Toutes</option>
                                        <option value="non_lues">Non lues</option>
                                    </select>
                                </div>

                                <button
                                    type="button"
                                    onClick={toutMarquerCommeLu}
                                    disabled={statistiques.non_lues === 0}
                                    className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 px-4 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    <CheckCheck size={17} />
                                    Tout marquer comme lu
                                </button>
                            </div>
                        </div>

                        {/* NOTIFICATIONS */}
                        <div className="divide-y divide-gray-100">

                            {afficher.map((notification) => (
                                <div
                                    key={notification.id}
                                    className={`flex flex-col gap-4 rounded-xl px-4 py-5 transition sm:flex-row ${
                                        !notification.lue
                                            ? 'bg-rose-50/50'
                                            : 'bg-white'
                                    }`}
                                >
                                    {/* ICÔNE */}
                                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gray-100">
                                        {icone(notification.type)}
                                    </div>

                                    {/* CONTENU */}
                                    <div className="min-w-0 flex-1">

                                        <div className="flex flex-wrap items-center gap-2">
                                            <h3 className="font-semibold text-gray-900">
                                                {notification.titre}
                                            </h3>

                                            {!notification.lue && (
                                                <span className="rounded-full bg-rose-100 px-2.5 py-1 text-xs font-semibold text-rose-700">
                                                    Non lue
                                                </span>
                                            )}
                                        </div>

                                        <p className="mt-2 text-sm leading-6 text-gray-600">
                                            {notification.contenu}
                                        </p>

                                        <p className="mt-3 flex items-center gap-1.5 text-xs text-gray-400">
                                            <Calendar size={14} />
                                            {notification.created_at ?? ''}
                                        </p>
                                    </div>

                                    {/* ACTION */}
                                    {!notification.lue && (
                                        <div className="flex shrink-0 items-center sm:justify-end">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    marquerCommeLue(notification.id)
                                                }
                                                className="text-sm font-semibold text-red-600 transition hover:text-red-700 hover:underline"
                                            >
                                                Marquer comme lue
                                            </button>
                                        </div>
                                    )}
                                </div>
                            ))}

                            {/* AUCUNE NOTIFICATION */}
                            {afficher.length === 0 && (
                                <div className="rounded-xl border border-dashed border-gray-200 px-6 py-14 text-center">
                                    <Bell
                                        className="mx-auto text-gray-300"
                                        size={35}
                                    />

                                    <h3 className="mt-4 font-semibold text-gray-800">
                                        Aucune notification à afficher
                                    </h3>

                                    <p className="mt-2 text-sm text-gray-500">
                                        {filtre === 'non_lues'
                                            ? 'Vous avez lu toutes vos notifications.'
                                            : 'Vous n’avez pas encore reçu de notification.'}
                                    </p>
                                </div>
                            )}
                        </div>

                        {/* PAGINATION */}
                        {notifications.last_page > 1 && (
                            <div className="mt-6 flex flex-wrap justify-center gap-2 border-t border-gray-100 pt-5">
                                {notifications.links.map((link, index) => (
                                    <button
                                        key={index}
                                        type="button"
                                        disabled={!link.url}
                                        onClick={() => {
                                            if (link.url) {
                                                router.visit(link.url, {
                                                    preserveScroll: true,
                                                });
                                            }
                                        }}
                                        className={`rounded-lg border px-3 py-2 text-sm transition ${
                                            link.active
                                                ? 'border-red-600 bg-red-600 text-white'
                                                : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                                        } disabled:cursor-not-allowed disabled:opacity-40`}
                                        dangerouslySetInnerHTML={{
                                            __html: link.label,
                                        }}
                                    />
                                ))}
                            </div>
                        )}
                    </section>

                    {/* INFORMATION */}
                    <div className="flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4">
                        <ClipboardCheck
                            className="mt-0.5 shrink-0 text-blue-600"
                            size={20}
                        />

                        <p className="text-xs leading-5 text-blue-800">
                            Vos notifications sont enregistrées dans votre compte
                            Hemora. Vous pouvez consulter vos notifications lues et
                            non lues à tout moment.
                        </p>
                    </div>

                </div>
            </div>
        </DonneurLayout>
    );
}