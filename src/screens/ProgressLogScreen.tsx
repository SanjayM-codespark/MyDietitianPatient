import React, { useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { Pressable, ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from '../components/Icon';
import PrimaryButton from '../components/PrimaryButton';
import ScreenHeader from '../components/ScreenHeader';
import { useProgress } from '../context/ProgressContext';
import { formatLogDate, formatWeekRange } from '../data/progress';
import { ScreenProps } from '../navigation/types';
import { colors, fonts } from '../theme';

export default function ProgressLogScreen({ navigation }: ScreenProps<'ProgressLog'>) {
  const insets = useSafeAreaInsets();
  const { logs, refresh } = useProgress();

  useFocusEffect(
    useCallback(() => {
      refresh().catch(() => {});
    }, [refresh]),
  );

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <StatusBar barStyle="dark-content" />
      <ScreenHeader title="Progress Log" onBack={() => navigation.goBack()} />

      {logs.length === 0 ? (
        <View style={styles.empty}>
          <Icon name="calendarTab" size={42} strokeWidth={1.5} color={colors.textMuted} />
          <Text style={styles.emptyTitle}>No progress logged yet</Text>
          <Text style={styles.emptySub}>Add your first weekly check-in below.</Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
          <View style={styles.card}>
            {logs.map((item, index) => (
              <Pressable
                key={item.week}
                onPress={() => navigation.navigate('ProgressDetail', { week: item.week })}
                style={({ pressed }) => [
                  styles.rowInner,
                  index < logs.length - 1 && styles.divider,
                  pressed && styles.pressed,
                ]}
                accessibilityRole="button"
                accessibilityLabel={`Week ${item.week}, ${formatWeekRange(item.week)}, logged ${formatLogDate(item.loggedAt)}`}
              >
                <View style={styles.iconCircle}>
                  <Icon name="calendarTab" size={20} strokeWidth={1.7} color={colors.text} />
                </View>
                <View style={styles.texts}>
                  <Text style={styles.week} numberOfLines={1}>
                    Week {item.week} <Text style={styles.range}>({formatWeekRange(item.week)})</Text>
                  </Text>
                  <Text style={styles.date}>{formatLogDate(item.loggedAt)}</Text>
                </View>
                <Icon name="chevronRight" size={20} strokeWidth={2.2} color={colors.text} />
              </Pressable>
            ))}
          </View>
        </ScrollView>
      )}

      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <PrimaryButton title="Add Progress Log" onPress={() => navigation.navigate('AddProgressLog')} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  list: { paddingHorizontal: 17, paddingTop: 14, paddingBottom: 24 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    paddingHorizontal: 16,
    shadowColor: '#0B1F14',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  rowInner: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 14 },
  divider: { borderBottomWidth: 1, borderBottomColor: colors.border },
  pressed: { opacity: 0.6 },
  iconCircle: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: colors.limeTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  texts: { flex: 1 },
  week: { fontFamily: fonts.bold, fontSize: 15, color: colors.text },
  range: { fontFamily: fonts.regular, fontSize: 13 },
  date: { marginTop: 4, fontFamily: fonts.semiBold, fontSize: 11.5, color: colors.textSoft },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 40 },
  emptyTitle: { marginTop: 14, fontFamily: fonts.bold, fontSize: 16, color: colors.primary },
  emptySub: { marginTop: 4, fontFamily: fonts.regular, fontSize: 13, textAlign: 'center', color: colors.textMuted },
  footer: { paddingHorizontal: 17, paddingTop: 12 },
});
