import React from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from '../components/Icon';
import PrimaryButton from '../components/PrimaryButton';
import ScreenHeader from '../components/ScreenHeader';
import { useDietitians } from '../context/DietitiansContext';
import { Dietitian } from '../data/dietitians';
import { ScreenProps } from '../navigation/types';
import { colors, fonts } from '../theme';

const LABEL_W = 112;
const MIN_COL_W = 108; // below this the columns scroll sideways
const HEAD_H = 196;
const ROW_H = 46;
const CHIP_H = 44; // chip + gap, per specialty
const ACTION_H = 52;

type Row = { label: string; height?: number; render: (d: Dietitian) => React.ReactNode };

export default function ComparisonScreen({ navigation, route }: ScreenProps<'Comparison'>) {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { getDietitian } = useDietitians();
  const list = route.params.ids.map(getDietitian).filter((d): d is Dietitian => !!d);
  const [base, ...others] = list;

  if (!base) {
    return null;
  }

  const tableInner = width - 34 - 2; // card margins + border
  const colW = Math.max(MIN_COL_W, (tableInner - LABEL_W) / list.length);
  const specH = Math.max(...list.map(d => d.specialties.length)) * CHIP_H + 8;

  const rows: Row[] = [
    { label: 'Session Fee', render: d => <Text style={styles.valueBold}>RM {d.price}</Text> },
    {
      label: 'Rating',
      render: d => (
        <View style={styles.rating}>
          <Icon name="star" size={14} color={colors.star} />
          <Text style={styles.valueBold}>{d.rating}</Text>
        </View>
      ),
    },
    { label: 'Experience', render: d => <Text style={styles.value}>{d.years} years</Text> },
    { label: 'Consultations', render: d => <Text style={styles.value}>{d.consultations}</Text> },
    {
      label: 'Location',
      render: d => (
        <Text style={styles.value} numberOfLines={2}>
          {d.location.split(',')[0]}
        </Text>
      ),
    },
    {
      label: 'Specializations',
      height: specH,
      render: d => (
        <View style={styles.chips}>
          {d.specialties.map(s => (
            <View key={s} style={styles.chip}>
              <Text style={styles.chipText} numberOfLines={2}>
                {s}
              </Text>
            </View>
          ))}
        </View>
      ),
    },
  ];

  const book = (d: Dietitian) => navigation.navigate('BookDateTime', { dietitianId: d.id });

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <StatusBar barStyle="dark-content" />
      <ScreenHeader title="Comparison" onBack={() => navigation.goBack()} />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.table}>
          {/* fixed label column */}
          <View style={{ width: LABEL_W }}>
            <View style={{ height: HEAD_H }} />
            {rows.map(r => (
              <View key={r.label} style={[styles.labelCell, { height: r.height ?? ROW_H }]}>
                <Text style={styles.label} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8}>
                  {r.label}
                </Text>
              </View>
            ))}
            {others.length > 0 && <View style={{ height: ACTION_H }} />}
          </View>

          <ScrollView
            horizontal
            style={styles.columns}
            showsHorizontalScrollIndicator={false}
            bounces={false}
          >
            {list.map((d, i) => {
              const isBase = i === 0;
              return (
                <View key={d.id} style={[styles.col, { width: colW }]}>
                  <View style={[styles.head, { height: HEAD_H }]}>
                    <View style={[styles.headInner, isBase && styles.headBase]}>
                      <Image source={d.avatar} style={styles.photo} />
                      <Text style={styles.name} numberOfLines={2}>
                        {d.name}
                      </Text>
                      <Text style={styles.role} numberOfLines={2}>
                        {d.role}
                      </Text>
                    </View>
                  </View>
                  {rows.map(r => (
                    <View key={r.label} style={[styles.cell, { height: r.height ?? ROW_H }]}>
                      {r.render(d)}
                    </View>
                  ))}
                  {others.length > 0 && (
                    <View style={[styles.cell, { height: ACTION_H }]}>
                      {!isBase && (
                        <Pressable
                          onPress={() => book(d)}
                          style={({ pressed }) => [styles.bookNow, pressed && styles.pressed]}
                          accessibilityRole="button"
                          accessibilityLabel={`Book now with ${d.name}`}
                        >
                          <Text style={styles.bookNowText}>Book Now</Text>
                        </Pressable>
                      )}
                    </View>
                  )}
                </View>
              );
            })}
          </ScrollView>
        </View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <Pressable
          style={({ pressed }) => [styles.modify, pressed && styles.pressed]}
          onPress={() => navigation.goBack()}
          accessibilityRole="button"
        >
          <Text style={styles.modifyText} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8}>
            Modify Selection
          </Text>
        </Pressable>
        <PrimaryButton
          title={`Book with ${base.name}`}
          onPress={() => book(base)}
          compact
          style={styles.bookBase}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: 17, paddingTop: 12, paddingBottom: 24 },
  table: {
    flexDirection: 'row',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    overflow: 'hidden',
    paddingVertical: 10,
  },
  labelCell: { justifyContent: 'center', paddingLeft: 12, paddingRight: 6 },
  label: { fontFamily: fonts.bold, fontSize: 12.5, color: colors.text },
  columns: { flex: 1 },
  col: { borderLeftWidth: 1, borderLeftColor: colors.border },
  head: { padding: 6 },
  headInner: {
    flex: 1,
    alignItems: 'center',
    paddingTop: 10,
    paddingHorizontal: 6,
    borderRadius: 12,
  },
  headBase: { backgroundColor: '#F1FAE4' },
  photo: { width: 84, height: 84, borderRadius: 42, backgroundColor: '#E6E7E5' },
  name: {
    marginTop: 12,
    fontFamily: fonts.bold,
    fontSize: 13.5,
    lineHeight: 17,
    textAlign: 'center',
    color: colors.text,
  },
  role: {
    marginTop: 4,
    fontFamily: fonts.medium,
    fontSize: 11,
    lineHeight: 14,
    textAlign: 'center',
    color: colors.textSoft,
  },
  cell: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 },
  value: { fontFamily: fonts.medium, fontSize: 13, textAlign: 'center', color: colors.text },
  valueBold: { fontFamily: fonts.bold, fontSize: 13, color: colors.text },
  rating: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  chips: { flex: 1, alignSelf: 'stretch', alignItems: 'center', gap: 8, paddingTop: 6 },
  chip: {
    minHeight: 30,
    maxWidth: '100%',
    justifyContent: 'center',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: colors.limeTint,
  },
  chipText: { fontFamily: fonts.semiBold, fontSize: 10, lineHeight: 13, textAlign: 'center', color: colors.text },
  bookNow: {
    height: 36,
    paddingHorizontal: 16,
    borderRadius: 999,
    backgroundColor: colors.primary,
    justifyContent: 'center',
  },
  bookNowText: { fontFamily: fonts.bold, fontSize: 11.5, color: colors.white },
  pressed: { opacity: 0.8 },
  footer: { flexDirection: 'row', gap: 12, paddingHorizontal: 17, paddingTop: 12 },
  modify: {
    flex: 0.8,
    height: 50,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  modifyText: { fontFamily: fonts.bold, fontSize: 13.5, color: colors.primary },
  bookBase: { flex: 1.3 },
});
