
import { Head, Link, useForm } from '@inertiajs/react';
import DemandeurLayout from '@/layouts/demandeur/layout';
import {
    ArrowLeft,
    Droplet,
    MapPin,
    CalendarDays,
    Building2,
    FileText,
    AlertTriangle,
    CheckCircle2,
    LoaderCircle,
} from 'lucide-react';
import type { FormEvent } from 'react';

interface DemandeForm {
    nom_beneficiaire: string;
    groupe_sanguin: string;
    rhesus: string;
    quantite_poches: number;
    date_besoin: string;
    niveau_urgence: string;
    ville: string;
    adresse_etablissement: string;
    nom_etablissement: string;
    description: string;
}

const groupesSanguins = ['A', 'B', 'AB', 'O'];

const urgences = [
    { value: 'faible', label: 'Faible', description: 'Besoin non immédiat' },
    { value: 'moyen', label: 'Moyenne', description: 'Besoin à planifier' },
    { value: 'eleve', label: 'Élevée', description: 'Besoin prioritaire' },
    { value: 'critique', label: 'Critique', description: 'Besoin très urgent' },
];

function ChampErreur({ message }: { message?: string }) {
    if (!message) return null;

    return (
        <p className="mt-1.5 text-sm text-red-600">
            {message}
        </p>
    );
}

function Label({
    children,
    required = false,
}: {
    children: React.ReactNode;
    required?: boolean;
}) {
    return (
        <label className="mb-2 block text-sm font-semibold text-[#17243A]">
            {children}
            {required && <span className="ml-1 text-red-500">*</span>}
        </label>
    );
}

const inputClass =
    'w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-[#17243A] outline-none transition placeholder:text-gray-400 focus:border-[#8F1728] focus:ring-2 focus:ring-[#8F1728]/10';

export default function CreateDemande() {
    const { data, setData, post, processing, errors } = useForm<DemandeForm>({
        nom_beneficiaire: '',
        groupe_sanguin: '',
        rhesus: '',
        quantite_poches: 1,
        date_besoin: '',
        niveau_urgence: 'moyen',
        ville: '',
        adresse_etablissement: '',
        nom_etablissement: '',
        description: '',
    });

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        post('/demandeur/demandes');
    };

    const dateMinimum = new Date().toISOString().split('T')[0];

    return (
        <DemandeurLayout>
            <Head title="Créer une demande de sang - Hemora" />

            <div className="mx-auto max-w-5xl space-y-7">
                <div>
                    <Link
                        href="/demandeur/demandes"
                        className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-[#8F1728]"
                    >
                        <ArrowLeft size={17} />
                        Retour aux demandes
                    </Link>

                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h1 className="text-2xl font-bold text-[#17243A] sm:text-3xl">
                                Nouvelle demande de sang
                            </h1>
                            <p className="mt-2 text-sm text-gray-500">
                                Remplissez les informations pour publier votre demande.
                            </p>
                        </div>

                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FBEDEF] text-[#8F1728]">
                            <Droplet size={25} />
                        </div>
                    </div>
                </div>

                <div className="rounded-2xl border border-red-100 bg-[#FBEDEF]/70 p-4">
                    <div className="flex items-start gap-3">
                        <AlertTriangle className="mt-0.5 shrink-0 text-[#8F1728]" size={20} />
                        <div>
                            <p className="font-semibold text-[#8F1728]">
                                Informations importantes
                            </p>
                            <p className="mt-1 text-sm leading-6 text-gray-600">
                                Vérifiez soigneusement les informations médicales et les coordonnées
                                de l'établissement avant de soumettre votre demande.
                            </p>
                        </div>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7">
                        <div className="mb-6 flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FBEDEF] text-[#8F1728]">
                                <Droplet size={20} />
                            </div>
                            <div>
                                <h2 className="font-bold text-[#17243A]">
                                    Informations sur le bénéficiaire
                                </h2>
                                <p className="text-xs text-gray-500">
                                    Identité et caractéristiques sanguines
                                </p>
                            </div>
                        </div>

                        <div className="grid gap-5 sm:grid-cols-2">
                            <div className="sm:col-span-2">
                                <Label required>Nom du bénéficiaire</Label>
                                <input
                                    type="text"
                                    value={data.nom_beneficiaire}
                                    onChange={(e) => setData('nom_beneficiaire', e.target.value)}
                                    placeholder="Nom et prénom du bénéficiaire"
                                    className={inputClass}
                                    required
                                />
                                <ChampErreur message={errors.nom_beneficiaire} />
                            </div>

                            <div>
                                <Label required>Groupe sanguin</Label>
                                <select
                                    value={data.groupe_sanguin}
                                    onChange={(e) => setData('groupe_sanguin', e.target.value)}
                                    className={inputClass}
                                    required
                                >
                                    <option value="">Sélectionner</option>
                                    {groupesSanguins.map((groupe) => (
                                        <option key={groupe} value={groupe}>
                                            {groupe}
                                        </option>
                                    ))}
                                </select>
                                <ChampErreur message={errors.groupe_sanguin} />
                            </div>

                            <div>
                                <Label required>Facteur Rhésus</Label>
                                <select
                                    value={data.rhesus}
                                    onChange={(e) => setData('rhesus', e.target.value)}
                                    className={inputClass}
                                    required
                                >
                                    <option value="">Sélectionner</option>
                                    <option value="positif">Positif (+)</option>
                                    <option value="negatif">Négatif (-)</option>
                                </select>
                                <ChampErreur message={errors.rhesus} />
                            </div>

                            <div>
                                <Label required>Nombre de poches nécessaires</Label>
                                <input
                                    type="number"
                                    min="1"
                                    max="100"
                                    value={data.quantite_poches}
                                    onChange={(e) =>
                                        setData('quantite_poches', Number(e.target.value))
                                    }
                                    className={inputClass}
                                    required
                                />
                                <ChampErreur message={errors.quantite_poches} />
                            </div>

                            <div>
                                <Label required>Date du besoin</Label>
                                <input
                                    type="date"
                                    min={dateMinimum}
                                    value={data.date_besoin}
                                    onChange={(e) => setData('date_besoin', e.target.value)}
                                    className={inputClass}
                                    required
                                />
                                <ChampErreur message={errors.date_besoin} />
                            </div>
                        </div>
                    </section>

                    <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7">
                        <div className="mb-6 flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
                                <AlertTriangle size={20} />
                            </div>
                            <div>
                                <h2 className="font-bold text-[#17243A]">
                                    Niveau d'urgence
                                </h2>
                                <p className="text-xs text-gray-500">
                                    Indiquez le degré de priorité de votre demande
                                </p>
                            </div>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                            {urgences.map((urgence) => (
                                <label
                                    key={urgence.value}
                                    className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${
                                        data.niveau_urgence === urgence.value
                                            ? 'border-[#8F1728] bg-[#FBEDEF]/60'
                                            : 'border-gray-200 hover:border-gray-300'
                                    }`}
                                >
                                    <input
                                        type="radio"
                                        name="niveau_urgence"
                                        value={urgence.value}
                                        checked={data.niveau_urgence === urgence.value}
                                        onChange={() =>
                                            setData('niveau_urgence', urgence.value)
                                        }
                                        className="mt-1 accent-[#8F1728]"
                                    />
                                    <span>
                                        <span className="block text-sm font-semibold text-[#17243A]">
                                            {urgence.label}
                                        </span>
                                        <span className="mt-1 block text-xs text-gray-500">
                                            {urgence.description}
                                        </span>
                                    </span>
                                </label>
                            ))}
                        </div>
                        <ChampErreur message={errors.niveau_urgence} />
                    </section>

                    <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7">
                        <div className="mb-6 flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                                <MapPin size={20} />
                            </div>
                            <div>
                                <h2 className="font-bold text-[#17243A]">
                                    Lieu de prise en charge
                                </h2>
                                <p className="text-xs text-gray-500">
                                    Où le don de sang est-il nécessaire ?
                                </p>
                            </div>
                        </div>

                        <div className="grid gap-5 sm:grid-cols-2">
                            <div>
                                <Label required>Ville</Label>
                                <input
                                    type="text"
                                    value={data.ville}
                                    onChange={(e) => setData('ville', e.target.value)}
                                    placeholder="Ex. : Médenine"
                                    className={inputClass}
                                    required
                                />
                                <ChampErreur message={errors.ville} />
                            </div>

                            <div>
                                <Label required>Adresse de l'établissement</Label>
                                <input
                                    type="text"
                                    value={data.adresse_etablissement}
                                    onChange={(e) =>
                                        setData('adresse_etablissement', e.target.value)
                                    }
                                    placeholder="Adresse complète"
                                    className={inputClass}
                                    required
                                />
                                <ChampErreur message={errors.adresse_etablissement} />
                            </div>

                            <div className="sm:col-span-2">
                                <Label>Nom de l'établissement</Label>
                                <div className="relative">
                                    <Building2
                                        size={18}
                                        className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                                    />
                                    <input
                                        type="text"
                                        value={data.nom_etablissement}
                                        onChange={(e) =>
                                            setData('nom_etablissement', e.target.value)
                                        }
                                        placeholder="Ex. : Hôpital régional..."
                                        className={`${inputClass} pl-11`}
                                    />
                                </div>
                                <ChampErreur message={errors.nom_etablissement} />
                            </div>
                        </div>
                    </section>

                    <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7">
                        <div className="mb-6 flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gray-100 text-gray-600">
                                <FileText size={20} />
                            </div>
                            <div>
                                <h2 className="font-bold text-[#17243A]">
                                    Informations complémentaires
                                </h2>
                                <p className="text-xs text-gray-500">
                                    Ajoutez des précisions utiles aux donneurs
                                </p>
                            </div>
                        </div>

                        <Label>Description</Label>
                        <textarea
                            rows={4}
                            maxLength={2000}
                            value={data.description}
                            onChange={(e) => setData('description', e.target.value)}
                            placeholder="Ajoutez des informations complémentaires concernant la demande..."
                            className={`${inputClass} resize-y`}
                        />
                        <div className="mt-1 flex justify-between gap-3">
                            <ChampErreur message={errors.description} />
                            <span className="ml-auto text-xs text-gray-400">
                                {data.description.length}/2000
                            </span>
                        </div>
                    </section>

                    <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                        <Link
                            href="/demandeur/demandes"
                            className="inline-flex items-center justify-center rounded-xl border border-gray-200 px-6 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
                        >
                            Annuler
                        </Link>

                        <button
                            type="submit"
                            disabled={processing}
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#8F1728] px-7 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#741322] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {processing ? (
                                <>
                                    <LoaderCircle size={18} className="animate-spin" />
                                    Envoi en cours...
                                </>
                            ) : (
                                <>
                                    <CheckCircle2 size={18} />
                                    Soumettre la demande
                                </>
                            )}
                        </button>
                    </div>

                    <p className="text-center text-xs text-gray-400">
                        Les champs marqués d'un astérisque (*) sont obligatoires.
                    </p>
                </form>
            </div>
        </DemandeurLayout>
    );
}
