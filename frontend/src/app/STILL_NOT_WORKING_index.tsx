import { Redirect } from 'expo-router';

import { useAuthStore } from '@/stores/authStore';

export default function Index() {


    const isLoggedIn = useAuthStore(
        (state) => state.isLoggedIn
    )
    // const {
    //     isInitialized,
    //     hasCompletedOnboarding,
    //     // isLoggedIn,
    // } = useApp();

    // Still initializing
    // if (!isInitialized) {
    //     return null;
    // }

    // First-time user
    // if (!hasCompletedOnboarding) {
    //     return <Redirect href="/onboarding" />;
    // }

    // Not logged in
    if (!isLoggedIn) {
        return <Redirect href="/login" />;
    }

    // Authenticated
    return <Redirect href="/home" />;
}