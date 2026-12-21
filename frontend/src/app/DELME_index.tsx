import { useAuthStore } from '@/stores/authStore';
import { Redirect } from 'expo-router';

export default function Index() {
    const isLoggedIn = useAuthStore(
        (state) => state.isLoggedIn
    );

    return isLoggedIn
        ? <Redirect href="/home" />
        : <Redirect href="/login" />;
}