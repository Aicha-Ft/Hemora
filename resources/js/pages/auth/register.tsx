
import { Form, Head } from '@inertiajs/react';
import {
    UserRound,
    Mail,
    Phone,
    LockKeyhole,
    Heart,
    HandHeart,
    Search,
} from 'lucide-react';

import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import TextLink from '@/components/text-link';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';

import { login } from '@/routes';
import { store } from '@/routes/register';

type Props = {
    passwordRules: string;
};

export default function Register({ passwordRules }: Props) {
    return (
        <>
            <Head title="Inscription - Hemora" />

            <Form
                {...store.form()}
                resetOnSuccess={['password', 'password_confirmation']}
                disableWhileProcessing
                className="flex flex-col gap-5"
            >
                {({ processing, errors }) => (
                    <>
                        <div className="grid gap-5">

                            {/* Nom et prénom */}
                            <div className="grid gap-4 sm:grid-cols-2">

                                <div className="grid gap-2">
                                    <Label htmlFor="nom" className="font-semibold text-slate-700">
                                        Nom
                                    </Label>

                                    <div className="relative">
                                        <UserRound
                                            size={18}
                                            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                                        />

                                        <Input
                                            id="nom"
                                            type="text"
                                            required
                                            autoFocus
                                            autoComplete="family-name"
                                            name="nom"
                                            placeholder="Votre nom"
                                            className="h-11 rounded-xl border-slate-200 bg-slate-50 pl-10 focus-visible:ring-rose-600"
                                        />
                                    </div>

                                    <InputError message={errors.nom} />
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="prenom" className="font-semibold text-slate-700">
                                        Prénom
                                    </Label>

                                    <div className="relative">
                                        <UserRound
                                            size={18}
                                            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                                        />

                                        <Input
                                            id="prenom"
                                            type="text"
                                            required
                                            autoComplete="given-name"
                                            name="prenom"
                                            placeholder="Votre prénom"
                                            className="h-11 rounded-xl border-slate-200 bg-slate-50 pl-10 focus-visible:ring-rose-600"
                                        />
                                    </div>

                                    <InputError message={errors.prenom} />
                                </div>
                            </div>

                            {/* Email */}
                            <div className="grid gap-2">
                                <Label htmlFor="email" className="font-semibold text-slate-700">
                                    Adresse e-mail
                                </Label>

                                <div className="relative">
                                    <Mail
                                        size={18}
                                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                                    />

                                    <Input
                                        id="email"
                                        type="email"
                                        required
                                        autoComplete="email"
                                        name="email"
                                        placeholder="exemple@email.com"
                                        className="h-11 rounded-xl border-slate-200 bg-slate-50 pl-10 focus-visible:ring-rose-600"
                                    />
                                </div>

                                <InputError message={errors.email} />
                            </div>

                            {/* Téléphone */}
                            <div className="grid gap-2">
                                <Label htmlFor="telephone" className="font-semibold text-slate-700">
                                    Numéro de téléphone
                                    <span className="ml-1 text-xs font-normal text-slate-400">
                                        (facultatif)
                                    </span>
                                </Label>

                                <div className="relative">
                                    <Phone
                                        size={18}
                                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                                    />

                                    <Input
                                        id="telephone"
                                        type="tel"
                                        autoComplete="tel"
                                        name="telephone"
                                        placeholder="+216 XX XXX XXX"
                                        className="h-11 rounded-xl border-slate-200 bg-slate-50 pl-10 focus-visible:ring-rose-600"
                                    />
                                </div>

                                <InputError message={errors.telephone} />
                            </div>

                            {/* Choix du rôle */}
                            <div className="grid gap-3">
                                <div>
                                    <Label className="font-semibold text-slate-700">
                                        Quel type de compte souhaitez-vous créer ?
                                    </Label>

                                    <p className="mt-1 text-xs text-slate-500">
                                        Choisissez votre profil sur Hemora.
                                    </p>
                                </div>

                                <div className="grid gap-3 sm:grid-cols-2">

                                    {/* Demandeur */}
                                    <label
                                        htmlFor="role-demandeur"
                                        className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 transition hover:border-rose-300 has-[:checked]:border-rose-600 has-[:checked]:bg-rose-50"
                                    >
                                        <input
                                            id="role-demandeur"
                                            type="radio"
                                            name="role"
                                            value="demandeur"
                                            defaultChecked
                                            required
                                            className="mt-1 h-4 w-4 accent-[#80152b]"
                                        />

                                        <span className="flex flex-col gap-2">
                                            <span className="flex items-center gap-2 font-semibold text-slate-800">
                                                <Search size={18} className="text-rose-700" />
                                                Demandeur
                                            </span>

                                            <span className="text-xs leading-5 text-slate-500">
                                                Je cherche du sang et souhaite publier des demandes.
                                            </span>
                                        </span>
                                    </label>

                                    {/* Donneur */}
                                    <label
                                        htmlFor="role-donneur"
                                        className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 transition hover:border-rose-300 has-[:checked]:border-rose-600 has-[:checked]:bg-rose-50"
                                    >
                                        <input
                                            id="role-donneur"
                                            type="radio"
                                            name="role"
                                            value="donneur"
                                            required
                                            className="mt-1 h-4 w-4 accent-[#80152b]"
                                        />

                                        <span className="flex flex-col gap-2">
                                            <span className="flex items-center gap-2 font-semibold text-slate-800">
                                                <HandHeart size={18} className="text-rose-700" />
                                                Donneur
                                            </span>

                                            <span className="text-xs leading-5 text-slate-500">
                                                Je souhaite donner mon sang et aider les autres.
                                            </span>
                                        </span>
                                    </label>
                                </div>

                                <InputError message={errors.role} />
                            </div>

                            {/* Mot de passe */}
                            <div className="grid gap-2">
                                <Label htmlFor="password" className="font-semibold text-slate-700">
                                    Mot de passe
                                </Label>

                                <div className="relative">
                                    <LockKeyhole
                                        size={18}
                                        className="absolute left-3.5 top-1/2 z-10 -translate-y-1/2 text-slate-400"
                                    />

                                    <PasswordInput
                                        id="password"
                                        required
                                        autoComplete="new-password"
                                        name="password"
                                        placeholder="Créer un mot de passe"
                                        passwordrules={passwordRules}
                                        className="h-11 rounded-xl border-slate-200 bg-slate-50 pl-10 focus-visible:ring-rose-600"
                                    />
                                </div>

                                <InputError message={errors.password} />
                            </div>

                            {/* Confirmation */}
                            <div className="grid gap-2">
                                <Label
                                    htmlFor="password_confirmation"
                                    className="font-semibold text-slate-700"
                                >
                                    Confirmer le mot de passe
                                </Label>

                                <div className="relative">
                                    <LockKeyhole
                                        size={18}
                                        className="absolute left-3.5 top-1/2 z-10 -translate-y-1/2 text-slate-400"
                                    />

                                    <PasswordInput
                                        id="password_confirmation"
                                        required
                                        autoComplete="new-password"
                                        name="password_confirmation"
                                        placeholder="Confirmer le mot de passe"
                                        passwordrules={passwordRules}
                                        className="h-11 rounded-xl border-slate-200 bg-slate-50 pl-10 focus-visible:ring-rose-600"
                                    />
                                </div>

                                <InputError message={errors.password_confirmation} />
                            </div>

                            {/* Bouton */}
                            <Button
                                type="submit"
                                disabled={processing}
                                data-test="register-user-button"
                                className="mt-2 h-12 w-full rounded-xl bg-[#80152b] text-base font-semibold text-white shadow-md shadow-rose-900/10 transition hover:bg-[#681123]"
                            >
                                {processing ? (
                                    <>
                                        <Spinner />
                                        Création du compte...
                                    </>
                                ) : (
                                    <>
                                        <Heart size={18} />
                                        Créer mon compte
                                    </>
                                )}
                            </Button>
                        </div>

                        {/* Connexion */}
                        <div className="border-t border-slate-100 pt-5 text-center text-sm text-slate-500">
                            Vous avez déjà un compte ?{' '}
                            <TextLink
                                href={login()}
                                className="font-bold text-[#9f1239] hover:text-rose-800"
                            >
                                Se connecter
                            </TextLink>
                        </div>
                    </>
                )}
            </Form>
        </>
    );
}

Register.layout = {
    title: 'Rejoignez Hemora',
    description: 'Créez votre compte et participez à une communauté qui sauve des vies.',
};
