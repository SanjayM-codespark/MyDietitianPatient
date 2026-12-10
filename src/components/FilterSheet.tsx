import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Modal,
  PanResponder,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  DEFAULT_FILTERS,
  EXPERIENCE_OPTIONS,
  Filters,
  GENDER_OPTIONS,
  PRICE_MAX,
  PRICE_MIN,
  PRICE_STEP,
} from '../data/dietitians';
import { useDietitians } from '../context/DietitiansContext';
import { colors, fonts } from '../theme';
import Icon from './Icon';
import PrimaryButton from './PrimaryButton';

type Props = {
  visible: boolean;
  filters: Filters;
  onClose: () => void;
  onApply: (filters: Filters) => void;
};

const CHIP_BORDER = '#D6EEAE';
const THUMB = 30;

function Chip({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.chip, on && styles.chipOn]}
      accessibilityRole="button"
      accessibilityState={{ selected: on }}
    >
      <Text style={[styles.chipText, on && styles.chipTextOn]}>{label}</Text>
    </Pressable>
  );
}

/** Single-thumb slider for the maximum consultation price. */
function PriceSlider({
  value,
  onChange,
  onDragChange,
}: {
  value: number;
  onChange: (v: number) => void;
  onDragChange: (dragging: boolean) => void;
}) {
  const [width, setWidth] = useState(0);
  const [dragging, setDragging] = useState(false);
  const widthRef = useRef(0);
  const startX = useRef(0);
  const valueRef = useRef(value);
  valueRef.current = value;

  const toValue = (x: number) => {
    const ratio = Math.min(1, Math.max(0, x / Math.max(1, widthRef.current)));
    const raw = PRICE_MIN + ratio * (PRICE_MAX - PRICE_MIN);
    return Math.round(raw / PRICE_STEP) * PRICE_STEP;
  };
  const toX = (v: number) => ((v - PRICE_MIN) / (PRICE_MAX - PRICE_MIN)) * widthRef.current;

  const pan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: e => {
        // tap anywhere on the track jumps the thumb there
        startX.current = e.nativeEvent.locationX - THUMB / 2;
        onChange(toValue(startX.current));
        setDragging(true);
        onDragChange(true);
      },
      onPanResponderMove: (_, g) => onChange(toValue(startX.current + g.dx)),
      onPanResponderRelease: () => {
        setDragging(false);
        onDragChange(false);
      },
      onPanResponderTerminate: () => {
        setDragging(false);
        onDragChange(false);
      },
    }),
  ).current;

  const x = width > 0 ? toX(value) : 0;

  return (
    <View
      style={styles.sliderTouch}
      onLayout={e => {
        widthRef.current = e.nativeEvent.layout.width - THUMB;
        setWidth(widthRef.current);
      }}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel="Maximum consultation price"
      accessibilityValue={{ text: `Up to RM ${value}` }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={e =>
        onChange(
          Math.min(
            PRICE_MAX,
            Math.max(PRICE_MIN, valueRef.current + (e.nativeEvent.actionName === 'increment' ? PRICE_STEP : -PRICE_STEP)),
          ),
        )
      }
      {...pan.panHandlers}
    >
      <View pointerEvents="none" style={styles.track}>
        <View style={[styles.trackFill, { width: x + THUMB / 2 }]} />
      </View>
      <View pointerEvents="none" style={[styles.thumb, { left: x }]} />
      {dragging && (
        <View pointerEvents="none" style={[styles.bubble, { left: x + THUMB / 2 - 36 }]}>
          <Text style={styles.bubbleText}>RM {value}</Text>
        </View>
      )}
    </View>
  );
}

/** "Filter Dietitians" sheet — matches the Figma: expertise, price, experience, gender. */
export default function FilterSheet({ visible, filters, onClose, onApply }: Props) {
  const insets = useSafeAreaInsets();
  const { expertise } = useDietitians();
  const [draft, setDraft] = useState<Filters>(filters);
  const [scrollOn, setScrollOn] = useState(true);
  const anim = useRef(new Animated.Value(0)).current;

  // start from the applied filters each time the sheet opens
  useEffect(() => {
    if (visible) {
      setDraft(filters);
    }
    Animated.timing(anim, {
      toValue: visible ? 1 : 0,
      duration: visible ? 300 : 200,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  const set = (patch: Partial<Filters>) => setDraft(d => ({ ...d, ...patch }));
  const toggleExpertise = (e: string) =>
    set({
      expertise: draft.expertise.includes(e)
        ? draft.expertise.filter(x => x !== e)
        : [...draft.expertise, e],
    });

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onClose}
    >
      <Animated.View style={[styles.backdrop, { opacity: anim }]}>
        <Pressable style={styles.fill} onPress={onClose} accessibilityLabel="Close filters" />
      </Animated.View>

      <Animated.View
        style={[
          styles.sheet,
          { transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [800, 0] }) }] },
        ]}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Filter Dietitians</Text>
          <Pressable
            onPress={onClose}
            hitSlop={10}
            style={styles.close}
            accessibilityRole="button"
            accessibilityLabel="Close"
          >
            <Icon name="close" size={13} strokeWidth={2.8} color={colors.text} />
          </Pressable>
        </View>
        <View style={styles.headerDivider} />

        <ScrollView
          scrollEnabled={scrollOn}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.body}
        >
          <Text style={styles.section}>Area of Expertise</Text>
          <View style={styles.chips}>
            {expertise.map(e => (
              <Chip key={e} label={e} on={draft.expertise.includes(e)} onPress={() => toggleExpertise(e)} />
            ))}
          </View>

          <View style={styles.divider} />
          <Text style={styles.section}>Consultation Price Range</Text>
          <View style={styles.priceLabels}>
            <Text style={styles.priceText}>RM {PRICE_MIN}</Text>
            <Text style={styles.priceText}>RM {PRICE_MAX}</Text>
          </View>
          <PriceSlider
            value={draft.maxPrice}
            onChange={v => set({ maxPrice: v })}
            onDragChange={d => setScrollOn(!d)}
          />

          <View style={styles.divider} />
          <Text style={styles.section}>Year of Experience</Text>
          <View style={styles.chips}>
            {EXPERIENCE_OPTIONS.map(o => (
              <Chip
                key={o.id}
                label={o.label}
                on={draft.experience === o.id}
                onPress={() => set({ experience: o.id })}
              />
            ))}
          </View>

          <View style={styles.divider} />
          <Text style={styles.section}>Gender Preference</Text>
          <View style={styles.chips}>
            {GENDER_OPTIONS.map(o => (
              <Chip
                key={o.id}
                label={o.label}
                on={draft.gender === o.id}
                onPress={() => set({ gender: o.id })}
              />
            ))}
          </View>
        </ScrollView>

        <View style={[styles.actions, { paddingBottom: insets.bottom + 12 }]}>
          <PrimaryButton title="Apply Filters" compact onPress={() => onApply(draft)} />
          <Pressable
            style={({ pressed }) => [styles.reset, pressed && styles.resetPressed]}
            onPress={() => setDraft(DEFAULT_FILTERS)}
            accessibilityRole="button"
          >
            <Text style={styles.resetText}>Reset All</Text>
          </Pressable>
        </View>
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
  fill: { flex: 1 },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.surface,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingTop: 18,
    maxHeight: '94%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 17,
  },
  title: { fontFamily: fonts.bold, fontSize: 22, color: colors.primary },
  close: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#EEF0EF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerDivider: { height: 1, backgroundColor: colors.border, marginTop: 12, marginHorizontal: 17 },
  body: { paddingHorizontal: 17, paddingTop: 14, paddingBottom: 4 },
  section: { fontFamily: fonts.bold, fontSize: 14, color: colors.text, marginBottom: 10 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: {
    borderRadius: 999,
    borderWidth: 1.2,
    borderColor: CHIP_BORDER,
    backgroundColor: colors.surface,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  chipOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontFamily: fonts.semiBold, fontSize: 11.5, color: colors.text },
  chipTextOn: { color: colors.white },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: 14 },
  priceLabels: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 2 },
  priceText: { fontFamily: fonts.bold, fontSize: 14, color: colors.text },
  sliderTouch: { height: 44, justifyContent: 'center' },
  track: {
    height: 10,
    marginHorizontal: 0,
    borderRadius: 5,
    backgroundColor: '#DBDADF',
    overflow: 'hidden',
  },
  trackFill: { height: '100%', borderRadius: 5, backgroundColor: colors.primary },
  thumb: {
    position: 'absolute',
    top: (44 - THUMB) / 2,
    width: THUMB,
    height: THUMB,
    borderRadius: THUMB / 2,
    backgroundColor: colors.white,
    borderWidth: 2,
    borderColor: '#E4F3B9',
    shadowColor: '#0B1F14',
    shadowOpacity: 0.18,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
  },
  bubble: {
    position: 'absolute',
    top: -26,
    width: 72,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: colors.primary,
    alignItems: 'center',
  },
  bubbleText: { fontFamily: fonts.bold, fontSize: 12, color: colors.white },
  actions: { paddingHorizontal: 17, paddingTop: 10, gap: 10 },
  reset: {
    height: 50,
    borderRadius: 999,
    backgroundColor: '#E8F3DF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  resetPressed: { opacity: 0.8 },
  resetText: { fontFamily: fonts.bold, fontSize: 15, color: colors.primary },
});
