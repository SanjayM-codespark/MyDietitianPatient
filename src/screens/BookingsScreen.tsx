import React, { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, StatusBar, StyleSheet, Text, View } from 'react-native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { CompositeScreenProps, useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import BookingCard from '../components/BookingCard';
import Icon from '../components/Icon';
import ScreenHeader from '../components/ScreenHeader';
import SegmentedTabs from '../components/SegmentedTabs';
import { TAB_BAR_SPACE } from '../components/TabBar';
import { useBookings } from '../context/BookingsContext';
import { BookingTab } from '../data/bookings';
import { MainTabParamList, RootStackParamList } from '../navigation/types';
import { colors, fonts } from '../theme';

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Bookings'>,
  NativeStackScreenProps<RootStackParamList>
>;

const TABS: { value: BookingTab; label: string }[] = [
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
];

const EMPTY: Record<BookingTab, string> = {
  upcoming: 'No upcoming consultations',
  completed: 'No completed consultations yet',
  cancelled: 'No cancelled consultations',
};

export default function BookingsScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<BookingTab>('upcoming');
  const { bookings, loading, refresh } = useBookings();
  const [pulling, setPulling] = useState(false);

  useFocusEffect(
    useCallback(() => {
      refresh().catch(() => {});
    }, [refresh]),
  );

  const onPull = async () => {
    setPulling(true);
    await refresh().catch(() => {});
    setPulling(false);
  };

  const items = useMemo(() => {
    const list = bookings.filter(b => b.tab === tab);
    // upcoming: soonest first; history: most recent first
    return list.sort((a, b) =>
      tab === 'upcoming'
        ? a.start.getTime() - b.start.getTime()
        : b.start.getTime() - a.start.getTime(),
    );
  }, [tab, bookings]);

  const join = (id: string) => navigation.navigate('VideoCall', { bookingId: id });

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <StatusBar barStyle="dark-content" />
      <ScreenHeader title="My Bookings" onBack={() => navigation.navigate('Home')} />

      <View style={styles.tabs}>
        <SegmentedTabs options={TABS} value={tab} onChange={setTab} />
      </View>

      <FlatList
        data={items}
        keyExtractor={b => b.id}
        contentContainerStyle={[
          styles.list,
          { paddingBottom: insets.bottom + TAB_BAR_SPACE },
          items.length === 0 && styles.listEmpty,
        ]}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={pulling} onRefresh={onPull} tintColor={colors.primary} />}
        renderItem={({ item }) => (
          <BookingCard
            booking={item}
            onJoin={() => join(item.id)}
            onPress={() => navigation.navigate('ConsultationDetails', { bookingId: item.id })}
          />
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            {loading && bookings.length === 0 ? (
              <ActivityIndicator color={colors.primary} />
            ) : (
              <>
                <Icon name="calendarTab" size={40} strokeWidth={1.5} color={colors.textMuted} />
                <Text style={styles.emptyTitle}>{EMPTY[tab]}</Text>
              </>
            )}
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  tabs: { paddingHorizontal: 17, marginTop: 6, marginBottom: 16 },
  list: { paddingHorizontal: 17, gap: 16 },
  listEmpty: { flexGrow: 1 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingBottom: 60 },
  emptyTitle: { marginTop: 14, fontFamily: fonts.bold, fontSize: 15, color: colors.primary },
});
