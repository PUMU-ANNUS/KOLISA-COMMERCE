import { ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';

import { getAppTheme } from '@/constants/theme';
import { StoreProvider, useStore } from '@/store/useStore';

if (typeof window !== 'undefined') {
  window.addEventListener?.('unhandledrejection', (event) => {
    const msg = event.reason?.message ?? String(event.reason);
    if (msg.includes('keep awake')) {
      event.preventDefault();
      event.stopPropagation();
    }
  });
}

export const unstable_settings = {
  initialRouteName: 'index',
};

function ThemeLayout() {
  const { theme } = useStore();
  const appTheme = getAppTheme(theme);
  return (
    <ThemeProvider value={appTheme}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="landing" />
        <Stack.Screen name="auth" />
        <Stack.Screen name="auth-cloud" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Rapport' }} />
      </Stack>
      <StatusBar style={theme === 'dark' ? 'light' : 'dark'} />
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <StoreProvider>
      <ThemeLayout />
    </StoreProvider>
  );
}
