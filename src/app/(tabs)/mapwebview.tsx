import { SymbolView } from 'expo-symbols';
import { StyleSheet, Text, View } from 'react-native';

import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export default function MapWebViewScreen() {
  const theme = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View
        style={[
          styles.card,
          {
            backgroundColor: theme.card,
            borderColor: theme.border,
          },
        ]}>
        <View style={[styles.iconBox, { backgroundColor: theme.secondarySoft }]}>
          <SymbolView
            name={{ ios: 'map.fill', android: 'map', web: 'map' }}
            size={32}
            tintColor={theme.secondary}
          />
        </View>
        <Text style={[styles.title, { color: theme.text }]}>Peta Catlas UGM</Text>
        <Text style={[styles.description, { color: theme.textSecondary }]}>
          Halaman ini disiapkan untuk menampilkan peta interaktif WebView berisi titik lokasi
          kucing kampus dan rute jogging di Universitas Gadjah Mada.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.three,
  },
  card: {
    width: '100%',
    maxWidth: MaxContentWidth,
    borderRadius: 20,
    borderWidth: 1,
    padding: Spacing.four,
    alignItems: 'center',
    gap: Spacing.two,
  },
  iconBox: {
    width: 64,
    height: 64,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.one,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    textAlign: 'center',
  },
  description: {
    fontSize: 14,
    lineHeight: 21,
    textAlign: 'center',
  },
});
