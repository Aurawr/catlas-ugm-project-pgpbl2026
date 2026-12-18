import { useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { onValue, ref, remove } from 'firebase/database';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Platform,
  Pressable,
  SectionList,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { db, FIREBASE_PATHS } from '@/config/firebaseConfig';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type CatPoint = {
  id: string;
  name: string;
  description: string;
  coordinates: string;
  accuration: string;
  bufferRadius: string;
  photo: string;
};

type SavedRoute = {
  id: string;
  name: string;
  description: string;
  type: 'official' | 'community';
  distance?: string;
  waypointsCount?: number;
};

type LokasiSectionItem =
  | { kind: 'point'; item: CatPoint }
  | { kind: 'route'; item: SavedRoute };

type LokasiSection = {
  key: 'points' | 'routes';
  title: string;
  subtitle: string;
  data: LokasiSectionItem[];
};

function confirmDeletion(title: string, message: string, onConfirm: () => void) {
  if (Platform.OS === 'web') {
    if (window.confirm(`${title}\n\n${message}`)) {
      onConfirm();
    }
    return;
  }

  Alert.alert(title, message, [
    { text: 'Batal', style: 'cancel' },
    { text: 'Hapus', style: 'destructive', onPress: onConfirm },
  ]);
}

function showErrorAlert(message: string) {
  if (Platform.OS === 'web') {
    window.alert(message);
    return;
  }
  Alert.alert('Gagal Menghapus', message);
}

export default function LokasiScreen() {
  const router = useRouter();
  const theme = useTheme();

  const [points, setPoints] = useState<CatPoint[]>([]);
  const [routes, setRoutes] = useState<SavedRoute[]>([]);
  const [pointsLoaded, setPointsLoaded] = useState(false);
  const [routesLoaded, setRoutesLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const pointsRef = ref(db, FIREBASE_PATHS.points);
    const routesRef = ref(db, FIREBASE_PATHS.routes);

    const unsubscribePoints = onValue(
      pointsRef,
      (snapshot) => {
        const list: CatPoint[] = [];
        snapshot.forEach((child) => {
          const val = child.val() as Record<string, unknown> | null;
          if (child.key && val) {
            list.push({
              id: child.key,
              name: String(val.name ?? 'Kucing UGM'),
              description: String(val.description ?? val.Description ?? '-'),
              coordinates: String(val.coordinates ?? '-'),
              accuration: String(val.accuration ?? '0'),
              bufferRadius: String(val.bufferRadius ?? '30'),
              photo: String(val.photo ?? ''),
            });
          }
        });
        setPoints(list.reverse());
        setPointsLoaded(true);
        setError(null);
      },
      (err) => {
        setError(err.message);
        setPointsLoaded(true);
      }
    );

    const unsubscribeRoutes = onValue(
      routesRef,
      (snapshot) => {
        const list: SavedRoute[] = [];
        snapshot.forEach((child) => {
          const val = child.val() as Record<string, unknown> | null;
          if (child.key && val) {
            const rawCoords = val.coordinates ?? val.path ?? val.waypoints;
            const waypointsCount = Array.isArray(rawCoords) ? rawCoords.length : undefined;
            const rawDistance = val.distance ?? val.length;
            const rawType = val.type;
            const routeType: 'official' | 'community' =
              rawType === 'official' || child.key === 'rute_kucing_ugm_official'
                ? 'official'
                : 'community';
            list.push({
              id: child.key,
              name: String(val.name ?? val.title ?? 'Rute Catlas'),
              description: String(val.description ?? val.notes ?? ''),
              type: routeType,
              distance: rawDistance != null ? String(rawDistance) : undefined,
              waypointsCount,
            });
          }
        });
        setRoutes(list.reverse());
        setRoutesLoaded(true);
        setError(null);
      },
      (err) => {
        setError(err.message);
        setRoutesLoaded(true);
      }
    );

    return () => {
      unsubscribePoints();
      unsubscribeRoutes();
    };
  }, []);

  const handleDeletePoint = (point: CatPoint) => {
    confirmDeletion(
      'Hapus Titik Kucing',
      `Hapus lokasi "${point.name}" dari daftar Catlas?`,
      async () => {
        try {
          await remove(ref(db, `${FIREBASE_PATHS.points}/${point.id}`));
        } catch (err) {
          showErrorAlert(err instanceof Error ? err.message : 'Gagal menghapus titik kucing.');
        }
      }
    );
  };

  const handleDeleteRoute = (route: SavedRoute) => {
    confirmDeletion(
      'Hapus Rute Tersimpan',
      `Hapus rute "${route.name}" dari daftar Catlas?`,
      async () => {
        try {
          await remove(ref(db, `${FIREBASE_PATHS.routes}/${route.id}`));
        } catch (err) {
          showErrorAlert(err instanceof Error ? err.message : 'Gagal menghapus rute.');
        }
      }
    );
  };

  const handleEditPoint = (point: CatPoint) => {
    router.push({
      pathname: '/formeditlocation',
      params: {
        id: point.id,
        name: point.name,
        description: point.description,
        coordinates: point.coordinates,
        accuration: point.accuration,
        bufferRadius: point.bufferRadius,
      },
    });
  };

  const sections: LokasiSection[] = [
    {
      key: 'points',
      title: 'Titik Lokasi Kucing UGM',
      subtitle: `${points.length} titik lokasi aktif`,
      data: points.map((item) => ({ kind: 'point', item })),
    },
    {
      key: 'routes',
      title: 'Rute Kucing & Jogging Tersimpan',
      subtitle: `${routes.length} rute tersimpan`,
      data: routes.map((item) => ({ kind: 'route', item })),
    },
  ];

  const isLoading = !pointsLoaded || !routesLoaded;

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <SectionList<LokasiSectionItem, LokasiSection>
        sections={sections}
        keyExtractor={(entry) => `${entry.kind}-${entry.item.id}`}
        stickySectionHeadersEnabled={false}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View style={styles.headerWrapper}>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push('/forminputlocation')}
              style={({ pressed }) => [
                styles.addButton,
                { backgroundColor: theme.primary },
                pressed && styles.pressed,
              ]}>
              <SymbolView
                name={{
                  ios: 'plus.circle.fill',
                  android: 'add_location_alt',
                  web: 'add_location_alt',
                }}
                size={20}
                tintColor={theme.primaryOn}
              />
              <Text style={[styles.addButtonText, { color: theme.primaryOn }]}>
                Tambah Titik Lokasi Kucing
              </Text>
            </Pressable>

            {error && (
              <View
                style={[
                  styles.errorBanner,
                  { backgroundColor: theme.backgroundElement, borderColor: theme.statusError },
                ]}>
                <Text style={[styles.errorText, { color: theme.statusError }]}>
                  Gagal memuat data Firebase: {error}
                </Text>
              </View>
            )}

            {isLoading && (
              <View style={styles.loadingRow}>
                <ActivityIndicator size="small" color={theme.primary} />
                <Text style={[styles.loadingText, { color: theme.textSecondary }]}>
                  Memuat data titik &amp; rute dari Firebase...
                </Text>
              </View>
            )}
          </View>
        }
        renderSectionHeader={({ section }) => (
          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleRow}>
              <View
                style={[
                  styles.sectionIconBadge,
                  {
                    backgroundColor:
                      section.key === 'points' ? theme.primarySoft : theme.secondarySoft,
                  },
                ]}>
                <SymbolView
                  name={
                    section.key === 'points'
                      ? { ios: 'pawprint.fill', android: 'pets', web: 'pets' }
                      : { ios: 'figure.run', android: 'directions_run', web: 'directions_run' }
                  }
                  size={18}
                  tintColor={section.key === 'points' ? theme.primary : theme.secondary}
                />
              </View>
              <View style={styles.sectionTitleGroup}>
                <Text style={[styles.sectionTitle, { color: theme.text }]}>{section.title}</Text>
                <Text style={[styles.sectionSubtitle, { color: theme.textSecondary }]}>
                  {section.subtitle}
                </Text>
              </View>
            </View>
          </View>
        )}
        renderSectionFooter={({ section }) => {
          if (section.data.length > 0 || isLoading) {
            return null;
          }
          return (
            <View
              style={[
                styles.emptyCard,
                { backgroundColor: theme.card, borderColor: theme.border },
              ]}>
              <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
                {section.key === 'points'
                  ? 'Belum ada titik lokasi kucing tersimpan di node points/.'
                  : 'Belum ada rute kucing & jogging tersimpan di node routes/.'}
              </Text>
            </View>
          );
        }}
        renderItem={({ item: entry }) => {
          if (entry.kind === 'point') {
            const point = entry.item;
            return (
              <View
                style={[
                  styles.itemCard,
                  { backgroundColor: theme.card, borderColor: theme.border },
                ]}>
                <View style={styles.pointTopRow}>
                  {!!point.photo && (
                    <Image
                      source={{ uri: point.photo }}
                      style={[
                        styles.thumbnail,
                        { backgroundColor: theme.backgroundElement, borderColor: theme.border },
                      ]}
                      resizeMode="cover"
                    />
                  )}
                  <View style={styles.pointInfoColumn}>
                    <View style={styles.itemHeader}>
                      <Text style={[styles.itemTitle, { color: theme.text }]}>{point.name}</Text>
                      <View style={[styles.radiusPill, { backgroundColor: theme.primarySoft }]}>
                        <Text style={[styles.radiusPillText, { color: theme.primary }]}>
                          Radius {point.bufferRadius} m
                        </Text>
                      </View>
                    </View>

                    <Text style={[styles.itemDescription, { color: theme.textSecondary }]}>
                      {point.description}
                    </Text>
                  </View>
                </View>

                <View
                  style={[
                    styles.metaBox,
                    { backgroundColor: theme.backgroundElement, borderColor: theme.border },
                  ]}>
                  <Text style={[styles.metaText, { color: theme.text }]}>
                    Koordinat: {point.coordinates}
                  </Text>
                  <Text style={[styles.metaSubText, { color: theme.textSecondary }]}>
                    Akurasi GPS:{' '}
                    {/\bm$/i.test(point.accuration.trim())
                      ? point.accuration.trim()
                      : `${point.accuration.trim()} m`}
                  </Text>
                </View>

                <View style={styles.actionsRow}>
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => handleEditPoint(point)}
                    style={({ pressed }) => [
                      styles.actionBtn,
                      { backgroundColor: theme.secondarySoft, borderColor: theme.secondary },
                      pressed && styles.pressed,
                    ]}>
                    <SymbolView
                      name={{ ios: 'pencil', android: 'edit', web: 'edit' }}
                      size={15}
                      tintColor={theme.secondary}
                    />
                    <Text style={[styles.actionBtnText, { color: theme.secondary }]}>Edit</Text>
                  </Pressable>

                  <Pressable
                    accessibilityRole="button"
                    onPress={() => handleDeletePoint(point)}
                    style={({ pressed }) => [
                      styles.actionBtn,
                      { backgroundColor: theme.backgroundElement, borderColor: theme.statusError },
                      pressed && styles.pressed,
                    ]}>
                    <SymbolView
                      name={{ ios: 'trash.fill', android: 'delete', web: 'delete' }}
                      size={15}
                      tintColor={theme.statusError}
                    />
                    <Text style={[styles.actionBtnText, { color: theme.statusError }]}>Delete</Text>
                  </Pressable>
                </View>
              </View>
            );
          }

          const route = entry.item;
          return (
            <View
              style={[
                styles.itemCard,
                { backgroundColor: theme.card, borderColor: theme.border },
              ]}>
              <View style={styles.itemHeader}>
                <Text style={[styles.itemTitle, { color: theme.text }]}>{route.name}</Text>
                <View style={styles.routeBadgesRow}>
                  <View
                    style={[
                      styles.radiusPill,
                      {
                        backgroundColor:
                          route.type === 'official' ? '#E3F0FC' : theme.secondarySoft,
                      },
                    ]}>
                    <Text
                      style={[
                        styles.radiusPillText,
                        { color: route.type === 'official' ? '#0275d8' : theme.secondary },
                      ]}>
                      {route.type === 'official' ? 'Official' : 'Komunitas'}
                    </Text>
                  </View>
                  {route.distance && (
                    <View style={[styles.radiusPill, { backgroundColor: theme.secondarySoft }]}>
                      <Text style={[styles.radiusPillText, { color: theme.secondary }]}>
                        {route.distance}
                      </Text>
                    </View>
                  )}
                </View>
              </View>

              {!!route.description && (
                <Text style={[styles.itemDescription, { color: theme.textSecondary }]}>
                  {route.description}
                </Text>
              )}

              {route.waypointsCount !== undefined && (
                <Text style={[styles.metaSubText, { color: theme.textSecondary }]}>
                  Jumlah titik jalur: {route.waypointsCount} titik
                </Text>
              )}

              <View style={styles.actionsRow}>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => handleDeleteRoute(route)}
                  style={({ pressed }) => [
                    styles.actionBtn,
                    { backgroundColor: theme.backgroundElement, borderColor: theme.statusError },
                    pressed && styles.pressed,
                  ]}>
                  <SymbolView
                    name={{ ios: 'trash.fill', android: 'delete', web: 'delete' }}
                    size={15}
                    tintColor={theme.statusError}
                  />
                  <Text style={[styles.actionBtnText, { color: theme.statusError }]}>
                    Delete Rute
                  </Text>
                </Pressable>
              </View>
            </View>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.three,
    paddingBottom: Spacing.five,
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
  },
  headerWrapper: {
    gap: Spacing.two,
    marginBottom: Spacing.three,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: Spacing.three,
  },
  addButtonText: {
    fontSize: 15,
    fontWeight: '700',
  },
  errorBanner: {
    borderRadius: 12,
    borderWidth: 1,
    padding: Spacing.two,
  },
  errorText: {
    fontSize: 12,
    fontWeight: '600',
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 4,
  },
  loadingText: {
    fontSize: 13,
  },
  sectionHeader: {
    marginTop: Spacing.two,
    marginBottom: Spacing.two,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  sectionIconBadge: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitleGroup: {
    flex: 1,
    gap: 1,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  sectionSubtitle: {
    fontSize: 12,
  },
  emptyCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: Spacing.three,
    marginBottom: Spacing.three,
  },
  emptyText: {
    fontSize: 13,
    textAlign: 'center',
  },
  itemCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: Spacing.three,
    gap: Spacing.two,
    marginBottom: 12,
  },
  pointTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  thumbnail: {
    width: 78,
    height: 78,
    borderRadius: 12,
    borderWidth: 1,
  },
  pointInfoColumn: {
    flex: 1,
    gap: 6,
  },
  itemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    flexWrap: 'wrap',
  },
  itemTitle: {
    flexShrink: 1,
    fontSize: 16,
    fontWeight: '700',
  },
  radiusPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  radiusPillText: {
    fontSize: 11,
    fontWeight: '700',
  },
  routeBadgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  itemDescription: {
    fontSize: 13,
    lineHeight: 19,
  },
  metaBox: {
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 8,
    gap: 2,
  },
  metaText: {
    fontSize: 12,
    fontWeight: '600',
  },
  metaSubText: {
    fontSize: 12,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 2,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: 10,
    borderWidth: 1,
    paddingVertical: 9,
  },
  actionBtnText: {
    fontSize: 13,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.78,
  },
});
