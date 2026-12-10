import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import {
  Booking,
  BookingStatus,
  formatDate,
  formatDateTime,
  formatRM,
  formatTime,
} from '../data/bookings';
import { colors, fonts } from '../theme';
import Icon from './Icon';

const STATUS: Record<BookingStatus, { label: string; bg: string; fg: string }> = {
  pending: { label: 'Payment Pending', bg: colors.warningTint, fg: colors.warning },
  confirmed: { label: 'Confirmed', bg: colors.limeTint, fg: colors.primary },
  rescheduled: { label: 'Rescheduled', bg: colors.warningTint, fg: colors.warning },
  completed: { label: 'Completed', bg: colors.limeTint, fg: colors.primary },
  declined: { label: 'Declined', bg: colors.dangerTint, fg: colors.danger },
};

type Props = {
  booking: Booking;
  onJoin: () => void;
  /** opens Consultation Details */
  onPress: () => void;
};

function Row({ label, children, last }: { label: string; children: React.ReactNode; last?: boolean }) {
  return (
    <View style={[styles.row, !last && styles.rowDivider]}>
      <Text style={styles.rowLabel}>{label}</Text>
      {children}
    </View>
  );
}

function Notice({ tone, text }: { tone: 'warning' | 'danger'; text: string }) {
  const fg = tone === 'warning' ? colors.warning : colors.danger;
  return (
    <View
      style={[styles.notice, { backgroundColor: tone === 'warning' ? colors.warningTint : colors.dangerTint }]}
    >
      <Icon name="info" size={16} strokeWidth={1.8} color={fg} />
      <Text
        style={[styles.noticeText, { color: fg }]}
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.8}
      >
        {text}
      </Text>
    </View>
  );
}

export default function BookingCard({ booking: b, onJoin, onPress }: Props) {
  const status = STATUS[b.status];
  const canJoin = b.status === 'confirmed' || b.status === 'rescheduled';
  const timeLabel = `${formatTime(b.start)} (${b.durationMins} mins)`;

  const amount = (
    <View style={styles.amountRow}>
      <Text style={styles.rowValue}>{formatRM(b.amount)}</Text>
      <View style={styles.payChip}>
        <Text style={styles.payText}>{b.payment === 'paid' ? 'Paid' : b.payment === 'unpaid' ? 'Unpaid' : 'Refunded'}</Text>
        <View style={styles.payCheck}>
          <Icon name="check" size={9} strokeWidth={3} color={colors.lime} />
        </View>
      </View>
    </View>
  );

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
      accessibilityRole="button"
      accessibilityLabel={`${b.dietitianName}, ${status.label}, consultation details`}
    >
      <View style={styles.head}>
        <Image source={b.avatar} style={styles.avatar} />
        <View style={styles.headText}>
          <Text style={styles.name} numberOfLines={1}>
            {b.dietitianName}
          </Text>
          <Text style={styles.role} numberOfLines={1}>
            {b.dietitianRole}
          </Text>
        </View>
        <View style={[styles.badge, { backgroundColor: status.bg }]}>
          <Text style={[styles.badgeText, { color: status.fg }]}>{status.label}</Text>
        </View>
      </View>

      {b.status === 'rescheduled' && b.previousStart ? (
        <>
          <Notice tone="warning" text="This consultation has been rescheduled." />
          <Row label="Previous Date & Time">
            <Text style={[styles.rowValue, styles.strike]}>{formatDateTime(b.previousStart)}</Text>
          </Row>
          <View style={styles.newSlot}>
            <Text style={styles.newSlotLabel}>New Date & Time</Text>
            <Text style={styles.rowValue}>{formatDateTime(b.start)}</Text>
          </View>
          <Row label="Paid Amount" last>
            {amount}
          </Row>
        </>
      ) : (
        <>
          {b.status === 'declined' && (
            <Notice tone="danger" text="This consultation has been declined by the dietitian." />
          )}
          <View style={b.status !== 'declined' && styles.firstRowDivider}>
            <Row label="Consultation Date">
              <Text style={styles.rowValue}>{formatDate(b.start)}</Text>
            </Row>
          </View>
          <Row label="Consultation Time">
            <Text style={styles.rowValue}>{timeLabel}</Text>
          </Row>
          <Row label="Paid Amount" last>
            {amount}
          </Row>
        </>
      )}

      {canJoin && (
        <Pressable
          style={({ pressed }) => [styles.join, pressed && styles.pressed]}
          onPress={onJoin}
          accessibilityRole="button"
        >
          <Icon name="video" size={22} strokeWidth={1.8} color={colors.white} />
          <Text style={styles.joinText}>Join Video Consultation</Text>
        </Pressable>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 14,
    shadowColor: '#0B1F14',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  cardPressed: { opacity: 0.9 },
  head: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  avatar: { width: 66, height: 66, borderRadius: 10, backgroundColor: '#E6E7E5' },
  headText: { flex: 1, marginLeft: 12, marginRight: 8 },
  name: { fontFamily: fonts.bold, fontSize: 16.5, color: colors.primary },
  role: { marginTop: 3, fontFamily: fonts.medium, fontSize: 13, color: colors.textSoft },
  badge: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 5 },
  badgeText: { fontFamily: fonts.bold, fontSize: 12 },
  firstRowDivider: { borderTopWidth: 1, borderTopColor: colors.border },
  row: {
    minHeight: 40,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  rowDivider: { borderBottomWidth: 1, borderBottomColor: colors.border },
  rowLabel: { fontFamily: fonts.regular, fontSize: 13, color: colors.textSoft },
  rowValue: { fontFamily: fonts.bold, fontSize: 13, color: colors.text, flexShrink: 1, textAlign: 'right' },
  strike: { textDecorationLine: 'line-through' },
  amountRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  payChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.limeTint,
    borderRadius: 999,
    paddingLeft: 10,
    paddingRight: 6,
    paddingVertical: 4,
  },
  payText: { fontFamily: fonts.bold, fontSize: 12.5, color: colors.primary },
  payCheck: {
    width: 15,
    height: 15,
    borderRadius: 8,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 9,
    marginTop: 6,
    marginBottom: 4,
  },
  noticeText: { flex: 1, fontFamily: fonts.bold, fontSize: 11.5 },
  newSlot: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    borderWidth: 1,
    borderColor: colors.primary,
    backgroundColor: '#F6FBF2',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginTop: 8,
    marginBottom: 2,
  },
  newSlotLabel: { fontFamily: fonts.medium, fontSize: 13, color: colors.text },
  join: {
    marginTop: 14,
    height: 48,
    borderRadius: 999,
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  pressed: { opacity: 0.88 },
  joinText: { fontFamily: fonts.bold, fontSize: 15, color: colors.white },
});
