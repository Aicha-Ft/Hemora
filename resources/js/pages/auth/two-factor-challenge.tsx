
import { Head, Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';

export default function TwoFactorChallenge() {
    return (
        <>
            <Head title="Authentification indisponible" />

            <div className="space-y-6 text-center">
                <h1 className="text-xl font-semibold">
                    Fonctionnalité indisponible
                </h1>

                <p className="text-sm text-muted-foreground">
                    La double authentification n'est pas activée
                    pour le moment.
                </p>

                <Button asChild className="w-full">
                    <Link href="/login">
                        Retour à la connexion
                    </Link>
                </Button>
            </div>
        </>
    );
}
