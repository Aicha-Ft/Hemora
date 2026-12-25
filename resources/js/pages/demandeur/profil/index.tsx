import { Head, useForm, Link } from "@inertiajs/react";
import {
    UserRound,
    Mail,
    Phone,
    Save,
    ShieldCheck,
    User,
    RotateCcw,
    Camera,
    Trash2,
    ImagePlus,
    Heart,
    Droplet,
    CheckCircle2,
    AlertCircle,
    Lock,
    ArrowLeft,
} from "lucide-react";
import DemandeurLayout from "@/layouts/demandeur/layout";
import { useEffect, useRef, useState } from "react";

interface Profil {
    id: number;
    nom: string;
    prenom: string;
    email: string;
    telephone: string | null;
    photo_profil: string | null;
}

interface Props {
    profil: Profil;
}

export default function ProfilIndex({ profil }: Props) {
    const inputPhotoRef = useRef<HTMLInputElement>(null);

    const [apercuPhoto, setApercuPhoto] = useState<string | null>(
        profil.photo_profil
    );
    const [erreurPhoto, setErreurPhoto] = useState<string | null>(null);

    const {
        data,
        setData,
        post,
        processing,
        errors,
        isDirty,
        reset,
        recentlySuccessful,
    } = useForm({
        nom: profil.nom ?? "",
        prenom: profil.prenom ?? "",
        email: profil.email ?? "",
        telephone: profil.telephone ?? "",
        photo_profil: null as File | null,
        supprimer_photo: false,
        _method: "PUT",
    });

    useEffect(() => {
        setApercuPhoto(profil.photo_profil);
    }, [profil.photo_profil]);

    useEffect(() => {
        return () => {
            if (apercuPhoto?.startsWith("blob:")) {
                URL.revokeObjectURL(apercuPhoto);
            }
        };
    }, [apercuPhoto]);

    const choisirPhoto = (event: React.ChangeEvent<HTMLInputElement>) => {
        const fichier = event.target.files?.[0];
        setErreurPhoto(null);

        if (!fichier) return;

        if (!fichier.type.startsWith("image/")) {
            setErreurPhoto("Le fichier sélectionné n'est pas une image valide.");
            event.target.value = "";
            return;
        }

        if (fichier.size > 2 * 1024 * 1024) {
            setErreurPhoto("La photo dépasse la taille maximale de 2 Mo.");
            event.target.value = "";
            return;
        }

        if (apercuPhoto?.startsWith("blob:")) {
            URL.revokeObjectURL(apercuPhoto);
        }

        setData("photo_profil", fichier);
        setData("supprimer_photo", false);
        setApercuPhoto(URL.createObjectURL(fichier));
    };

    const supprimerPhoto = () => {
        if (apercuPhoto?.startsWith("blob:")) {
            URL.revokeObjectURL(apercuPhoto);
        }

        setApercuPhoto(null);
        setErreurPhoto(null);
        setData("photo_profil", null);
        setData("supprimer_photo", true);

        if (inputPhotoRef.current) {
            inputPhotoRef.current.value = "";
        }
    };

    const annulerModifications = () => {
        if (apercuPhoto?.startsWith("blob:")) {
            URL.revokeObjectURL(apercuPhoto);
        }

        reset();
        setErreurPhoto(null);
        setApercuPhoto(profil.photo_profil);

        if (inputPhotoRef.current) {
            inputPhotoRef.current.value = "";
        }
    };

    const submit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        post("/demandeur/profil", {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                setData("photo_profil", null);
                setData("supprimer_photo", false);
                setErreurPhoto(null);

                if (inputPhotoRef.current) {
                    inputPhotoRef.current.value = "";
                }
            },
        });
    };

    const initiales = `${data.prenom?.[0] ?? ""}${data.nom?.[0] ?? ""}`.toUpperCase();

    const inputClass =
        "peer w-full rounded-xl border border-gray-200 bg-gray-50/60 px-4 pb-2 pt-6 text-sm font-medium text-[#17243A] placeholder-transparent outline-none transition-all duration-200 focus:border-[#8F1728] focus:bg-white focus:ring-4 focus:ring-[#8F1728]/10";

    const labelFloatClass =
        "pointer-events-none absolute left-11 top-2 text-[10px] font-semibold uppercase tracking-wider text-gray-400 transition-all duration-200 peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:text-sm peer-placeholder-shown:font-normal peer-placeholder-shown:normal-case peer-placeholder-shown:tracking-normal peer-placeholder-shown:text-gray-500 peer-focus:top-2 peer-focus:translate-y-0 peer-focus:text-[10px] peer-focus:font-semibold peer-focus:uppercase peer-focus:tracking-wider peer-focus:text-[#8F1728]";

    const iconClass =
        "pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 transition-colors peer-focus:text-[#8F1728]";

    return (
        <DemandeurLayout>
            <Head title="Mon profil - Hemora" />

            <div className="min-h-screen w-full min-w-0 bg-[#F4F5F9]">
                <div className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                    {/* ===== EN-TÊTE ===== */}
                    <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                        <div className="min-w-0">
                            <Link
                                href="/demandeur/dashboard"
                                className="group mb-3 inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 transition hover:text-[#8F1728]"
                            >
                                <ArrowLeft
                                    size={15}
                                    className="transition-transform group-hover:-translate-x-0.5"
                                />
                                Retour au tableau de bord
                            </Link>

                            <div className="flex items-center gap-2">
                                <span className="flex h-2 w-2 rounded-full bg-[#8F1728]">
                                    <span className="h-2 w-2 animate-ping rounded-full bg-[#8F1728]/60" />
                                </span>
                                <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#8F1728]">
                                    Espace demandeur
                                </p>
                            </div>

                            <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[#17243A] sm:text-3xl">
                                Mon profil
                            </h1>

                            <p className="mt-1 text-sm text-gray-500">
                                Gérez vos informations personnelles et votre
                                photo de profil.
                            </p>
                        </div>
                    </header>

                    {/* ===== MESSAGE DE SUCCÈS ===== */}
                    {recentlySuccessful && (
                        <div className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/80 px-4 py-3 shadow-sm animate-[fadeIn_0.4s_ease]">
                            <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-700" />
                            <p className="text-sm font-medium text-emerald-900">
                                Vos modifications ont été enregistrées avec
                                succès.
                            </p>
                        </div>
                    )}

                    {/* ===== GRILLE PRINCIPALE : APERÇU + FORMULAIRE ===== */}
                    <div className="grid min-w-0 grid-cols-1 gap-6 lg:grid-cols-12">
                        {/* ===== COLONNE GAUCHE : CARTE APERÇU ===== */}
                        <aside className="min-w-0 space-y-6 lg:col-span-4">
                            {/* Carte identité */}
                            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#1B2437] via-[#2A2236] to-[#8F1728] p-6 text-white shadow-xl shadow-[#17243A]/15">
                                <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-white/5 blur-2xl" />
                                <div className="pointer-events-none absolute -bottom-16 -left-8 h-40 w-40 rounded-full bg-white/5 blur-2xl" />
                                <Droplet
                                    size={180}
                                    strokeWidth={0.8}
                                    className="pointer-events-none absolute -bottom-10 -right-4 text-white/[0.06]"
                                />

                                <div className="relative flex flex-col items-center text-center">
                                    {/* Avatar */}
                                    <div className="relative">
                                        <div className="flex h-28 w-28 items-center justify-center overflow-hidden rounded-full border-4 border-white/25 bg-white/10 backdrop-blur-sm">
                                            {apercuPhoto ? (
                                                <img
                                                    src={apercuPhoto}
                                                    alt="Photo de profil"
                                                    className="h-full w-full object-cover"
                                                />
                                            ) : initiales ? (
                                                <span className="text-3xl font-extrabold text-white">
                                                    {initiales}
                                                </span>
                                            ) : (
                                                <UserRound className="h-12 w-12 text-white/70" />
                                            )}
                                        </div>
                                        <span className="absolute -bottom-1 -right-1 flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#8F1728] bg-white shadow-md">
                                            <Heart className="h-4 w-4 fill-[#8F1728] text-[#8F1728]" />
                                        </span>
                                    </div>

                                    <h2 className="mt-4 truncate text-xl font-extrabold tracking-tight">
                                        {data.prenom} {data.nom}
                                    </h2>
                                    <p className="mt-0.5 text-xs font-semibold uppercase tracking-[0.15em] text-red-100/70">
                                        Demandeur · Hemora
                                    </p>

                                    {/* Email et téléphone */}
                                    <div className="mt-5 w-full space-y-2 text-left">
                                        <div className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 backdrop-blur-sm">
                                            <Mail
                                                size={15}
                                                className="shrink-0 text-red-100/80"
                                            />
                                            <span className="truncate text-xs text-white/90">
                                                {data.email || "—"}
                                            </span>
                                        </div>

                                        <div className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 backdrop-blur-sm">
                                            <Phone
                                                size={15}
                                                className="shrink-0 text-red-100/80"
                                            />
                                            <span className="truncate text-xs text-white/90">
                                                {data.telephone ||
                                                    "Téléphone non renseigné"}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Sécurité */}
                            <div className="rounded-2xl border border-gray-200/70 bg-gradient-to-br from-gray-50 to-white p-5">
                                <div className="flex items-start gap-3">
                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FBEDEF] text-[#8F1728]">
                                        <ShieldCheck size={18} />
                                    </div>
                                    <div>
                                        <h3 className="flex items-center gap-1.5 text-sm font-bold text-[#17243A]">
                                            <Lock size={13} />
                                            Sécurité du compte
                                        </h3>
                                        <p className="mt-1 text-xs leading-relaxed text-gray-600">
                                            Vos informations sont protégées
                                            et ne sont jamais partagées sans
                                            votre consentement.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </aside>

                        {/* ===== COLONNE DROITE : FORMULAIRE ===== */}
                        <div className="min-w-0 lg:col-span-8">
                            <form onSubmit={submit} className="space-y-6">
                                {/* SECTION 1 : Identité */}
                                <section className="overflow-hidden rounded-2xl border border-gray-200/70 bg-white shadow-sm">
                                    <div className="flex items-center gap-3 border-b border-gray-100 bg-gradient-to-r from-[#FBEDEF]/60 to-transparent px-6 py-4">
                                        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#8F1728] text-xs font-bold text-white">
                                            1
                                        </span>
                                        <div>
                                            <h2 className="text-sm font-bold text-[#17243A]">
                                                Identité
                                            </h2>
                                            <p className="text-[11px] text-gray-500">
                                                Votre photo et vos informations
                                                civiles.
                                            </p>
                                        </div>
                                    </div>

                                    <div className="space-y-6 p-6">
                                        {/* Photo */}
                                        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                                            <div className="relative flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-gray-200 bg-gray-50">
                                                {apercuPhoto ? (
                                                    <img
                                                        src={apercuPhoto}
                                                        alt="Photo de profil"
                                                        className="h-full w-full object-cover"
                                                    />
                                                ) : (
                                                    <UserRound className="h-10 w-10 text-gray-300" />
                                                )}
                                            </div>

                                            <div className="flex-1 space-y-2.5">
                                                <div className="flex flex-wrap gap-2">
                                                    <input
                                                        ref={inputPhotoRef}
                                                        type="file"
                                                        accept="image/jpeg,image/png,image/webp"
                                                        onChange={choisirPhoto}
                                                        className="hidden"
                                                    />

                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            inputPhotoRef.current?.click()
                                                        }
                                                        className="inline-flex items-center gap-2 rounded-lg bg-[#8F1728] px-3.5 py-2 text-xs font-semibold text-white shadow-sm shadow-[#8F1728]/20 transition hover:bg-[#741222] active:scale-[0.98]"
                                                    >
                                                        {apercuPhoto ? (
                                                            <Camera className="h-3.5 w-3.5" />
                                                        ) : (
                                                            <ImagePlus className="h-3.5 w-3.5" />
                                                        )}
                                                        {apercuPhoto
                                                            ? "Changer"
                                                            : "Ajouter une photo"}
                                                    </button>

                                                    {apercuPhoto && (
                                                        <button
                                                            type="button"
                                                            onClick={
                                                                supprimerPhoto
                                                            }
                                                            className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3.5 py-2 text-xs font-medium text-gray-600 transition hover:border-[#F1D9DD] hover:bg-[#FBEDEF] hover:text-[#8F1728] active:scale-[0.98]"
                                                        >
                                                            <Trash2 className="h-3.5 w-3.5" />
                                                            Supprimer
                                                        </button>
                                                    )}
                                                </div>
                                                <p className="text-xs text-gray-500">
                                                    JPG, PNG ou WEBP · 2 Mo max.
                                                </p>

                                                {(erreurPhoto ||
                                                    errors.photo_profil) && (
                                                    <p className="flex items-center gap-1.5 text-xs text-[#8F1728]">
                                                        <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                                                        {erreurPhoto ||
                                                            errors.photo_profil}
                                                    </p>
                                                )}
                                            </div>
                                        </div>

                                        {/* Prénom + Nom */}
                                        <div className="grid gap-5 sm:grid-cols-2">
                                            <div className="relative">
                                                <User className={iconClass} />
                                                <input
                                                    id="prenom"
                                                    type="text"
                                                    placeholder="Prénom"
                                                    value={data.prenom}
                                                    onChange={(e) =>
                                                        setData(
                                                            "prenom",
                                                            e.target.value
                                                        )
                                                    }
                                                    className={`${inputClass} pl-11`}
                                                />
                                                <label
                                                    htmlFor="prenom"
                                                    className={
                                                        labelFloatClass
                                                    }
                                                >
                                                    Prénom
                                                </label>
                                                {errors.prenom && (
                                                    <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#8F1728]">
                                                        <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                                                        {errors.prenom}
                                                    </p>
                                                )}
                                            </div>

                                            <div className="relative">
                                                <User className={iconClass} />
                                                <input
                                                    id="nom"
                                                    type="text"
                                                    placeholder="Nom"
                                                    value={data.nom}
                                                    onChange={(e) =>
                                                        setData(
                                                            "nom",
                                                            e.target.value
                                                        )
                                                    }
                                                    className={`${inputClass} pl-11`}
                                                />
                                                <label
                                                    htmlFor="nom"
                                                    className={
                                                        labelFloatClass
                                                    }
                                                >
                                                    Nom
                                                </label>
                                                {errors.nom && (
                                                    <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#8F1728]">
                                                        <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                                                        {errors.nom}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </section>

                                {/* SECTION 2 : Coordonnées */}
                                <section className="overflow-hidden rounded-2xl border border-gray-200/70 bg-white shadow-sm">
                                    <div className="flex items-center gap-3 border-b border-gray-100 bg-gradient-to-r from-[#FBEDEF]/60 to-transparent px-6 py-4">
                                        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#8F1728] text-xs font-bold text-white">
                                            2
                                        </span>
                                        <div>
                                            <h2 className="text-sm font-bold text-[#17243A]">
                                                Coordonnées
                                            </h2>
                                            <p className="text-[11px] text-gray-500">
                                                Comment vous contacter pour vos
                                                dons.
                                            </p>
                                        </div>
                                    </div>

                                    <div className="grid gap-5 p-6 sm:grid-cols-2">
                                        <div className="relative sm:col-span-2">
                                            <Mail className={iconClass} />
                                            <input
                                                id="email"
                                                type="email"
                                                placeholder="Adresse e-mail"
                                                value={data.email}
                                                onChange={(e) =>
                                                    setData(
                                                        "email",
                                                        e.target.value
                                                    )
                                                }
                                                className={`${inputClass} pl-11`}
                                            />
                                            <label
                                                htmlFor="email"
                                                className={labelFloatClass}
                                            >
                                                Adresse e-mail
                                            </label>
                                            {errors.email && (
                                                <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#8F1728]">
                                                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                                                    {errors.email}
                                                </p>
                                            )}
                                        </div>

                                        <div className="relative sm:col-span-2">
                                            <Phone className={iconClass} />
                                            <input
                                                id="telephone"
                                                type="tel"
                                                placeholder="Numéro de téléphone"
                                                value={data.telephone}
                                                onChange={(e) =>
                                                    setData(
                                                        "telephone",
                                                        e.target.value
                                                    )
                                                }
                                                className={`${inputClass} pl-11`}
                                            />
                                            <label
                                                htmlFor="telephone"
                                                className={labelFloatClass}
                                            >
                                                Numéro de téléphone
                                            </label>
                                            {errors.telephone && (
                                                <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#8F1728]">
                                                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                                                    {errors.telephone}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </section>

                                {/* Barre d'actions */}
                                <div className="flex flex-col-reverse items-stretch gap-3 rounded-2xl border border-gray-200/70 bg-white p-3 shadow-sm sm:flex-row sm:items-center sm:justify-between">
                                    <p className="hidden px-2 text-xs text-gray-500 sm:block">
                                        {isDirty ? (
                                            <span className="inline-flex items-center gap-1.5 font-semibold text-[#8F1728]">
                                                <span className="h-1.5 w-1.5 rounded-full bg-[#8F1728]" />
                                                Modifications non
                                                enregistrées
                                            </span>
                                        ) : (
                                            "Aucune modification en attente"
                                        )}
                                    </p>

                                    <div className="flex flex-col-reverse gap-2 sm:flex-row">
                                        <button
                                            type="button"
                                            onClick={annulerModifications}
                                            disabled={!isDirty || processing}
                                            className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40 active:scale-[0.98]"
                                        >
                                            <RotateCcw className="h-4 w-4" />
                                            Annuler
                                        </button>

                                        <button
                                            type="submit"
                                            disabled={!isDirty || processing}
                                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#8F1728] px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-[#8F1728]/25 transition hover:bg-[#741222] disabled:cursor-not-allowed disabled:opacity-40 active:scale-[0.98]"
                                        >
                                            <Save className="h-4 w-4" />
                                            {processing
                                                ? "Enregistrement..."
                                                : "Enregistrer"}
                                        </button>
                                    </div>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>

            <style>{`
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(6px); }
                    to { opacity: 1; transform: translateY(0); }
                }
            `}</style>
        </DemandeurLayout>
    );
}