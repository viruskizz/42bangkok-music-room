import AppButton from '@/components/ui/AppButton';
import ScreenContainer from '@/components/ui/ScreenContainer';
import { clearTokens } from '@/services/tokenStorage';
import { useAuthStore } from '@/stores/authStore';
import { router } from 'expo-router';
import { Text, View } from 'react-native';




console.log("Home being called?")
export default function HomeScreen() {
    const setStatus = useAuthStore(
        (state) => state.setStatus
    );

    const handleLogout = async () => {
        try {
            await clearTokens();
            setStatus('unauthenticated');
        } catch (error) {
            console.error('Logout failed:', error);
        }
    };


    return (

        <ScreenContainer>
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                <Text>Music Room Home XXY</Text>
                <AppButton title='Player Preview' onPress={() => router.push('/(app)/preview')} />

                <AppButton title='logout' onPress={handleLogout} />
            </View>
        </ScreenContainer>
    );
}