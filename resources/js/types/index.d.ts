export interface SuspensionNotice {
    message: string;
    reason?: string | null;
    suspended_at?: string | null;
}

export interface User {
    id: number;
    name: string;
    email: string;
    phone?: string;
    loyalty_points?: number;
    role?: 'ADMIN' | 'PARTNER' | 'USER' | string;
    is_suspended?: boolean;
    suspended_at?: string | null;
    suspension_reason?: string | null;
    email_verified_at?: string;
}

export interface SavedPassenger {
    id: number;
    user_id: number;
    title: 'MR' | 'MRS' | 'MISS';
    first_name: string;
    last_name: string;
    id_type: 'KTP' | 'PASSPORT';
    id_number: string;
    email?: string;
    phone?: string;
    created_at?: string;
    updated_at?: string;
}

export type PageProps<
    T extends Record<string, unknown> = Record<string, unknown>,
> = T & {
    auth: {
        user: User;
    };
    flash?: {
        message?: string;
        success?: string;
        error?: string;
        status?: string;
        suspension_notice?: SuspensionNotice | null;
    };
};
