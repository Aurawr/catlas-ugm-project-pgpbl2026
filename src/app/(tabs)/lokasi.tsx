import { useLocalSearchParams } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useCatlasSummary } from '@/hooks/use-catlas-summary';
import { useTheme } from '@/hooks/use-theme';

export default function LokasiScreen() {
  const { action } = useLocalSearchParams<{ action?: string }>();
  const theme = useTheme();
  const { catCount, routeCount } = useCatlasSummary();
  const isAddMode = action === 'add';

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.background }]}
      contentContainerStyle={styles.scrollContent}>
      <View style={styles.innerContainer}>
        {isAddMode && (
          <View
            style={[
              styles.addBanner,
              {
                backgroundColor: theme.primarySoft,
                borderColor: theme.primary,
              },
            ]}>
            <SymbolView
              name={{
                ios: 'plus.circle.fill',
                android: 'add_location_alt',
                web: 'add_location_alt',
              }}
              size={20}
              tintColor={theme.primary}
            />
            <Text style={[styles.addBannerText, { color: theme.text }]}>
              Pintasan Tambah Lokasi Kucing Baru aktif. Form input lokasi siap diintegrasikan di
              halaman ini.
            </Text>
          </View>
        )}

        <View
          style={[
            styles.card,
            {
              backgroundColor: theme.card,
              borderColor: theme.border,
            },
          ]}>
          <View style={styles.cardHeader}>
            <View style={[styles.iconBadge, { backgroundColor: theme.primarySoft }]}>
              <SymbolView
                name={{ ios: 'pawprint.fill', android: 'pets', web: 'pets' }}
                size={20}
                tintColor={theme.primary}
              />
            </View>
            <View style={styles.cardTitleGroup}>
              <Text style={[styles.cardTitle, { color: theme.text }]}>Titik Kucing</Text>
              <Text style={[styles.cardSubtitle, { color: theme.textSecondary }]}>
                {catCount} lokasi terdata di Firebase RTDB
              </Text>
            </View>
          </View>
          <Text style={[styles.cardDescription, { color: theme.textSecondary }]}>
            Daftar titik keberadaan kucing di area UGM serta formulir penambahan lokasi baru akan
            ditampilkan pada bagian ini.
          </Text>
        </View>

        <View
          style={[
            styles.card,
            {
              backgroundColor: theme.card,
              borderColor: theme.border,
            },
          ]}>
          <View style={styles.cardHeader}>
            <View style={[styles.iconBadge, { backgroundColor: theme.secondarySoft }]}>
              <SymbolView
                name={{ ios: 'figure.run', android: 'directions_run', web: 'directions_run' }}
                size={20}
                tintColor={theme.secondary}
              />
            </View>
            <View style={styles.cardTitleGroup}>
              <Text style={[styles.cardTitle, { color: theme.text }]}>Rute Jogging</Text>
              <Text style={[styles.cardSubtitle, { color: theme.textSecondary }]}>
                {routeCount} jalur terdata di Firebase RTDB
              </Text>
            </View>
          </View>
          <Text style={[styles.cardDescription, { color: theme.textSecondary }]}>
            Daftar rute jogging kampus beserta jarak, deskripsi jalur, dan titik awal akan
            ditampilkan pada bagian ini.
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.three,
    alignItems: 'center',
  },
  innerContainer: {
    width: '100%',
    maxWidth: MaxContentWidth,
    gap: Spacing.three,
  },
  addBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 14,
    borderWidth: 1,
    padding: Spacing.three,
  },
  addBannerText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 19,
    fontWeight: '600',
  },
  card: {
    borderRadius: 18,
    borderWidth: 1,
    padding: Spacing.three,
    gap: Spacing.two,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconBadge: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitleGroup: {
    flex: 1,
    gap: 2,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  cardSubtitle: {
    fontSize: 12,
  },
  cardDescription: {
    fontSize: 13,
    lineHeight: 20,
  },
});
