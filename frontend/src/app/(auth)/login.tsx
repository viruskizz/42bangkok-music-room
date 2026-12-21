import AppButton from '@/components/ui/AppButton';
import AppTextInput from '@/components/ui/AppTextInput';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { login } from '@/services/auth';
import { useAuthStore } from '@/stores/authStore';
import { useToastStore } from '@/stores/toastStore';




export default function HomeScreen() {
  const [username, setUsername] = useState('brownnoteandbluepen@gmail.com');
  const [password, setPassword] = useState('password');

  const showToast = useToastStore(
    (state) => state.showToast
  );
  const setStatus = useAuthStore((state) => state.setStatus);

  async function handleLogin() {


    try {
      const result = await login(username, password);

      console.log(result.accessToken);
      console.log(result.refreshToken);

      setStatus('authenticated');
      // router.replace('/home')

      showToast(
        'Login success', 'success'
      )

      console.log('Login state:', useAuthStore.getState().isLoggedIn);
    } catch (error) {
      showToast(
        error instanceof Error
          ? error.message
          : 'Something went wrong',
        'alert'
      )

    }
  }




  return (
    <View style={styles.container}>
      <Text style={styles.title}>Login</Text>

      <AppTextInput
        style={styles.input}
        placeholder="Username"
        value={username}
        onChangeText={setUsername}
        autoCapitalize="none"
      />

      <AppTextInput placeholder="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry />

      <AppButton title="Login" onPress={handleLogin} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    gap: 12,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  input: {
    width: '100%',
    maxWidth: 320,
    height: 48,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    paddingHorizontal: 12,
  },
});