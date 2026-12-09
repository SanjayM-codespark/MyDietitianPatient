import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts, spacing } from '../theme';
import PrimaryButton from './PrimaryButton';
import WheelColumn, { ITEM_HEIGHT, VISIBLE_ITEMS } from './WheelColumn';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

type Props = {
  visible: boolean;
  title?: string;
  value: Date | null;
  /** Shown when there is no value yet. */
  defaultDate?: Date;
  minYear?: number;
  maxDate?: Date;
  onCancel: () => void;
  onConfirm: (date: Date) => void;
};

const daysIn = (year: number, month: number) =>
  new Date(year, month + 1, 0).getDate();

function ageOn(dob: Date, today = new Date()) {
  let age = today.getFullYear() - dob.getFullYear();
  const m = today.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) {
    age--;
  }
  return age;
}

export default function DatePickerSheet({
  visible,
  title = 'Date of Birth',
  value,
  defaultDate,
  minYear,
  maxDate = new Date(),
  onCancel,
  onConfirm,
}: Props) {
  const insets = useSafeAreaInsets();
  const maxYear = maxDate.getFullYear();
  const firstYear = minYear ?? maxYear - 100;
  const years = useMemo(
    () => Array.from({ length: maxYear - firstYear + 1 }, (_, i) => String(firstYear + i)),
    [firstYear, maxYear],
  );

  const start = value ?? defaultDate ?? new Date(maxYear - 25, 0, 1);
  const [month, setMonth] = useState(start.getMonth());
  const [day, setDay] = useState(start.getDate());
  const [year, setYear] = useState(start.getFullYear());

  // Reset the wheels to the current value each time the sheet opens.
  useEffect(() => {
    if (visible) {
      setMonth(start.getMonth());
      setDay(start.getDate());
      setYear(start.getFullYear());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  // Never allow a future date.
  const monthCount = year === maxYear ? maxDate.getMonth() + 1 : 12;
  const safeMonth = Math.min(month, monthCount - 1);
  const dayCount =
    year === maxYear && safeMonth === maxDate.getMonth()
      ? maxDate.getDate()
      : daysIn(year, safeMonth);
  const safeDay = Math.min(day, dayCount);

  const months = MONTHS.slice(0, monthCount);
  const days = useMemo(
    () => Array.from({ length: dayCount }, (_, i) => String(i + 1).padStart(2, '0')),
    [dayCount],
  );

  const selected = new Date(year, safeMonth, safeDay);
  const age = ageOn(selected);

  // Sheet slide/fade
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(anim, {
      toValue: visible ? 1 : 0,
      duration: visible ? 260 : 180,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [visible, anim]);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onCancel}
    >
      <Animated.View style={[styles.backdrop, { opacity: anim }]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onCancel} />
      </Animated.View>

      <Animated.View
        style={[
          styles.sheet,
          { paddingBottom: insets.bottom + 16 },
          {
            transform: [
              {
                translateY: anim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [420, 0],
                }),
              },
            ],
          },
        ]}
      >
        <View style={styles.handle} />
        <View style={styles.header}>
          <Pressable onPress={onCancel} hitSlop={10}>
            <Text style={styles.cancel}>Cancel</Text>
          </Pressable>
          <Text style={styles.title}>{title}</Text>
          <View style={styles.headerSpacer} />
        </View>

        <View style={styles.wheels}>
          <View pointerEvents="none" style={styles.band} />
          <WheelColumn
            flex={1.6}
            data={months}
            index={safeMonth}
            onChange={setMonth}
          />
          <WheelColumn flex={0.9} data={days} index={safeDay - 1} onChange={i => setDay(i + 1)} />
          <WheelColumn
            flex={1.1}
            data={years}
            index={year - firstYear}
            onChange={i => setYear(firstYear + i)}
          />
        </View>

        <Text style={styles.age}>
          {age >= 0 ? `${age} ${age === 1 ? 'year' : 'years'} old` : ' '}
        </Text>

        <PrimaryButton
          title="Confirm"
          onPress={() => onConfirm(selected)}
          style={styles.confirm}
        />
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 20, 10, 0.45)',
  },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.background,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: spacing.screen,
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.track,
    marginTop: 10,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 14,
    marginBottom: 8,
  },
  cancel: { fontFamily: fonts.semiBold, fontSize: 14, color: colors.textMuted, width: 60 },
  title: { fontFamily: fonts.bold, fontSize: 17, color: colors.primary },
  headerSpacer: { width: 60 },
  wheels: {
    flexDirection: 'row',
    height: ITEM_HEIGHT * VISIBLE_ITEMS,
    marginTop: 4,
  },
  band: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: ITEM_HEIGHT * Math.floor(VISIBLE_ITEMS / 2),
    height: ITEM_HEIGHT,
    borderRadius: 14,
    backgroundColor: colors.lime,
    opacity: 0.55,
  },
  age: {
    textAlign: 'center',
    marginTop: 10,
    fontFamily: fonts.medium,
    fontSize: 13,
    color: colors.textMuted,
  },
  confirm: { marginTop: 14 },
});
