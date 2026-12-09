import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { Dietitian } from '../../data/dietitians';
import { colors, fonts } from '../../theme';
import Icon from '../Icon';

/** Avatar + name + role + rating/experience — top of the summary cards. */
export default function DoctorSummary({ dietitian: d }: { dietitian: Dietitian }) {
  return (
    <View style={styles.row}>
      <Image source={d.avatar} style={styles.avatar} resizeMode="cover" />
      <View style={styles.body}>
        <Text style={styles.name} numberOfLines={1}>
          {d.name}
        </Text>
        <Text style={styles.role} numberOfLines={1}>
          {d.role}
        </Text>
        <View style={styles.meta}>
          <Icon name="star" size={12} color={colors.star} />
          <Text style={styles.metaText}>
            {d.rating} ({d.reviews} reviews)
          </Text>
          <Icon name="briefcase" size={12} strokeWidth={2} color={colors.textSoft} />
          <Text style={styles.metaText}>{d.years} yrs experience</Text>
        </View>
      </View>
    </View>
  );
}

/** Label / value row with a hairline divider. */
export function InfoRow({
  label,
  value,
  right,
  last,
}: {
  label: string;
  value?: string;
  right?: React.ReactNode;
  last?: boolean;
}) {
  return (
    <View style={[styles.infoRow, !last && styles.infoDivider]}>
      <Text style={styles.infoLabel}>{label}</Text>
      {right ?? (
        <Text style={styles.infoValue} numberOfLines={1}>
          {value}
        </Text>
      )}
    </View>
  );
}

/** "Paid ✓" / "Refunded ✓" chip. */
export function PaidChip({ label = 'Paid' }: { label?: string }) {
  return (
    <View style={styles.paid}>
      <Text style={styles.paidText}>{label}</Text>
      <View style={styles.paidCheck}>
        <Icon name="check" size={9} strokeWidth={3} color={colors.lime} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  avatar: { width: 66, height: 66, borderRadius: 9, backgroundColor: '#E6E7E5' },
  body: { flex: 1, marginLeft: 12 },
  name: { fontFamily: fonts.bold, fontSize: 18, color: colors.primary },
  role: { marginTop: 2, fontFamily: fonts.semiBold, fontSize: 13, color: colors.textSoft },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 6, flexWrap: 'wrap' },
  metaText: { fontFamily: fonts.medium, fontSize: 11, color: colors.textSoft, marginRight: 6 },
  infoRow: {
    minHeight: 40,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  infoDivider: { borderBottomWidth: 1, borderBottomColor: colors.border },
  infoLabel: { fontFamily: fonts.regular, fontSize: 12.5, color: colors.textSoft },
  infoValue: {
    flexShrink: 1,
    textAlign: 'right',
    fontFamily: fonts.bold,
    fontSize: 12.5,
    color: colors.text,
  },
  paid: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.limeTint,
    borderRadius: 999,
    paddingLeft: 10,
    paddingRight: 6,
    paddingVertical: 4,
  },
  paidText: { fontFamily: fonts.bold, fontSize: 12.5, color: colors.primary },
  paidCheck: {
    width: 15,
    height: 15,
    borderRadius: 8,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
