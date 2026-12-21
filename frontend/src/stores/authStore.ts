import { getAccessToken } from '@/services/tokenStorage';
import type { AuthStatus } from '@/types/auth';
import { create } from 'zustand';

interface AuthState {
    status: AuthStatus;
    isLoggedIn: boolean;

    setStatus: (status: AuthStatus) => void;
    initializeAuth: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
    status: 'loading',
    isLoggedIn: false,

    setStatus: (status) =>
        set({
            status,
            isLoggedIn: status === 'authenticated',
        }),

    initializeAuth: async () => {
        try {
            const accessToken = await getAccessToken();

            set({
                status: accessToken ? 'authenticated' : 'unauthenticated',
                isLoggedIn: !!accessToken,
            });

            console.log(" INSIDE ", !!accessToken)
        } catch (error) {
            console.error('Failed to restore authentication:', error);

            set({
                status: 'unauthenticated',
                isLoggedIn: false,
            });
        }
    },
}));