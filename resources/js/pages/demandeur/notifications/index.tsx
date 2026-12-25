
import { Head, router } from "@inertiajs/react";
import {
    Bell,
    BellRing,
    Check,
    CheckCheck,
    Clock,
    Inbox,
    Info,
    AlertTriangle,
    HeartPulse,
    ChevronLeft,
    ChevronRight,
    Droplet,
} from "lucide-react";
import DemandeurLayout from "@/layouts/demandeur/layout";

interface Demande {
    id: number;
    nom_beneficiaire: string;
    groupe_sanguin: string;
    rhesus: string;
}

interface Notification {
    id: number;
    titre: string;
    contenu: string;
    type: string;
    lue: boolean;
    lue_le: string | null;
    created_at: string | null;
    demande: Demande | null;
}

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface PaginationData {
    data: Notification[];
    current_page: number;
    last_page: number;
    links: PaginationLink[];
    total: number;
}

interface Props {
    notifications: PaginationData;
    statistiques: {
        total: number;
        non_lues: number;
        lues: number;
    };
}

const getTypeStyle = (type: string) => {
    switch (type?.toLowerCase()) {
        case "urgence":
        case "urgent":
            return {
                icon: AlertTriangle,
                color: "text-red-600",
                background: "bg-red-50",
                label: "Urgence",
            };

        case "nouvelle_reponse":
        case "reponse_don":
        case "don":
            return {
                icon: HeartPulse,
                color: "text-emerald-600",
                background: "bg-emerald-50",
                label: "Nouveau donneur intéressé",
            };

        case "reponse_acceptee":
            return {
                icon: CheckCheck,
                color: "text-emerald-600",
                background: "bg-emerald-50",
                label: "Réponse acceptée",
            };

        case "reponse_refusee":
            return {
                icon: Info,
                color: "text-orange-600",
                background: "bg-orange-50",
                label: "Réponse refusée",
            };

        case "demande_satisfaite":
            return {
                icon: CheckCheck,
                color: "text-emerald-600",
                background: "bg-emerald-50",
                label: "Demande satisfaite",
            };

        case "demande_annulee":
            return {
                icon: AlertTriangle,
                color: "text-red-600",
                background: "bg-red-50",
                label: "Demande annulée",
            };

        case "rappel":
            return {
                icon: Clock,
                color: "text-amber-600",
                background: "bg-amber-50",
                label: "Rappel",
            };

        default:
            return {
                icon: Info,
                color: "text-blue-600",
                background: "bg-blue-50",
                label: "Information",
            };
    }
};

export default function NotificationsIndex({
    notifications,
    statistiques,
}: Props) {
    const marquerCommeLue = (id: number) => {
        router.patch(
            `/demandeur/notifications/${id}/lue`,
            {},
            {
                preserveScroll: true,
            }
        );
    };

    const marquerToutesCommeLues = () => {
        router.patch(
            "/demandeur/notifications/lire-toutes",
            {},
            {
                preserveScroll: true,
            }
        );
    };

    return (
        <DemandeurLayout>
            <Head title="Mes notifications" />

            <div className="space-y-7">
                {/* En-tête */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <div className="mb-2 flex items-center gap-2 text-sm font-medium text-[#8F1728]">
                            <Bell size={17} />
                            Centre de notifications
                        </div>

                        <h1 className="text-2xl font-bold text-[#17243A] sm:text-3xl">
                            Mes notifications
                        </h1>

                        <p className="mt-2 text-sm text-gray-500">
                            Retrouvez les informations et les mises à jour
                            concernant vos demandes de sang.
                        </p>
                    </div>

                    {statistiques.non_lues > 0 && (
                        <button
                            type="button"
                            onClick={marquerToutesCommeLues}
                            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#8F1728]/20 bg-white px-4 py-2.5 text-sm font-semibold text-[#8F1728] transition hover:bg-red-50"
                        >
                            <CheckCheck size={17} />
                            Tout marquer comme lu
                        </button>
                    )}
                </div>

                {/* Statistiques */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500">
                                    Total
                                </p>
                                <p className="mt-2 text-3xl font-bold text-[#17243A]">
                                    {statistiques.total}
                                </p>
                            </div>
                            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                                <Inbox size={23} />
                            </div>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500">
                                    Non lues
                                </p>
                                <p className="mt-2 text-3xl font-bold text-[#8F1728]">
                                    {statistiques.non_lues}
                                </p>
                            </div>
                            <div className="rounded-xl bg-red-50 p-3 text-[#8F1728]">
                                <BellRing size={23} />
                            </div>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500">
                                    Lues
                                </p>
                                <p className="mt-2 text-3xl font-bold text-emerald-600">
                                    {statistiques.lues}
                                </p>
                            </div>
                            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
                                <CheckCheck size={23} />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Liste des notifications */}
                <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
                    <div className="flex items-center justify-between border-b border-gray-100 px-5 py-5 sm:px-6">
                        <div>
                            <h2 className="font-bold text-[#17243A]">
                                Toutes les notifications
                            </h2>
                            <p className="mt-1 text-xs text-gray-500">
                                {statistiques.non_lues} notification(s) non
                                lue(s)
                            </p>
                        </div>

                        <Bell size={20} className="text-[#8F1728]" />
                    </div>

                    {notifications.data.length === 0 ? (
                        <div className="flex flex-col items-center px-5 py-16 text-center">
                            <div className="mb-4 rounded-full bg-gray-50 p-5">
                                <Inbox
                                    size={35}
                                    className="text-gray-400"
                                />
                            </div>

                            <h3 className="font-semibold text-[#17243A]">
                                Aucune notification
                            </h3>

                            <p className="mt-2 max-w-sm text-sm text-gray-500">
                                Vous n'avez pas encore reçu de notification.
                                Les mises à jour de vos demandes apparaîtront
                                ici.
                            </p>
                        </div>
                    ) : (
                        <div className="divide-y divide-gray-100">
                            {notifications.data.map((notification) => {
                                const style = getTypeStyle(notification.type);
                                const TypeIcon = style.icon;

                                const estNouvelleReponse =
                                    notification.type === "nouvelle_reponse";

                                return (
                                    <div
                                        key={notification.id}
                                        className={`flex gap-4 px-5 py-5 transition hover:bg-gray-50 sm:px-6 ${
                                            !notification.lue
                                                ? "bg-red-50/30"
                                                : ""
                                        }`}
                                    >
                                        <div
                                            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${style.background} ${style.color}`}
                                        >
                                            <TypeIcon size={21} />
                                        </div>

                                        <div className="min-w-0 flex-1">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <h3 className="font-semibold text-[#17243A]">
                                                    {notification.titre}
                                                </h3>

                                                {!notification.lue && (
                                                    <span className="rounded-full bg-red-100 px-2.5 py-1 text-[10px] font-bold text-[#8F1728]">
                                                        NOUVEAU
                                                    </span>
                                                )}
                                            </div>

                                            <p className="mt-2 text-sm leading-6 text-gray-600">
                                                {notification.contenu}
                                            </p>

                                            {notification.demande && (
                                                <div
                                                    className={`mt-3 rounded-xl border px-3 py-3 ${
                                                        estNouvelleReponse
                                                            ? "border-emerald-100 bg-emerald-50/60"
                                                            : "border-gray-100 bg-gray-50"
                                                    }`}
                                                >
                                                    <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-gray-700">
                                                        <Droplet
                                                            size={15}
                                                            className={
                                                                estNouvelleReponse
                                                                    ? "text-emerald-600"
                                                                    : "text-[#8F1728]"
                                                            }
                                                        />
                                                        Demande concernée
                                                    </div>

                                                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-gray-600">
                                                        <span className="font-semibold">
                                                            Demande #
                                                            {notification.demande.id}
                                                        </span>

                                                        <span>•</span>

                                                        <span className="font-bold text-[#8F1728]">
                                                            {
                                                                notification
                                                                    .demande
                                                                    .groupe_sanguin
                                                            }
                                                            {notification.demande.rhesus ===
                                                            "positif"
                                                                ? "+"
                                                                : "-"}
                                                        </span>

                                                        <span>•</span>

                                                        <span>
                                                            {
                                                                notification
                                                                    .demande
                                                                    .nom_beneficiaire
                                                            }
                                                        </span>
                                                    </div>

                                                    {estNouvelleReponse && (
                                                        <p className="mt-2 text-xs font-medium text-emerald-700">
                                                            Un donneur souhaite
                                                            participer à cette
                                                            demande. Consultez
                                                            les réponses reçues
                                                            depuis la gestion de
                                                            vos demandes.
                                                        </p>
                                                    )}
                                                </div>
                                            )}

                                            <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-gray-400">
                                                <span>
                                                    {notification.created_at ??
                                                        "Date inconnue"}
                                                </span>

                                                <span>•</span>

                                                <span className={style.color}>
                                                    {style.label}
                                                </span>
                                            </div>
                                        </div>

                                        {!notification.lue && (
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    marquerCommeLue(
                                                        notification.id
                                                    )
                                                }
                                                title="Marquer comme lue"
                                                aria-label="Marquer comme lue"
                                                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-gray-400 transition hover:bg-emerald-50 hover:text-emerald-600"
                                            >
                                                <Check size={19} />
                                            </button>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    )}

                    {/* Pagination */}
                    {notifications.last_page > 1 && (
                        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 px-5 py-4 sm:px-6">
                            <p className="text-xs text-gray-500">
                                Page {notifications.current_page} sur{" "}
                                {notifications.last_page}
                            </p>

                            <div className="flex flex-wrap items-center gap-1">
                                {notifications.links.map((link, index) => {
                                    const isPrevious = index === 0;
                                    const isNext =
                                        index ===
                                        notifications.links.length - 1;

                                    if (!link.url) {
                                        return (
                                            <span
                                                key={index}
                                                className="flex h-9 min-w-9 items-center justify-center rounded-lg px-2 text-xs text-gray-300"
                                            >
                                                {isPrevious ? (
                                                    <ChevronLeft size={17} />
                                                ) : isNext ? (
                                                    <ChevronRight size={17} />
                                                ) : (
                                                    <span
                                                        dangerouslySetInnerHTML={{
                                                            __html: link.label,
                                                        }}
                                                    />
                                                )}
                                            </span>
                                        );
                                    }

                                    return (
                                        <button
                                            key={index}
                                            type="button"
                                            onClick={() =>
                                                router.visit(link.url!)
                                            }
                                            className={`flex h-9 min-w-9 items-center justify-center rounded-lg px-2 text-xs font-medium transition ${
                                                link.active
                                                    ? "bg-[#8F1728] text-white"
                                                    : "text-gray-600 hover:bg-gray-100"
                                            }`}
                                        >
                                            {isPrevious ? (
                                                <ChevronLeft size={17} />
                                            ) : isNext ? (
                                                <ChevronRight size={17} />
                                            ) : (
                                                <span
                                                    dangerouslySetInnerHTML={{
                                                        __html: link.label,
                                                    }}
                                                />
                                            )}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </DemandeurLayout>
    );
}
