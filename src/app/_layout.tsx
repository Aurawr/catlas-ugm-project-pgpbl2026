import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { useColorScheme } from 'react-native';

import { Colors } from '@/constants/theme';
import { ensureOfficialCatRouteSeeded } from '@/services/seedOfficialRoute';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme === 'dark' ? 'dark' : 'light'];

  useEffect(() => {
    SplashScreen.hideAsync().catch(() => {
      // Abaikan jika splash screen sudah tersembunyi
    });
    void ensureOfficialCatRouteSeeded();
  }, []);

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: theme.card },
          headerTintColor: theme.text,
          headerShadowVisible: false,
        }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="forminputlocation"
          options={{
            title: 'Tambah Lokasi Kucing',
            headerBackTitle: 'Kembali',
          }}
        />
        <Stack.Screen
          name="formeditlocation"
          options={{
            title: 'Edit Lokasi Kucing',
            headerBackTitle: 'Kembali',
          }}
        />
      </Stack>
    </ThemeProvider>
  );
}
