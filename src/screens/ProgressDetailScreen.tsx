import React from 'react';
import { ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { InfoRow } from '../components/booking/DoctorSummary';
import ScreenHeader from '../components/ScreenHeader';
import { useProgress } from '../context/ProgressContext';
import { formatLogDate, formatMeasure, formatWeekRange, LIMITS, ProgressLog } from '../data/progress';
import { ScreenProps } from '../navigation/types';
import { colors, fonts } from '../theme';

type Metric = 'bodyFat' | 'waist' | 'weight';
const LABELS: Record<Metric, string> = { bodyFat: 'Body Fat', waist: 'Waist Size', weight: 'Weight' };

// Not in the Figma — a simple read-only view so the list's chevrons lead somewhere.
export default function ProgressDetailScreen({ navigation, route }: ScreenProps<'ProgressDetail'>) {
  const insets = useSafeAreaInsets();
  const { getLog } = useProgress();
  const log = getLog(route.params.week);
  const prev: ProgressLog | undefined = getLog(route.params.week - 1);

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <StatusBar barStyle="dark-content" />
      <ScreenHeader title={`Week ${route.params.week}`} onBack={() => navigation.goBack()} />

      {!log ? (
        <Text style={styles.missing}>This log is no longer available.</Text>
      ) : (
        <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
          <Text style={styles.range}>
            {formatWeekRange(log.week)} · Logged {formatLogDate(log.loggedAt)}
          </Text>

          <View style={styles.card}>
            {(['bodyFat', 'waist', 'weight'] as Metric[]).map((m, i, all) => {
              const unit = LIMITS[m].unit;
              const diff = prev ? Math.round((log[m] - prev[m]) * 10) / 10 : null;
              return (
                <InfoRow
                  key={m}
                  label={LABELS[m]}
                  last={i === all.length - 1}
                  right={
                    <View style={styles.valueRow}>
                      {diff !== null && diff !== 0 && (
                        // lower is better for all three measurements
                        <Text style={[styles.diff, diff < 0 ? styles.good : styles.bad]}>
                          {diff > 0 ? '+' : '−'}
                          {formatMeasure(Math.abs(diff), unit)}
                        </Text>
                      )}
                      <Text style={styles.value}>
                        {formatMeasure(log[m], unit)}
                      </Text>
                    </View>
                  }
                />
              );
            })}
          </View>
          {prev && <Text style={styles.hint}>Change shown vs. Week {prev.week}.</Text>}

          {!!log.notes && (
            <>
              <Text style={styles.section}>Notes</Text>
              <View style={styles.card}>
                <Text style={styles.notes}>{log.notes}</Text>
              </View>
            </>
          )}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  missing: { marginTop: 40, textAlign: 'center', fontFamily: fonts.semiBold, fontSize: 14, color: colors.textMuted },
  body: { paddingHorizontal: 17, paddingBottom: 32 },
  range: { marginTop: 4, marginBottom: 14, fontFamily: fonts.medium, fontSize: 13, color: colors.textSoft },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 6,
    shadowColor: '#0B1F14',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  valueRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  value: { fontFamily: fonts.bold, fontSize: 14, color: colors.text },
  diff: { fontFamily: fonts.semiBold, fontSize: 11.5 },
  good: { color: colors.success },
  bad: { color: colors.danger },
  hint: { marginTop: 8, marginLeft: 4, fontFamily: fonts.regular, fontSize: 11.5, color: colors.textMuted },
  section: { marginTop: 22, marginBottom: 10, fontFamily: fonts.bold, fontSize: 15.5, color: colors.primary },
  notes: { paddingVertical: 8, fontFamily: fonts.regular, fontSize: 13, lineHeight: 20, color: colors.textBody },
});
