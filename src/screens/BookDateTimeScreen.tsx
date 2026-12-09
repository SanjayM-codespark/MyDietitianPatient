import React, { useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, Pressable, StatusBar, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import BookingHeader from '../components/booking/BookingHeader';
import CalendarSheet from '../components/booking/CalendarSheet';
import Icon from '../components/Icon';
import PrimaryButton from '../components/PrimaryButton';
import { useBookings } from '../context/BookingsContext';
import { formatTime } from '../data/bookings';
import { DAILY_SLOTS, getDietitian } from '../data/dietitians';
import { ScreenProps } from '../navigation/types';
import { colors, fonts } from '../theme';

const DAYS_AHEAD = 60; // how far ahead patients can book
const LEAD_MINS = 60; // earliest bookable slot is at least this far from now
const DAY_W = 54;
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const slotDate = (day: Date, hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  return new Date(day.getFullYear(), day.getMonth(), day.getDate(), h, m);
};

export default function BookDateTimeScreen({ navigation, route }: ScreenProps<'BookDateTime'>) {
  const insets = useSafeAreaInsets();
  const { isSlotTaken } = useBookings();
  const d = getDietitian(route.params.dietitianId);

  const today = useMemo(() => startOfDay(new Date()), []);
  const days = useMemo(
    () => Array.from({ length: DAYS_AHEAD + 1 }, (_, i) => new Date(today.getFullYear(), today.getMonth(), today.getDate() + i)),
    [today],
  );

  const availableSlots = (day: Date) => {
    const earliest = Date.now() + LEAD_MINS * 60 * 1000;
    return DAILY_SLOTS.filter(s => {
      const at = slotDate(day, s);
      return at.getTime() >= earliest && (!d || !isSlotTaken(d.id, at));
    });
  };

  // start on the first day that still has an open slot
  const [dayIndex, setDayIndex] = useState(() => {
    const i = days.findIndex(day => availableSlots(day).length > 0);
    return Math.max(0, i);
  });
  const [slot, setSlot] = useState<string | null>(null);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [stripW, setStripW] = useState(0);
  const listRef = useRef<FlatList<Date>>(null);

  const day = days[dayIndex];
  const open = availableSlots(day);

  // keep the selected day centred in the strip (e.g. after picking from the calendar);
  // clamped so the first days never scroll past the left edge
  const offsetFor = (i: number, width: number) =>
    Math.max(0, Math.min(i * DAY_W - (width - DAY_W) / 2, days.length * DAY_W - width));
  useEffect(() => {
    if (stripW > 0) {
      listRef.current?.scrollToOffset({ offset: offsetFor(dayIndex, stripW), animated: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dayIndex, stripW]);

  if (!d) {
    return null;
  }

  const pickDay = (i: number) => {
    setDayIndex(i);
    // drop the slot if it isn't offered on the new day
    if (slot && !availableSlots(days[i]).includes(slot)) {
      setSlot(null);
    }
  };

  const onContinue = () => {
    if (!slot) {
      return;
    }
    navigation.navigate('BookConsultation', {
      dietitianId: d.id,
      startISO: slotDate(day, slot).toISOString(),
    });
  };

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <StatusBar barStyle="dark-content" />
      <BookingHeader avatar={d.avatar} dietitianName={d.name} step={1} onBack={() => navigation.goBack()} />

      <View style={styles.body}>
        <Text style={styles.section}>Select Date & Time</Text>

        <View style={styles.card}>
          <View style={styles.monthRow}>
            <Text style={styles.month}>
              {MONTHS[day.getMonth()]}, {day.getFullYear()}
            </Text>
            <Pressable
              onPress={() => setCalendarOpen(true)}
              style={styles.calBtn}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Open calendar"
            >
              <Icon name="calendarTab" size={17} strokeWidth={1.9} color={colors.white} />
            </Pressable>
          </View>
          <View style={styles.divider} />
          <FlatList
            ref={listRef}
            horizontal
            data={days}
            keyExtractor={x => x.toISOString()}
            showsHorizontalScrollIndicator={false}
            getItemLayout={(_, index) => ({ length: DAY_W, offset: DAY_W * index, index })}
            onLayout={e => setStripW(e.nativeEvent.layout.width)}
            renderItem={({ item, index }) => {
              const selected = index === dayIndex;
              const none = availableSlots(item).length === 0;
              return (
                <Pressable
                  onPress={() => pickDay(index)}
                  style={styles.dayCol}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  accessibilityLabel={`${WEEKDAYS[item.getDay()]} ${item.getDate()} ${MONTHS[item.getMonth()]}${none ? ', fully booked' : ''}`}
                >
                  <View style={styles.dayPill}>
                    {/* the green pill is always mounted and only faded in: on Android, switching a
                        rounded view's background on re-render loses the rounding */}
                    <View style={[styles.dayPillBg, !selected && styles.hidden]} />
                    <Text style={[styles.dayName, selected && styles.dayNameOn, none && !selected && styles.dim]}>
                      {WEEKDAYS[item.getDay()]}
                    </Text>
                    <View style={[styles.dayNum, selected && styles.dayNumOn]}>
                      <Text style={[styles.dayNumText, none && !selected && styles.dim]}>
                        {String(item.getDate()).padStart(2, '0')}
                      </Text>
                    </View>
                  </View>
                </Pressable>
              );
            }}
          />
        </View>

        <View style={[styles.card, styles.slotsCard]}>
          <View style={styles.monthRow}>
            <Text style={styles.availTitle}>Availability</Text>
            <Text style={styles.slotCount}>
              {open.length} {open.length === 1 ? 'Slot' : 'Slots'}
            </Text>
          </View>
          <View style={styles.divider} />
          {open.length === 0 ? (
            <Text style={styles.noSlots}>No slots left on this day. Please pick another date.</Text>
          ) : (
            <View style={styles.slots}>
              {DAILY_SLOTS.map(s => {
                const available = open.includes(s);
                const selected = s === slot;
                return (
                  <Pressable
                    key={s}
                    disabled={!available}
                    onPress={() => setSlot(s)}
                    style={[styles.slot, selected && styles.slotOn, !available && styles.slotOff]}
                    accessibilityRole="button"
                    accessibilityState={{ selected, disabled: !available }}
                  >
                    <Text style={[styles.slotText, selected && styles.slotTextOn, !available && styles.slotTextOff]}>
                      {formatTime(slotDate(day, s))}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          )}
        </View>
      </View>

      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <PrimaryButton title="Continue" onPress={onContinue} disabled={!slot} />
      </View>

      <CalendarSheet
        visible={calendarOpen}
        selected={day}
        minDate={days[0]}
        maxDate={days[days.length - 1]}
        onClose={() => setCalendarOpen(false)}
        onSelect={picked => {
          const i = days.findIndex(x => x.getTime() === startOfDay(picked).getTime());
          if (i >= 0) {
            pickDay(i);
          }
          setCalendarOpen(false);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  body: { flex: 1, paddingHorizontal: 17 },
  section: { marginTop: 18, marginBottom: 12, fontFamily: fonts.bold, fontSize: 15.5, color: colors.primary },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 14,
    shadowColor: '#0B1F14',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  slotsCard: { marginTop: 14 },
  monthRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  month: { fontFamily: fonts.bold, fontSize: 15.5, color: colors.primary },
  calBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: 12 },
  dayCol: { width: DAY_W, alignItems: 'center' },
  dayPill: { width: 44, paddingTop: 7, paddingBottom: 5, alignItems: 'center' },
  dayPillBg: { ...StyleSheet.absoluteFill, borderRadius: 22, backgroundColor: colors.primary },
  hidden: { opacity: 0 },
  dayName: { fontFamily: fonts.semiBold, fontSize: 12, color: colors.text },
  dayNameOn: { color: colors.white },
  dayNum: {
    marginTop: 7,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#E8EBE9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayNumOn: { backgroundColor: colors.white },
  dayNumText: { fontFamily: fonts.semiBold, fontSize: 12.5, color: colors.text },
  dim: { opacity: 0.35 },
  availTitle: { fontFamily: fonts.bold, fontSize: 15.5, color: colors.text },
  slotCount: { fontFamily: fonts.bold, fontSize: 11.5, color: colors.text },
  slots: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 12 },
  slot: {
    width: '31%',
    height: 38,
    borderRadius: 999,
    backgroundColor: '#EEF1EF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  slotOn: { backgroundColor: colors.primary },
  slotOff: { backgroundColor: '#F4F5F4' },
  slotText: { fontFamily: fonts.semiBold, fontSize: 12.5, letterSpacing: 0.4, color: colors.text },
  slotTextOn: { color: colors.white },
  slotTextOff: { color: '#B8BEBA', textDecorationLine: 'line-through' },
  noSlots: {
    paddingVertical: 10,
    textAlign: 'center',
    fontFamily: fonts.medium,
    fontSize: 13,
    color: colors.textMuted,
  },
  footer: { paddingHorizontal: 17, paddingTop: 12 },
});
