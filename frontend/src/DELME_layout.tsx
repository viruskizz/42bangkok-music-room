import { useAuthStore } from '@/stores/authStore';
import { Stack } from 'expo-router';

export default function RootLayout() {
    const isLoggedIn = useAuthStore(
        (state) => state.isLoggedIn
    );

    return (
        <Stack>
            <Stack.Protected guard={!isLoggedIn}>
                <Stack.Screen
                    name="(auth)"
                    options={{ headerShown: false }}
                />
            </Stack.Protected>

            <Stack.Protected guard={isLoggedIn}>
                <Stack.Screen
                    name="(app)"
                    options={{ headerShown: false }}
                />
            </Stack.Protected>
        </Stack>
    );
}