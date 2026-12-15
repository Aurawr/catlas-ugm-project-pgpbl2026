import { Tabs } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { Platform } from 'react-native';

import { useTheme } from '@/hooks/use-theme';

export default function TabLayout() {
  const theme = useTheme();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: theme.primary,
        tabBarInactiveTintColor: theme.textSecondary,
        tabBarStyle: {
          backgroundColor: theme.card,
          borderTopColor: theme.border,
          borderTopWidth: 1,
          height: Platform.OS === 'ios' ? 84 : 66,
          paddingTop: 6,
          paddingBottom: Platform.OS === 'ios' ? 24 : 10,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
        headerStyle: {
          backgroundColor: theme.card,
        },
        headerTintColor: theme.text,
        headerShadowVisible: false,
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Beranda',
          headerShown: false,
          tabBarIcon: ({ color, size }) => (
            <SymbolView
              name={{ ios: 'house.fill', android: 'home', web: 'home' }}
              size={size ?? 22}
              tintColor={color}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="mapwebview"
        options={{
          title: 'Peta Catlas',
          headerTitle: 'Peta Catlas UGM',
          tabBarIcon: ({ color, size }) => (
            <SymbolView
              name={{ ios: 'map.fill', android: 'map', web: 'map' }}
              size={size ?? 22}
              tintColor={color}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="lokasi"
        options={{
          title: 'Data Kucing & Rute',
          headerTitle: 'Data Kucing & Rute',
          tabBarIcon: ({ color, size }) => (
            <SymbolView
              name={{ ios: 'pawprint.fill', android: 'pets', web: 'pets' }}
              size={size ?? 22}
              tintColor={color}
            />
          ),
        }}
      />
    </Tabs>
  );
}
