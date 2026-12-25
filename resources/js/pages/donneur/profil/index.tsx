import { Head, useForm, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import {
    UserRound,
    Mail,
    Phone,
    ShieldCheck,
    Save,
    Heart,
    Camera,
    ImagePlus,
    X,
} from 'lucide-react';
import DonneurLayout from '@/layouts/donneur/layout';

type Utilisateur = {
    id: number;
    nom: string;
    prenom: string;
    email: string;
    telephone: string | null;
    photo_profil: string | null;
};

type Profil = {
    date_naissance: string | null;
    sexe: string | null;
    groupe_sanguin: string | null;
    rhesus: string | null;
    ville: string | null;
    gouvernorat: string | null;
    disponible: boolean;
    derniere_date_don: string | null;
};

type PageProps = {
    utilisateur: Utilisateur;
    profil: Profil;
    flash?: {
        success?: string;
        error?: string;
    };
};

type FormulaireProfil = {
    nom: string;
    prenom: string;
    email: string;
    telephone: string;
    date_naissance: string;
    sexe: string;
    groupe_sanguin: string;
    rhesus: string;
    gouvernorat: string;
    ville: string;
    derniere_date_don: string;
    photo: File | null;
    _method: 'put';
};

const inputClass =
    'w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-red-400 focus:ring-2 focus:ring-red-100';

const labelClass = 'mb-2 block text-sm font-medium text-gray-700';

export default function ProfilDonneur() {
    const { utilisateur, profil, flash } = usePage<PageProps>().props;

    const [apercuPhoto, setApercuPhoto] = useState<string | null>(null);

    const { data, setData, post, processing, errors } =
        useForm<FormulaireProfil>({
            nom: utilisateur.nom ?? '',
            prenom: utilisateur.prenom ?? '',
            email: utilisateur.email ?? '',
            telephone: utilisateur.telephone ?? '',
            date_naissance: profil.date_naissance ?? '',
            sexe: profil.sexe ?? '',
            groupe_sanguin: profil.groupe_sanguin ?? '',
            rhesus: profil.rhesus ?? '',
            gouvernorat: profil.gouvernorat ?? '',
            ville: profil.ville ?? '',
            derniere_date_don: profil.derniere_date_don ?? '',
            photo: null,
            _method: 'put',
        });

    useEffect(() => {
        if (!data.photo) {
            setApercuPhoto(null);
            return;
        }

        const url = URL.createObjectURL(data.photo);
        setApercuPhoto(url);

        return () => URL.revokeObjectURL(url);
    }, [data.photo]);

    const enregistrer = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        post('/donneur/profil', {
            forceFormData: true,
            preserveScroll: true,
        });
    };

    const supprimerSelectionPhoto = () => {
        setData('photo', null);

        const input = document.getElementById(
            'photo_profil'
        ) as HTMLInputElement | null;

        if (input) {
            input.value = '';
        }
    };

    const groupeComplet =
        data.groupe_sanguin && data.rhesus
            ? `${data.groupe_sanguin}${data.rhesus === 'positif' ? '+' : '-'}`
            : 'Non renseigné';

    const photoAffichee = apercuPhoto || utilisateur.photo_profil;

    return (
        <DonneurLayout>
            <Head title="Mon profil - Hemora" />

            <div className="min-h-screen">
                {/* EN-TÊTE */}
                <header className="border-b border-gray-100 bg-white px-6 py-7 lg:px-10">
                    <p className="text-sm font-semibold text-red-600">
                        Espace donneur
                    </p>

                    <h1 className="mt-1 text-2xl font-bold text-gray-900">
                        Mon profil
                    </h1>

                    <p className="mt-2 text-sm text-gray-500">
                        Consultez et gérez vos informations personnelles et médicales.
                    </p>
                </header>

                <div className="space-y-7 px-6 py-8 lg:px-10">
                    {/* BANNIÈRE DU PROFIL */}
                    <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
                        <div className="bg-gradient-to-r from-red-700 to-red-500 px-6 py-8 text-white">
                            <div className="flex flex-wrap items-center gap-5">
                                <div className="relative flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-2 border-white/40 bg-white/20">
                                    {photoAffichee ? (
                                        <img
                                            src={photoAffichee}
                                            alt="Photo de profil"
                                            className="h-full w-full object-cover"
                                        />
                                    ) : (
                                        <UserRound size={42} />
                                    )}

                                    <label
                                        htmlFor="photo_profil"
                                        title="Modifier la photo"
                                        className="absolute bottom-0 right-0 flex h-8 w-8 cursor-pointer items-center justify-center rounded-tl-lg bg-white text-red-600 transition hover:bg-red-50"
                                    >
                                        <Camera size={17} />
                                    </label>
                                </div>

                                <div className="min-w-0 flex-1">
                                    <h2 className="text-2xl font-bold">
                                        {data.prenom || data.nom
                                            ? `${data.prenom} ${data.nom}`
                                            : 'Donneur Hemora'}
                                    </h2>

                                    <p className="mt-1 break-all text-sm text-red-100">
                                        {data.email}
                                    </p>

                                    <span className="mt-3 inline-flex items-center gap-1 rounded-full bg-white/20 px-3 py-1 text-xs font-medium">
                                        <Heart size={13} />
                                        Donneur volontaire
                                    </span>
                                </div>
                            </div>
                        </div>
                    </section>

                    <form onSubmit={enregistrer} className="space-y-7">
                        {/* PHOTO DE PROFIL */}
                        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                            <h3 className="mb-5 flex items-center gap-2 font-bold text-gray-900">
                                <Camera className="text-red-600" size={19} />
                                Photo de profil
                            </h3>

                            <div className="flex flex-col gap-4 rounded-xl border border-dashed border-gray-300 bg-gray-50 p-5 sm:flex-row sm:items-center">
                                <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full border border-gray-200 bg-white">
                                    {photoAffichee ? (
                                        <img
                                            src={photoAffichee}
                                            alt="Aperçu de la photo"
                                            className="h-full w-full object-cover"
                                        />
                                    ) : (
                                        <UserRound
                                            size={35}
                                            className="text-gray-400"
                                        />
                                    )}
                                </div>

                                <div className="flex-1">
                                    <label
                                        htmlFor="photo_profil"
                                        className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
                                    >
                                        <ImagePlus size={17} />
                                        Choisir une image
                                    </label>

                                    <input
                                        id="photo_profil"
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp"
                                        className="hidden"
                                        onChange={(e) => {
                                            const fichier =
                                                e.target.files?.[0] ?? null;
                                            setData('photo', fichier);
                                        }}
                                    />

                                    <p className="mt-2 text-xs text-gray-500">
                                        Formats acceptés : JPG, PNG et WEBP.
                                        Taille maximale : 2 Mo.
                                    </p>

                                    {data.photo && (
                                        <div className="mt-3 flex items-center gap-2 text-sm text-green-700">
                                            <span className="truncate">
                                                {data.photo.name}
                                            </span>

                                            <button
                                                type="button"
                                                onClick={supprimerSelectionPhoto}
                                                className="flex shrink-0 items-center gap-1 text-red-600 transition hover:text-red-700"
                                            >
                                                <X size={15} />
                                                Annuler
                                            </button>
                                        </div>
                                    )}

                                    {errors.photo && (
                                        <p className="mt-2 text-xs text-red-600">
                                            {errors.photo}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </section>

                        {/* INFORMATIONS PERSONNELLES */}
                        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                            <h3 className="mb-5 flex items-center gap-2 font-bold text-gray-900">
                                <UserRound
                                    className="text-red-600"
                                    size={19}
                                />
                                Informations personnelles
                            </h3>

                            <div className="grid gap-5 md:grid-cols-2">
                                <div>
                                    <label className={labelClass}>Nom</label>
                                    <input
                                        value={data.nom}
                                        onChange={(e) =>
                                            setData('nom', e.target.value)
                                        }
                                        required
                                        className={inputClass}
                                    />
                                    {errors.nom && (
                                        <p className="mt-1 text-xs text-red-600">
                                            {errors.nom}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className={labelClass}>Prénom</label>
                                    <input
                                        value={data.prenom}
                                        onChange={(e) =>
                                            setData('prenom', e.target.value)
                                        }
                                        required
                                        className={inputClass}
                                    />
                                    {errors.prenom && (
                                        <p className="mt-1 text-xs text-red-600">
                                            {errors.prenom}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className={labelClass}>
                                        Adresse e-mail
                                    </label>
                                    <div className="relative">
                                        <Mail
                                            className="absolute left-3 top-3.5 text-gray-400"
                                            size={18}
                                        />
                                        <input
                                            type="email"
                                            value={data.email}
                                            onChange={(e) =>
                                                setData('email', e.target.value)
                                            }
                                            required
                                            className={`${inputClass} pl-10`}
                                        />
                                    </div>
                                    {errors.email && (
                                        <p className="mt-1 text-xs text-red-600">
                                            {errors.email}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className={labelClass}>
                                        Téléphone
                                    </label>
                                    <div className="relative">
                                        <Phone
                                            className="absolute left-3 top-3.5 text-gray-400"
                                            size={18}
                                        />
                                        <input
                                            type="tel"
                                            value={data.telephone}
                                            onChange={(e) =>
                                                setData(
                                                    'telephone',
                                                    e.target.value
                                                )
                                            }
                                            placeholder="+216 XX XXX XXX"
                                            className={`${inputClass} pl-10`}
                                        />
                                    </div>
                                    {errors.telephone && (
                                        <p className="mt-1 text-xs text-red-600">
                                            {errors.telephone}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </section>

                        {/* INFORMATIONS DU DONNEUR */}
                        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                            <h3 className="mb-5 flex items-center gap-2 font-bold text-gray-900">
                                <Heart className="text-red-600" size={19} />
                                Informations du donneur
                            </h3>

                            <div className="grid gap-5 md:grid-cols-2">
                                <div>
                                    <label className={labelClass}>
                                        Date de naissance
                                    </label>
                                    <input
                                        type="date"
                                        value={data.date_naissance}
                                        onChange={(e) =>
                                            setData(
                                                'date_naissance',
                                                e.target.value
                                            )
                                        }
                                        className={inputClass}
                                    />
                                    {errors.date_naissance && (
                                        <p className="mt-1 text-xs text-red-600">
                                            {errors.date_naissance}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className={labelClass}>Sexe</label>
                                    <select
                                        value={data.sexe}
                                        onChange={(e) =>
                                            setData('sexe', e.target.value)
                                        }
                                        className={inputClass}
                                    >
                                        <option value="">
                                            Sélectionner le sexe
                                        </option>
                                        <option value="homme">Homme</option>
                                        <option value="femme">Femme</option>
                                        <option value="autre">Autre</option>
                                    </select>
                                    {errors.sexe && (
                                        <p className="mt-1 text-xs text-red-600">
                                            {errors.sexe}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className={labelClass}>
                                        Groupe sanguin
                                    </label>
                                    <select
                                        value={data.groupe_sanguin}
                                        onChange={(e) =>
                                            setData(
                                                'groupe_sanguin',
                                                e.target.value
                                            )
                                        }
                                        className={inputClass}
                                    >
                                        <option value="">
                                            Sélectionner le groupe
                                        </option>
                                        {['A', 'B', 'AB', 'O'].map(
                                            (groupe) => (
                                                <option
                                                    key={groupe}
                                                    value={groupe}
                                                >
                                                    {groupe}
                                                </option>
                                            )
                                        )}
                                    </select>
                                    {errors.groupe_sanguin && (
                                        <p className="mt-1 text-xs text-red-600">
                                            {errors.groupe_sanguin}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className={labelClass}>Rhésus</label>
                                    <select
                                        value={data.rhesus}
                                        onChange={(e) =>
                                            setData('rhesus', e.target.value)
                                        }
                                        className={inputClass}
                                    >
                                        <option value="">
                                            Sélectionner le rhésus
                                        </option>
                                        <option value="positif">
                                            Positif (+)
                                        </option>
                                        <option value="negatif">
                                            Négatif (-)
                                        </option>
                                    </select>
                                    {errors.rhesus && (
                                        <p className="mt-1 text-xs text-red-600">
                                            {errors.rhesus}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className={labelClass}>
                                        Gouvernorat
                                    </label>
                                    <input
                                        value={data.gouvernorat}
                                        onChange={(e) =>
                                            setData(
                                                'gouvernorat',
                                                e.target.value
                                            )
                                        }
                                        placeholder="Ex. : Tataouine"
                                        className={inputClass}
                                    />
                                    {errors.gouvernorat && (
                                        <p className="mt-1 text-xs text-red-600">
                                            {errors.gouvernorat}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className={labelClass}>Ville</label>
                                    <input
                                        value={data.ville}
                                        onChange={(e) =>
                                            setData('ville', e.target.value)
                                        }
                                        placeholder="Votre ville"
                                        className={inputClass}
                                    />
                                    {errors.ville && (
                                        <p className="mt-1 text-xs text-red-600">
                                            {errors.ville}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className={labelClass}>
                                        Dernier don
                                    </label>
                                    <input
                                        type="date"
                                        value={data.derniere_date_don}
                                        onChange={(e) =>
                                            setData(
                                                'derniere_date_don',
                                                e.target.value
                                            )
                                        }
                                        className={inputClass}
                                    />
                                    {errors.derniere_date_don && (
                                        <p className="mt-1 text-xs text-red-600">
                                            {errors.derniere_date_don}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <p className="mt-5 text-sm text-gray-500">
                                Groupe sanguin actuel :{' '}
                                <strong className="text-red-700">
                                    {groupeComplet}
                                </strong>
                            </p>
                        </section>

                        {/* DISPONIBILITÉ */}
                        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                            <h3 className="mb-4 flex items-center gap-2 font-bold text-gray-900">
                                <Heart className="text-red-600" size={19} />
                                Disponibilité pour le don
                            </h3>

                            <div className="flex items-center gap-3 rounded-xl border border-gray-200 p-4">
                                <span
                                    className={`h-3 w-3 rounded-full ${
                                        profil.disponible
                                            ? 'bg-green-500'
                                            : 'bg-gray-400'
                                    }`}
                                />

                                <span className="text-sm font-semibold text-gray-800">
                                    {profil.disponible
                                        ? 'Vous êtes disponible pour donner votre sang.'
                                        : 'Vous n’êtes actuellement pas disponible.'}
                                </span>
                            </div>

                            <p className="mt-3 text-xs text-gray-500">
                                Pour modifier votre disponibilité, utilisez la
                                page Disponibilité.
                            </p>
                        </section>

                        {/* ENREGISTREMENT */}
                        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                                <div className="flex items-start gap-2 text-sm text-gray-500">
                                    <ShieldCheck
                                        className="mt-0.5 shrink-0 text-green-600"
                                        size={18}
                                    />
                                    Vos informations personnelles sont
                                    confidentielles.
                                </div>

                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="flex items-center justify-center gap-2 rounded-xl bg-red-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    <Save size={18} />
                                    {processing
                                        ? 'Enregistrement...'
                                        : 'Enregistrer les modifications'}
                                </button>
                            </div>

                            {flash?.success && (
                                <p className="mt-4 rounded-xl border border-green-100 bg-green-50 p-4 text-sm text-green-700">
                                    {flash.success}
                                </p>
                            )}

                            {flash?.error && (
                                <p className="mt-4 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
                                    {flash.error}
                                </p>
                            )}
                        </section>
                    </form>
                </div>
            </div>
        </DonneurLayout>
    );
}