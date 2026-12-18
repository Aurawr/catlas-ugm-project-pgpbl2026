import { useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useEffect } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useCatlasSummary } from '@/hooks/use-catlas-summary';
import { useTheme } from '@/hooks/use-theme';
import { ensureDummyCatsSeeded } from '@/services/seedDummyCats';
import { ensureOfficialCatRouteSeeded } from '@/services/seedOfficialRoute';

export default function HomeScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { catCount, routeCount, loading, error, isConfigured } = useCatlasSummary();

  useEffect(() => {
    void ensureOfficialCatRouteSeeded();
    void ensureDummyCatsSeeded();
  }, []);

  const statusLabel = error
    ? 'Koneksi bermasalah'
    : !isConfigured
      ? 'Menunggu konfigurasi'
      : loading
        ? 'Menyinkronkan...'
        : 'Menampilkan data terbaru';

  const statusColor = error
    ? theme.statusError
    : !isConfigured
      ? theme.statusWarning
      : theme.statusSuccess;

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        <View style={styles.innerContainer}>
          {/* Hero Header */}
          <View
            style={[
              styles.heroCard,
              {
                backgroundColor: theme.card,
                borderColor: theme.border,
              },
            ]}>
            <View style={[styles.eyebrowBadge, { backgroundColor: theme.secondarySoft }]}>
              <SymbolView
                name={{ ios: 'pawprint.fill', android: 'pets', web: 'pets' }}
                size={14}
                tintColor={theme.secondary}
              />
              <Text style={[styles.eyebrowText, { color: theme.secondary }]}>
                UGM CAMPUS ATLAS
              </Text>
            </View>

            <Text style={[styles.appTitle, { color: theme.text }]}>Catlas</Text>
            <Text style={[styles.appSubtitle, { color: theme.primary }]}>
              UGM Cat &amp; Jogging Atlas
            </Text>
            <Text style={[styles.appDescription, { color: theme.textSecondary }]}>
              Jelajahi titik keberadaan kucing kampus dan temukan rute jogging favorit di lingkungan
              Universitas Gadjah Mada secara interaktif dan real-time.
            </Text>
          </View>

          {/* Ringkasan Firebase Realtime Database */}
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Ringkasan Data</Text>
            <View
              style={[
                styles.statusPill,
                {
                  backgroundColor: theme.backgroundElement,
                  borderColor: theme.border,
                },
              ]}>
              <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
              <Text style={[styles.statusText, { color: theme.textSecondary }]}>{statusLabel}</Text>
            </View>
          </View>

          <View style={styles.summaryRow}>
            <View
              style={[
                styles.summaryCard,
                {
                  backgroundColor: theme.card,
                  borderColor: theme.border,
                },
              ]}>
              <View style={[styles.metricIconBox, { backgroundColor: theme.primarySoft }]}>
                <SymbolView
                  name={{ ios: 'pawprint.fill', android: 'pets', web: 'pets' }}
                  size={22}
                  tintColor={theme.primary}
                />
              </View>

              {loading ? (
                <ActivityIndicator
                  size="small"
                  color={theme.primary}
                  style={styles.metricLoader}
                />
              ) : (
                <Text style={[styles.metricValue, { color: theme.text }]}>{catCount}</Text>
              )}

              <Text style={[styles.metricLabel, { color: theme.text }]}>Titik Kucing</Text>
              <Text style={[styles.metricHint, { color: theme.textSecondary }]}>
                Lokasi terdata di UGM
              </Text>
            </View>

            <View
              style={[
                styles.summaryCard,
                {
                  backgroundColor: theme.card,
                  borderColor: theme.border,
                },
              ]}>
              <View style={[styles.metricIconBox, { backgroundColor: theme.secondarySoft }]}>
                <SymbolView
                  name={{ ios: 'figure.run', android: 'directions_run', web: 'directions_run' }}
                  size={22}
                  tintColor={theme.secondary}
                />
              </View>

              {loading ? (
                <ActivityIndicator
                  size="small"
                  color={theme.secondary}
                  style={styles.metricLoader}
                />
              ) : (
                <Text style={[styles.metricValue, { color: theme.text }]}>{routeCount}</Text>
              )}

              <Text style={[styles.metricLabel, { color: theme.text }]}>Rute Jogging</Text>
              <Text style={[styles.metricHint, { color: theme.textSecondary }]}>
                Jalur lari kampus
              </Text>
            </View>
          </View>

          {(!isConfigured || error) && (
            <View
              style={[
                styles.noticeBox,
                {
                  backgroundColor: theme.backgroundElement,
                  borderColor: theme.border,
                },
              ]}>
              <Text style={[styles.noticeText, { color: theme.textSecondary }]}>
                {error
                  ? `Gagal membaca Firebase Realtime Database: ${error}`
                  : 'Lengkapi konfigurasi Firebase di src/config/firebaseConfig.ts untuk sinkronisasi jumlah titik kucing dan rute jogging secara real-time.'}
              </Text>
            </View>
          )}

          {/* Pintasan Cepat */}
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Pintasan Cepat</Text>
          </View>

          <View style={styles.actionsList}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Buka Peta Catlas"
              onPress={() => router.navigate('/mapwebview')}
              style={({ pressed }) => [
                styles.primaryActionButton,
                { backgroundColor: theme.secondary },
                pressed && styles.pressed,
              ]}>
              <View style={styles.actionIconCircleLight}>
                <SymbolView
                  name={{ ios: 'map.fill', android: 'map', web: 'map' }}
                  size={22}
                  tintColor={theme.secondaryOn}
                />
              </View>
              <View style={styles.actionTextWrapper}>
                <Text style={[styles.primaryActionTitle, { color: theme.secondaryOn }]}>
                  Buka Peta Catlas
                </Text>
                <Text style={[styles.primaryActionSubtitle, { color: theme.secondaryOn }]}>
                  Lihat sebaran kucing &amp; rute jogging UGM
                </Text>
              </View>
              <SymbolView
                name={{ ios: 'arrow.right', android: 'arrow_forward', web: 'arrow_forward' }}
                size={18}
                tintColor={theme.secondaryOn}
              />
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Tambah Lokasi Kucing Baru"
              onPress={() => router.push('/forminputlocation')}
              style={({ pressed }) => [
                styles.secondaryActionButton,
                {
                  backgroundColor: theme.card,
                  borderColor: theme.primary,
                },
                pressed && styles.pressed,
              ]}>
              <View style={[styles.actionIconCircleSoft, { backgroundColor: theme.primarySoft }]}>
                <SymbolView
                  name={{
                    ios: 'plus.circle.fill',
                    android: 'add_location_alt',
                    web: 'add_location_alt',
                  }}
                  size={22}
                  tintColor={theme.primary}
                />
              </View>
              <View style={styles.actionTextWrapper}>
                <Text style={[styles.secondaryActionTitle, { color: theme.text }]}>
                  Tambah Lokasi Kucing Baru
                </Text>
                <Text style={[styles.secondaryActionSubtitle, { color: theme.textSecondary }]}>
                  Catat titik pertemuan kucing di sekitar kampus
                </Text>
              </View>
              <SymbolView
                name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }}
                size={18}
                tintColor={theme.primary}
              />
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.three,
    paddingBottom: Spacing.five,
    alignItems: 'center',
  },
  innerContainer: {
    width: '100%',
    maxWidth: MaxContentWidth,
    gap: Spacing.three,
  },
  heroCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: Spacing.four,
    gap: Spacing.two,
  },
  eyebrowBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  eyebrowText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  appTitle: {
    fontSize: 34,
    fontWeight: '800',
    letterSpacing: -0.6,
    marginTop: Spacing.one,
  },
  appSubtitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  appDescription: {
    fontSize: 14,
    lineHeight: 21,
    marginTop: 2,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.one,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '600',
  },
  summaryRow: {
    flexDirection: 'row',
    gap: 12,
  },
  summaryCard: {
    flex: 1,
    borderRadius: 18,
    borderWidth: 1,
    padding: Spacing.three,
    gap: 4,
  },
  metricIconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.one,
  },
  metricLoader: {
    alignSelf: 'flex-start',
    marginVertical: 8,
  },
  metricValue: {
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  metricLabel: {
    fontSize: 15,
    fontWeight: '700',
  },
  metricHint: {
    fontSize: 12,
  },
  noticeBox: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: Spacing.three,
    paddingVertical: 10,
  },
  noticeText: {
    fontSize: 12,
    lineHeight: 18,
  },
  actionsList: {
    gap: 12,
  },
  primaryActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 18,
    padding: Spacing.three,
    gap: 12,
  },
  secondaryActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 18,
    borderWidth: 1.5,
    padding: Spacing.three,
    gap: 12,
  },
  actionIconCircleLight: {
    width: 44,
    height: 44,
    borderRadius: 13,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionIconCircleSoft: {
    width: 44,
    height: 44,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionTextWrapper: {
    flex: 1,
    gap: 2,
  },
  primaryActionTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  primaryActionSubtitle: {
    fontSize: 12,
    opacity: 0.9,
  },
  secondaryActionTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  secondaryActionSubtitle: {
    fontSize: 12,
  },
  pressed: {
    opacity: 0.85,
  },
  infoCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: Spacing.three,
    gap: 6,
    marginTop: Spacing.one,
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  infoBody: {
    fontSize: 13,
    lineHeight: 19,
  },
});
