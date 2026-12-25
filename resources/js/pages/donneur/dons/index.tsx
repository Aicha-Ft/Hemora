
import { Head } from '@inertiajs/react';
import {
    Droplet,
    CalendarDays,
    MapPin,
    Heart,
    Clock,
    CheckCircle2,
    ClipboardList,
} from 'lucide-react';
import DonneurLayout from '@/layouts/donneur/layout';

interface Don {
    id: number;
    reference: string;
    date: string | null;
    lieu: string | null;
    groupe: string;
    statut: string;
    quantite_poches: number;
}

interface Statistiques {
    total_dons: number;
    vies_potentiellement_aidees: number;
    dernier_don: string | null;
    total_poches: number;
}

interface Props {
    historique: Don[];
    statistiques: Statistiques;
}

export default function DonsDonneur({
    historique = [],
    statistiques,
}: Props) {
    const totalDons = statistiques?.total_dons ?? 0;
    const viesAidees = statistiques?.vies_potentiellement_aidees ?? 0;
    const dernierDon = statistiques?.dernier_don ?? null;
    const totalPoches = statistiques?.total_poches ?? 0;

    return (
        <DonneurLayout>
            <Head title="Mes dons - Hemora" />

            <div className="min-h-screen">
                <header className="border-b border-gray-100 bg-white px-6 py-7 lg:px-10">
                    <p className="text-sm font-semibold text-red-600">
                        Espace donneur
                    </p>

                    <h1 className="mt-1 text-2xl font-bold text-gray-900">
                        Mes dons
                    </h1>

                    <p className="mt-2 text-sm text-gray-500">
                        Retrouvez l'historique de vos dons de sang confirmés.
                    </p>
                </header>

                <div className="space-y-7 px-6 py-8 lg:px-10">

                    {/* Statistiques */}
                    <section className="grid gap-4 sm:grid-cols-3">

                        <div className="rounded-2xl border border-gray-100 bg-white p-5">
                            <Droplet className="text-red-600" size={23} />

                            <p className="mt-4 text-sm text-gray-500">
                                Total des dons
                            </p>

                            <p className="mt-1 text-3xl font-bold text-gray-900">
                                {String(totalDons).padStart(2, '0')}
                            </p>
                        </div>

                        <div className="rounded-2xl border border-gray-100 bg-white p-5">
                            <Heart className="text-pink-600" size={23} />

                            <p className="mt-4 text-sm text-gray-500">
                                Vies potentiellement aidées
                            </p>

                            <p className="mt-1 text-3xl font-bold text-gray-900">
                                {String(viesAidees).padStart(2, '0')}
                            </p>

                            <p className="mt-1 text-xs text-gray-400">
                                Estimation basée sur {totalPoches} poche(s) de sang.
                            </p>
                        </div>

                        <div className="rounded-2xl border border-gray-100 bg-white p-5">
                            <CalendarDays className="text-blue-600" size={23} />

                            <p className="mt-4 text-sm text-gray-500">
                                Dernier don
                            </p>

                            <p className="mt-1 text-xl font-bold text-gray-900">
                                {dernierDon ?? 'Aucun don'}
                            </p>
                        </div>

                    </section>

                    {/* Historique */}
                    <section className="rounded-2xl border border-gray-100 bg-white shadow-sm">

                        <div className="border-b border-gray-100 px-6 py-5">
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-red-600">
                                    <ClipboardList size={21} />
                                </div>

                                <div>
                                    <h2 className="font-bold text-gray-900">
                                        Historique des dons
                                    </h2>

                                    <p className="mt-1 text-sm text-gray-500">
                                        Consultez vos précédentes participations.
                                    </p>
                                </div>
                            </div>
                        </div>

                        {historique.length > 0 ? (
                            <div className="divide-y divide-gray-100">

                                {historique.map((don) => (
                                    <article
                                        key={don.id}
                                        className="flex flex-col gap-4 px-6 py-5 md:flex-row md:items-center md:justify-between"
                                    >
                                        <div className="flex items-center gap-4">
                                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
                                                <Droplet size={23} />
                                            </div>

                                            <div>
                                                <h3 className="font-semibold text-gray-900">
                                                    Don de sang — {don.groupe}
                                                </h3>

                                                <p className="mt-1 text-xs text-gray-400">
                                                    {don.reference}
                                                </p>

                                                <div className="mt-2 flex flex-wrap gap-4 text-xs text-gray-500">

                                                    <span className="flex items-center gap-1.5">
                                                        <CalendarDays size={14} />
                                                        {don.date ?? 'Date non disponible'}
                                                    </span>

                                                    <span className="flex items-center gap-1.5">
                                                        <MapPin size={14} />
                                                        {don.lieu || 'Lieu non renseigné'}
                                                    </span>

                                                </div>

                                                <p className="mt-2 text-xs text-gray-500">
                                                    Quantité : {don.quantite_poches} poche(s)
                                                </p>
                                            </div>
                                        </div>

                                        <span className="inline-flex w-fit items-center gap-2 rounded-full bg-green-50 px-3 py-2 text-xs font-semibold text-green-700">
                                            <CheckCircle2 size={15} />
                                            {don.statut}
                                        </span>
                                    </article>
                                ))}

                            </div>
                        ) : (
                            <div className="px-6 py-14 text-center">
                                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-500">
                                    <Droplet size={30} />
                                </div>

                                <h3 className="mt-5 font-semibold text-gray-900">
                                    Aucun don enregistré
                                </h3>

                                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
                                    Votre historique sera alimenté automatiquement
                                    lorsque le donneur et le demandeur auront tous
                                    les deux confirmé la réalisation du don.
                                </p>
                            </div>
                        )}

                    </section>

                    {/* Information */}
                    <div className="flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4">
                        <Clock
                            size={19}
                            className="mt-0.5 shrink-0 text-blue-600"
                        />

                        <p className="text-xs leading-5 text-blue-800">
                            Un don apparaît dans votre historique uniquement
                            après confirmation du don par le donneur et
                            confirmation de réception par le demandeur.
                            Les statistiques sont actualisées automatiquement.
                        </p>
                    </div>

                </div>
            </div>
        </DonneurLayout>
    );
}
