
export type RoleUtilisateur = 'administrateur' | 'donneur' | 'demandeur';

export type User = {
    id: number;
    nom: string;
    prenom: string;
    email: string;
    telephone: string | null;
    role: RoleUtilisateur;
    actif: boolean;
    avatar?: string | null;
    email_verified_at: string | null;
    two_factor_enabled?: boolean;
    created_at: string;
    updated_at: string;
};

export type Auth = {
    user: User | null;
};

export type Passkey = {
    id: number;
    name: string;
    authenticator: string | null;
    created_at_diff: string;
    last_used_at_diff: string | null;
};

export type TwoFactorSetupData = {
    svg: string;
    url: string;
};

export type TwoFactorSecretKey = {
    secretKey: string;
};
