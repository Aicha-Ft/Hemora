
import { Head, useForm } from '@inertiajs/react';
import { FormEvent } from 'react';
import {
    UserRound,
    Mail,
    Phone,
    ShieldCheck,
    LockKeyhole,
    Save,
    KeyRound,
    User,
    CheckCircle2,
    AlertCircle,
} from 'lucide-react';
import AdministrateurLayout from '@/layouts/administrateur/layout';

interface Administrateur {
    id: number;
    nom: string;
    prenom: string;
    email: string;
    telephone: string | null;
}

interface Props {
    administrateur: Administrateur;
}

interface ProfilForm {
    nom: string;
    prenom: string;
    email: string;
    telephone: string;
}

interface PasswordForm {
    ancien_mot_de_passe: string;
    nouveau_mot_de_passe: string;
    nouveau_mot_de_passe_confirmation: string;
}

export default function ProfilAdmin({ administrateur }: Props) {
    const profilForm = useForm<ProfilForm>({
        nom: administrateur.nom ?? '',
        prenom: administrateur.prenom ?? '',
        email: administrateur.email ?? '',
        telephone: administrateur.telephone ?? '',
    });

    const passwordForm = useForm<PasswordForm>({
        ancien_mot_de_passe: '',
        nouveau_mot_de_passe: '',
        nouveau_mot_de_passe_confirmation: '',
    });

    const enregistrerProfil = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        profilForm.put('/administrateur/profil', {
            preserveScroll: true,
        });
    };

    const modifierMotDePasse = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        passwordForm.put('/administrateur/profil/mot-de-passe', {
            preserveScroll: true,
            onSuccess: () => passwordForm.reset(),
        });
    };

    const initiales = `${administrateur.prenom?.charAt(0) ?? ''}${administrateur.nom?.charAt(0) ?? ''}`.toUpperCase();

    return (
        <AdministrateurLayout>
            <Head title="Mon profil" />

            <div className="min-h-screen bg-slate-50 px-4 py-6 sm:px-6 lg:px-8">
                <div className="mx-auto max-w-6xl space-y-7">

                    {/* En-tête */}
                    <div>
                        <div className="mb-2 flex items-center gap-2 text-sm text-slate-500">
                            <UserRound size={16} />
                            <span>Espace administrateur</span>
                            <span>/</span>
                            <span className="font-medium text-red-600">Mon profil</span>
                        </div>

                        <h1 className="text-2xl font-bold text-slate-800 sm:text-3xl">
                            Mon profil
                        </h1>

                        <p className="mt-2 text-sm text-slate-500">
                            Gérez vos informations personnelles et les paramètres
                            de sécurité de votre compte.
                        </p>
                    </div>

                    {/* Carte identité */}
                    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                        <div className="h-28 bg-gradient-to-r from-red-700 to-red-500" />

                        <div className="flex flex-col gap-4 px-6 pb-6 sm:flex-row sm:items-end">
                            <div className="-mt-12 flex h-24 w-24 items-center justify-center rounded-2xl border-4 border-white bg-red-100 text-3xl font-bold text-red-700 shadow-sm">
                                {initiales || 'AD'}
                            </div>

                            <div className="flex-1 sm:pb-1">
                                <h2 className="text-xl font-bold text-slate-800">
                                    {administrateur.prenom} {administrateur.nom}
                                </h2>
                                <p className="mt-1 text-sm text-slate-500">
                                    {administrateur.email}
                                </p>
                            </div>

                            <div className="flex items-center gap-2 self-start rounded-full bg-red-50 px-4 py-2 text-sm font-semibold text-red-700 sm:mb-1">
                                <ShieldCheck size={17} />
                                Administrateur
                            </div>
                        </div>
                    </div>

                    {/* Informations personnelles */}
                    <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
                        <div className="flex items-center gap-3 border-b border-slate-100 px-6 py-5">
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-red-600">
                                <UserRound size={21} />
                            </div>

                            <div>
                                <h2 className="font-bold text-slate-800">
                                    Informations personnelles
                                </h2>
                                <p className="text-sm text-slate-500">
                                    Modifiez les informations de votre compte.
                                </p>
                            </div>
                        </div>

                        <form onSubmit={enregistrerProfil} className="space-y-6 p-6">

                            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

                                {/* Prénom */}
                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                                        Prénom
                                    </label>

                                    <div className="relative">
                                        <User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />

                                        <input
                                            type="text"
                                            value={profilForm.data.prenom}
                                            onChange={(e) => profilForm.setData('prenom', e.target.value)}
                                            className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100"
                                            placeholder="Votre prénom"
                                        />
                                    </div>

                                    {profilForm.errors.prenom && (
                                        <p className="mt-1 text-xs text-red-600">
                                            {profilForm.errors.prenom}
                                        </p>
                                    )}
                                </div>

                                {/* Nom */}
                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                                        Nom
                                    </label>

                                    <div className="relative">
                                        <User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />

                                        <input
                                            type="text"
                                            value={profilForm.data.nom}
                                            onChange={(e) => profilForm.setData('nom', e.target.value)}
                                            className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100"
                                            placeholder="Votre nom"
                                        />
                                    </div>

                                    {profilForm.errors.nom && (
                                        <p className="mt-1 text-xs text-red-600">
                                            {profilForm.errors.nom}
                                        </p>
                                    )}
                                </div>

                                {/* Email */}
                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                                        Adresse e-mail
                                    </label>

                                    <div className="relative">
                                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />

                                        <input
                                            type="email"
                                            value={profilForm.data.email}
                                            onChange={(e) => profilForm.setData('email', e.target.value)}
                                            className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100"
                                            placeholder="exemple@email.com"
                                        />
                                    </div>

                                    {profilForm.errors.email && (
                                        <p className="mt-1 text-xs text-red-600">
                                            {profilForm.errors.email}
                                        </p>
                                    )}
                                </div>

                                {/* Téléphone */}
                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                                        Numéro de téléphone
                                    </label>

                                    <div className="relative">
                                        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />

                                        <input
                                            type="tel"
                                            value={profilForm.data.telephone}
                                            onChange={(e) => profilForm.setData('telephone', e.target.value)}
                                            className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100"
                                            placeholder="Votre numéro"
                                        />
                                    </div>

                                    {profilForm.errors.telephone && (
                                        <p className="mt-1 text-xs text-red-600">
                                            {profilForm.errors.telephone}
                                        </p>
                                    )}
                                </div>
                            </div>

                            {profilForm.recentlySuccessful && (
                                <div className="flex items-center gap-2 rounded-xl bg-green-50 p-3 text-sm text-green-700">
                                    <CheckCircle2 size={18} />
                                    Votre profil a été mis à jour avec succès.
                                </div>
                            )}

                            <div className="flex justify-end border-t border-slate-100 pt-5">
                                <button
                                    type="submit"
                                    disabled={profilForm.processing}
                                    className="flex items-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    <Save size={18} />
                                    {profilForm.processing ? 'Enregistrement...' : 'Enregistrer les modifications'}
                                </button>
                            </div>
                        </form>
                    </section>

                    {/* Sécurité et mot de passe */}
                    <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
                        <div className="flex items-center gap-3 border-b border-slate-100 px-6 py-5">
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
                                <LockKeyhole size={21} />
                            </div>

                            <div>
                                <h2 className="font-bold text-slate-800">
                                    Sécurité du compte
                                </h2>
                                <p className="text-sm text-slate-500">
                                    Modifiez votre mot de passe pour protéger votre compte.
                                </p>
                            </div>
                        </div>

                        <form onSubmit={modifierMotDePasse} className="space-y-5 p-6">

                            {/* Ancien mot de passe */}
                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    Ancien mot de passe
                                </label>

                                <input
                                    type="password"
                                    autoComplete="current-password"
                                    value={passwordForm.data.ancien_mot_de_passe}
                                    onChange={(e) => passwordForm.setData('ancien_mot_de_passe', e.target.value)}
                                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100"
                                    placeholder="Saisissez votre ancien mot de passe"
                                />

                                {passwordForm.errors.ancien_mot_de_passe && (
                                    <p className="mt-1 text-xs text-red-600">
                                        {passwordForm.errors.ancien_mot_de_passe}
                                    </p>
                                )}
                            </div>

                            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

                                {/* Nouveau mot de passe */}
                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                                        Nouveau mot de passe
                                    </label>

                                    <input
                                        type="password"
                                        autoComplete="new-password"
                                        value={passwordForm.data.nouveau_mot_de_passe}
                                        onChange={(e) => passwordForm.setData('nouveau_mot_de_passe', e.target.value)}
                                        className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100"
                                        placeholder="Minimum 8 caractères"
                                    />

                                    {passwordForm.errors.nouveau_mot_de_passe && (
                                        <p className="mt-1 text-xs text-red-600">
                                            {passwordForm.errors.nouveau_mot_de_passe}
                                        </p>
                                    )}
                                </div>

                                {/* Confirmation */}
                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                                        Confirmer le nouveau mot de passe
                                    </label>

                                    <input
                                        type="password"
                                        autoComplete="new-password"
                                        value={passwordForm.data.nouveau_mot_de_passe_confirmation}
                                        onChange={(e) => passwordForm.setData('nouveau_mot_de_passe_confirmation', e.target.value)}
                                        className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100"
                                        placeholder="Confirmez votre mot de passe"
                                    />
                                </div>
                            </div>

                            {passwordForm.errors.nouveau_mot_de_passe_confirmation && (
                                <p className="text-xs text-red-600">
                                    {passwordForm.errors.nouveau_mot_de_passe_confirmation}
                                </p>
                            )}

                            {passwordForm.recentlySuccessful && (
                                <div className="flex items-center gap-2 rounded-xl bg-green-50 p-3 text-sm text-green-700">
                                    <CheckCircle2 size={18} />
                                    Votre mot de passe a été modifié avec succès.
                                </div>
                            )}

                            <div className="flex items-start gap-2 rounded-xl bg-orange-50 p-4 text-sm text-orange-800">
                                <AlertCircle size={18} className="mt-0.5 shrink-0" />
                                <p>
                                    Choisissez un mot de passe sécurisé d'au moins
                                    8 caractères et ne le partagez avec personne.
                                </p>
                            </div>

                            <div className="flex justify-end border-t border-slate-100 pt-5">
                                <button
                                    type="submit"
                                    disabled={passwordForm.processing}
                                    className="flex items-center gap-2 rounded-xl bg-slate-800 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-900 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    <KeyRound size={18} />
                                    {passwordForm.processing ? 'Modification...' : 'Modifier le mot de passe'}
                                </button>
                            </div>
                        </form>
                    </section>

                </div>
            </div>
        </AdministrateurLayout>
    );
}
