import React, { useCallback, useMemo, useState } from 'react';
import { Pressable, ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from '../components/Icon';
import ScreenHeader from '../components/ScreenHeader';
import { useBookings } from '../context/BookingsContext';
import { useNotifications } from '../context/NotificationsContext';
import { TAB_FOR_STATUS } from '../data/bookings';
import { AppNotification, formatWhen, isToday, NotificationKind } from '../data/notifications';
import { ScreenProps } from '../navigation/types';
import { colors, fonts } from '../theme';

type Filter = 'all' | NotificationKind;
const FILTERS: { value: Filter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'appointment', label: 'Appointments' },
  { value: 'document', label: 'Documents' },
];

export default function NotificationsScreen({ navigation }: ScreenProps<'Notifications'>) {
  const insets = useSafeAreaInsets();
  const { notifications, unreadCount, markRead, markAllRead, refresh } = useNotifications();
  const { getBooking, loadBooking } = useBookings();

  useFocusEffect(
    useCallback(() => {
      refresh().catch(() => {});
    }, [refresh]),
  );
  const [filter, setFilter] = useState<Filter>('all');

  const sections = useMemo(() => {
    const list = notifications.filter(n => filter === 'all' || n.kind === filter);
    return [
      { title: 'Today', items: list.filter(n => isToday(n.at)) },
      { title: 'Earlier', items: list.filter(n => !isToday(n.at)) },
    ].filter(s => s.items.length > 0);
  }, [notifications, filter]);

  const open = async (n: AppNotification) => {
    if (!n.read) {
      markRead(n.id);
    }
    if (!n.bookingId) {
      return;
    }
    const b = getBooking(n.bookingId) ?? (await loadBooking(n.bookingId).catch(() => undefined));
    if (!b) {
      return;
    }
    // shared documents live on the consultation; appointment updates on My Bookings
    if (n.kind === 'document' || TAB_FOR_STATUS[b.status] === 'completed') {
      navigation.navigate('ConsultationDetails', { bookingId: b.id });
    } else {
      navigation.navigate('Main', { screen: 'Bookings' });
    }
  };

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <StatusBar barStyle="dark-content" />
      <ScreenHeader
        title="Notifications"
        onBack={() => navigation.goBack()}
        right={
          unreadCount > 0 ? (
            <Pressable onPress={markAllRead} hitSlop={10} accessibilityRole="button">
              <Text style={styles.readAll}>Read all</Text>
            </Pressable>
          ) : undefined
        }
      />

      <View style={styles.filters}>
        {FILTERS.map(f => {
          const on = f.value === filter;
          return (
            <Pressable
              key={f.value}
              onPress={() => setFilter(f.value)}
              style={[styles.chip, on && styles.chipOn]}
              accessibilityRole="tab"
              accessibilityState={{ selected: on }}
            >
              <Text style={[styles.chipText, on && styles.chipTextOn]}>{f.label}</Text>
            </Pressable>
          );
        })}
      </View>

      {sections.length === 0 ? (
        <View style={styles.empty}>
          <Icon name="bell" size={42} strokeWidth={1.5} color={colors.textMuted} />
          <Text style={styles.emptyTitle}>You're all caught up</Text>
          <Text style={styles.emptySub}>New updates about your consultations will appear here.</Text>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 24 }]}
          showsVerticalScrollIndicator={false}
        >
          {sections.map(s => (
            <View key={s.title}>
              <Text style={styles.section}>{s.title}</Text>
              {s.items.map(n => (
                <Pressable
                  key={n.id}
                  onPress={() => open(n)}
                  style={({ pressed }) => [styles.card, !n.read && styles.cardUnread, pressed && styles.pressed]}
                  accessibilityRole="button"
                  accessibilityLabel={`${n.read ? '' : 'Unread. '}${n.title}. ${n.body}. ${formatWhen(n.at)}`}
                >
                  <View style={styles.iconCircle}>
                    <Icon name="document" size={20} strokeWidth={1.8} color={colors.white} />
                  </View>
                  <View style={styles.texts}>
                    <Text style={styles.title} numberOfLines={1}>
                      {n.title}
                    </Text>
                    <Text style={styles.body}>{n.body}</Text>
                    <Text style={styles.when}>{formatWhen(n.at)}</Text>
                  </View>
                  <Icon name="chevronRight" size={20} strokeWidth={2.2} color={colors.text} />
                </Pressable>
              ))}
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  readAll: { fontFamily: fonts.bold, fontSize: 12.5, color: colors.primary },
  root: { flex: 1, backgroundColor: colors.background },
  filters: { flexDirection: 'row', gap: 8, paddingHorizontal: 17, marginTop: 8, marginBottom: 6 },
  chip: {
    height: 40,
    paddingHorizontal: 16,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: '#D4EDB0',
    backgroundColor: colors.surface,
    justifyContent: 'center',
  },
  chipOn: { backgroundColor: colors.primary, borderColor: colors.primary, paddingHorizontal: 22 },
  chipText: { fontFamily: fonts.semiBold, fontSize: 14, color: colors.text },
  chipTextOn: { color: colors.white },
  list: { paddingHorizontal: 17 },
  section: { marginTop: 18, marginBottom: 10, fontFamily: fonts.bold, fontSize: 15, color: colors.primary },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    marginBottom: 12,
    borderRadius: 14,
    backgroundColor: colors.surface,
    shadowColor: '#0B1F14',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  cardUnread: { backgroundColor: '#EEF6E8' },
  pressed: { opacity: 0.75 },
  iconCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  texts: { flex: 1 },
  title: { fontFamily: fonts.bold, fontSize: 15, color: colors.text },
  body: { marginTop: 4, fontFamily: fonts.regular, fontSize: 12.5, lineHeight: 17, color: colors.textBody },
  when: { marginTop: 8, fontFamily: fonts.medium, fontSize: 11, color: colors.textSoft },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 40, paddingBottom: 60 },
  emptyTitle: { marginTop: 14, fontFamily: fonts.bold, fontSize: 16, color: colors.primary },
  emptySub: { marginTop: 4, fontFamily: fonts.regular, fontSize: 13, textAlign: 'center', color: colors.textMuted },
});
