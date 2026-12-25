import { Head, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import {
    CheckCircle2,
    MapPin,
    Bell,
    Heart,
    ShieldCheck,
    Save,
    Phone,
    Mail,
    MessageSquare,
    LoaderCircle,
} from 'lucide-react';
import DonneurLayout from '@/layouts/donneur/layout';

interface Props {
    disponible: boolean;
    gouvernorat: string;
    ville: string;
    contact: 'telephone' | 'email' | 'sms';
    notifications: boolean;
}

export default function DisponibiliteDonneur({
    disponible,
    gouvernorat,
    ville,
    contact,
    notifications,
}: Props) {
    const { data, setData, put, processing, recentlySuccessful, errors } =
        useForm({
            disponible,
            gouvernorat,
            ville,
            contact,
            notifications,
        });

    const enregistrer = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        put('/donneur/disponibilite', {
            preserveScroll: true,
        });
    };

    const optionsContact = [
        {
            value: 'telephone',
            label: 'Téléphone',
            description: 'Être contacté par appel téléphonique.',
            icon: Phone,
        },
        {
            value: 'email',
            label: 'Email',
            description: 'Recevoir les messages par email.',
            icon: Mail,
        },
        {
            value: 'sms',
            label: 'SMS',
            description: 'Recevoir les messages par SMS.',
            icon: MessageSquare,
        },
    ] as const;

    return (
        <DonneurLayout>
            <Head title="Ma disponibilité - Hemora" />

            <div className="min-h-screen">

                {/* EN-TÊTE */}
                <header className="border-b border-gray-100 bg-white px-6 py-7 lg:px-10">
                    <p className="text-sm font-semibold text-red-600">
                        Espace donneur
                    </p>

                    <h1 className="mt-1 text-2xl font-bold text-gray-900">
                        Ma disponibilité
                    </h1>

                    <p className="mt-2 text-sm text-gray-500">
                        Gérez votre disponibilité et vos préférences pour
                        recevoir les demandes de don de sang.
                    </p>
                </header>

                <div className="space-y-7 px-6 py-8 lg:px-10">

                    <form onSubmit={enregistrer} className="space-y-7">

                        {/* STATUT DE DISPONIBILITÉ */}
                        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">

                            <div className="mb-5 flex items-center gap-3">
                                <div className="rounded-xl bg-red-50 p-3">
                                    <Heart className="h-6 w-6 text-red-600" />
                                </div>

                                <div>
                                    <h2 className="font-semibold text-gray-900">
                                        Statut de disponibilité
                                    </h2>

                                    <p className="text-sm text-gray-500">
                                        Indiquez si vous êtes prêt à donner votre sang.
                                    </p>
                                </div>
                            </div>

                            <div className="flex flex-col gap-5 border-t border-gray-100 pt-5 sm:flex-row sm:items-center sm:justify-between">

                                <div className="flex items-center gap-3">
                                    <span
                                        className={`h-3 w-3 shrink-0 rounded-full ${
                                            data.disponible
                                                ? 'bg-green-500'
                                                : 'bg-gray-400'
                                        }`}
                                    />

                                    <div>
                                        <p className="font-semibold text-gray-900">
                                            {data.disponible
                                                ? 'Je suis disponible'
                                                : 'Je ne suis pas disponible'}
                                        </p>

                                        <p className="mt-1 text-sm text-gray-500">
                                            {data.disponible
                                                ? 'Vous pouvez recevoir des demandes compatibles.'
                                                : 'Vous ne recevrez pas de nouvelles demandes compatibles.'}
                                        </p>
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    role="switch"
                                    aria-checked={data.disponible}
                                    onClick={() =>
                                        setData('disponible', !data.disponible)
                                    }
                                    className={`relative inline-flex h-7 w-14 shrink-0 items-center rounded-full transition-colors ${
                                        data.disponible
                                            ? 'bg-red-600'
                                            : 'bg-gray-300'
                                    }`}
                                >
                                    <span
                                        className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                                            data.disponible
                                                ? 'translate-x-8'
                                                : 'translate-x-1'
                                        }`}
                                    />
                                </button>
                            </div>
                        </section>

                        {/* LOCALISATION */}
                        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">

                            <div className="mb-5 flex items-center gap-3">
                                <div className="rounded-xl bg-blue-50 p-3">
                                    <MapPin className="h-6 w-6 text-blue-600" />
                                </div>

                                <div>
                                    <h2 className="font-semibold text-gray-900">
                                        Ma localisation
                                    </h2>

                                    <p className="text-sm text-gray-500">
                                        Votre localisation permet de trouver les demandes proches de vous.
                                    </p>
                                </div>
                            </div>

                            <div className="grid gap-4 border-t border-gray-100 pt-5 sm:grid-cols-2">

                                <div>
                                    <label
                                        htmlFor="gouvernorat"
                                        className="mb-2 block text-sm font-medium text-gray-700"
                                    >
                                        Gouvernorat
                                    </label>

                                    <input
                                        id="gouvernorat"
                                        type="text"
                                        value={data.gouvernorat}
                                        onChange={(e) =>
                                            setData('gouvernorat', e.target.value)
                                        }
                                        placeholder="Ex : Médenine"
                                        className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-red-400 focus:ring-2 focus:ring-red-100"
                                    />

                                    {errors.gouvernorat && (
                                        <p className="mt-1 text-sm text-red-600">
                                            {errors.gouvernorat}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label
                                        htmlFor="ville"
                                        className="mb-2 block text-sm font-medium text-gray-700"
                                    >
                                        Ville
                                    </label>

                                    <input
                                        id="ville"
                                        type="text"
                                        value={data.ville}
                                        onChange={(e) =>
                                            setData('ville', e.target.value)
                                        }
                                        placeholder="Ex : Médenine"
                                        className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-red-400 focus:ring-2 focus:ring-red-100"
                                    />

                                    {errors.ville && (
                                        <p className="mt-1 text-sm text-red-600">
                                            {errors.ville}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </section>

                        {/* PRÉFÉRENCES DE CONTACT */}
                        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">

                            <div className="mb-5 flex items-center gap-3">
                                <div className="rounded-xl bg-purple-50 p-3">
                                    <Phone className="h-6 w-6 text-purple-600" />
                                </div>

                                <div>
                                    <h2 className="font-semibold text-gray-900">
                                        Préférences de contact
                                    </h2>

                                    <p className="text-sm text-gray-500">
                                        Choisissez votre moyen de contact préféré.
                                    </p>
                                </div>
                            </div>

                            <div className="space-y-3 border-t border-gray-100 pt-5">

                                {optionsContact.map((option) => {
                                    const Icon = option.icon;
                                    const selected = data.contact === option.value;

                                    return (
                                        <label
                                            key={option.value}
                                            className={`flex cursor-pointer items-center gap-4 rounded-xl border p-4 transition ${
                                                selected
                                                    ? 'border-red-300 bg-red-50/50'
                                                    : 'border-gray-200 hover:border-gray-300'
                                            }`}
                                        >
                                            <input
                                                type="radio"
                                                name="contact"
                                                value={option.value}
                                                checked={selected}
                                                onChange={() =>
                                                    setData('contact', option.value)
                                                }
                                                className="h-4 w-4 accent-red-600"
                                            />

                                            <Icon className="h-5 w-5 shrink-0 text-gray-500" />

                                            <div className="flex-1">
                                                <p className="text-sm font-semibold text-gray-900">
                                                    {option.label}
                                                </p>

                                                <p className="mt-1 text-xs text-gray-500">
                                                    {option.description}
                                                </p>
                                            </div>

                                            {selected && (
                                                <CheckCircle2 className="h-5 w-5 text-red-600" />
                                            )}
                                        </label>
                                    );
                                })}

                                {errors.contact && (
                                    <p className="text-sm text-red-600">
                                        {errors.contact}
                                    </p>
                                )}
                            </div>
                        </section>

                        {/* NOTIFICATIONS */}
                        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">

                            <div className="mb-5 flex items-center gap-3">
                                <div className="rounded-xl bg-orange-50 p-3">
                                    <Bell className="h-6 w-6 text-orange-600" />
                                </div>

                                <div>
                                    <h2 className="font-semibold text-gray-900">
                                        Notifications
                                    </h2>

                                    <p className="text-sm text-gray-500">
                                        Gérez vos préférences de notification.
                                    </p>
                                </div>
                            </div>

                            <label className="flex cursor-pointer items-center justify-between gap-4 border-t border-gray-100 pt-5">

                                <div>
                                    <p className="font-medium text-gray-900">
                                        Activer les notifications
                                    </p>

                                    <p className="mt-1 text-sm text-gray-500">
                                        Recevoir des notifications concernant les demandes et les dons.
                                    </p>
                                </div>

                                <input
                                    type="checkbox"
                                    checked={data.notifications}
                                    onChange={(e) =>
                                        setData('notifications', e.target.checked)
                                    }
                                    className="h-5 w-5 shrink-0 accent-red-600"
                                />
                            </label>
                        </section>

                        {/* INFORMATION IMPORTANTE */}
                        <div className="flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4">
                            <ShieldCheck
                                className="mt-0.5 h-5 w-5 shrink-0 text-blue-600"
                            />

                            <div>
                                <h3 className="font-semibold text-blue-900">
                                    Information importante
                                </h3>

                                <p className="mt-1 text-xs leading-5 text-blue-800">
                                    Votre disponibilité ne remplace pas les critères
                                    médicaux d'éligibilité au don de sang. Avant chaque
                                    don, votre aptitude sera évaluée par l'équipe médicale.
                                </p>
                            </div>
                        </div>

                        {/* ENREGISTREMENT */}
                        <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:flex-row sm:items-center">

                            <div>
                                {recentlySuccessful ? (
                                    <p className="flex items-center gap-2 text-sm font-medium text-green-600">
                                        <CheckCircle2 className="h-5 w-5" />
                                        Vos modifications ont été enregistrées.
                                    </p>
                                ) : (
                                    <p className="text-sm text-gray-500">
                                        Enregistrez vos modifications pour les conserver.
                                    </p>
                                )}
                            </div>

                            <button
                                type="submit"
                                disabled={processing}
                                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                            >
                                {processing ? (
                                    <>
                                        <LoaderCircle className="h-5 w-5 animate-spin" />
                                        Enregistrement...
                                    </>
                                ) : (
                                    <>
                                        <Save className="h-5 w-5" />
                                        Enregistrer
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </DonneurLayout>
    );
}