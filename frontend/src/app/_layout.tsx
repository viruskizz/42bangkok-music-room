import ScreenContainer from '@/components/ui/ScreenContainer';
import Toast from '@/components/ui/Toast';
import { AudioProvider } from '@/contexts/AudioContext';
import { useAuthStore } from '@/stores/authStore';
import { useToastStore } from '@/stores/toastStore';
import { Stack } from 'expo-router';
import { useEffect } from 'react';



// export const unstable_settings = {
//   anchor: '(auth)/login',
// };


// const isLoggedIn = false

console.log("(auth)/_layout.tsx is Being called?")

export default function RootLayout() {

  const message = useToastStore(
    (state) => state.message
  );

  const visible = useToastStore(
    (state) => state.visible
  );

  const toastType = useToastStore((state) => state.toastType);

  const hideToast = useToastStore(
    (state) => state.hideToast
  );

  const isLoggedIn = useAuthStore(
    (state) => state.isLoggedIn
  )
  const status = useAuthStore(
    (state) => state.status
  );

  console.log('RootLayout rendered:', isLoggedIn);


  const initializeAuth = useAuthStore(
    (state) => state.initializeAuth
  );
  console.log("isLoggedIn,?", isLoggedIn)


  useEffect(() => {
    console.log("in useEffect()!")
    initializeAuth();
  }, [initializeAuth]);

  if (status === 'loading')
    return null



  return (

    <ScreenContainer>
      <AudioProvider>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="index" />

          <Stack.Protected guard={!isLoggedIn}>
            <Stack.Screen name="(auth)/login" />
          </Stack.Protected>

          <Stack.Protected guard={isLoggedIn}>
            <Stack.Screen name="(app)/home" />
          </Stack.Protected>
        </Stack>
      </AudioProvider>
      <Toast
        message={message}
        toastType={toastType}
        visible={visible}
        onHide={hideToast}
      />
    </ScreenContainer>


  );
}