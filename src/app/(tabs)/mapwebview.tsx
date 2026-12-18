import { useAssets } from 'expo-asset';
import { File } from 'expo-file-system';
import { useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { createElement, useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { WebView } from 'react-native-webview';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export default function MapWebViewScreen() {
  const router = useRouter();
  const theme = useTheme();
  const [assets, assetError] = useAssets([require('@/assets/html/map.html')]);
  const [htmlContent, setHtmlContent] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const loadHtmlAsset = useCallback(async () => {
    if (!assets || !assets[0]) {
      return;
    }

    setLoadError(null);
    try {
      const asset = assets[0];
      if (Platform.OS === 'web') {
        const response = await fetch(asset.uri);
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        const text = await response.text();
        setHtmlContent(text);
        return;
      }

      if (!asset.localUri) {
        await asset.downloadAsync();
      }
      const targetUri = asset.localUri ?? asset.uri;
      const file = new File(targetUri);
      const text = await file.text();
      setHtmlContent(text);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Gagal memuat peta lokal.');
    }
  }, [assets]);

  useEffect(() => {
    void loadHtmlAsset();
  }, [loadHtmlAsset]);

  const effectiveError = assetError?.message ?? loadError;

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {effectiveError ? (
        <View style={styles.centerState}>
          <Text style={[styles.errorTitle, { color: theme.text }]}>Gagal Memuat Peta</Text>
          <Text style={[styles.errorText, { color: theme.textSecondary }]}>{effectiveError}</Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => void loadHtmlAsset()}
            style={({ pressed }) => [
              styles.retryButton,
              { backgroundColor: theme.secondary },
              pressed && styles.pressed,
            ]}>
            <Text style={[styles.retryText, { color: theme.secondaryOn }]}>Muat Ulang</Text>
          </Pressable>
        </View>
      ) : !htmlContent ? (
        <View style={styles.centerState}>
          <ActivityIndicator size="large" color={theme.primary} />
          <Text style={[styles.loadingText, { color: theme.textSecondary }]}>
            Menyiapkan peta interaktif Catlas UGM...
          </Text>
        </View>
      ) : Platform.OS === 'web' ? (
        createElement('iframe', {
          srcDoc: htmlContent,
          title: 'Peta Catlas UGM',
          style: {
            width: '100%',
            height: '100%',
            border: 'none',
            flex: 1,
          },
        })
      ) : (
        <WebView
          originWhitelist={['*']}
          source={{ html: htmlContent, baseUrl: 'https://localhost' }}
          javaScriptEnabled
          domStorageEnabled
          style={styles.webview}
        />
      )}

      {/* Floating Action Button (+) untuk menambah titik lokasi kucing baru */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Tambah titik kucing baru"
        onPress={() => router.push('/forminputlocation')}
        style={({ pressed }) => [
          styles.fab,
          { backgroundColor: theme.primary },
          pressed && styles.fabPressed,
        ]}>
        <SymbolView
          name={{ ios: 'plus', android: 'add', web: 'add' }}
          size={28}
          tintColor={theme.primaryOn}
        />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  webview: {
    flex: 1,
  },
  centerState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.four,
    gap: Spacing.two,
  },
  loadingText: {
    fontSize: 14,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  errorText: {
    fontSize: 13,
    textAlign: 'center',
  },
  retryButton: {
    marginTop: Spacing.one,
    paddingHorizontal: Spacing.three,
    paddingVertical: 10,
    borderRadius: 12,
  },
  retryText: {
    fontSize: 14,
    fontWeight: '700',
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 24,
    width: 58,
    height: 58,
    borderRadius: 29,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 6,
  },
  fabPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.96 }],
  },
  pressed: {
    opacity: 0.8,
  },
});
