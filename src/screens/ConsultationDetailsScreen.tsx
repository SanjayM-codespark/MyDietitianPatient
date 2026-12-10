import React, { useEffect, useState } from 'react';
import { Image, Pressable, ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path, Text as SvgText } from 'react-native-svg';
import Icon from '../components/Icon';
import ScreenHeader from '../components/ScreenHeader';
import { useBookings } from '../context/BookingsContext';
import { errorMessage } from '../api/client';
import { BookingStatus, formatRM, formatShortDate, formatTime, SharedFile } from '../data/bookings';
import { ScreenProps } from '../navigation/types';
import { colors, fonts } from '../theme';
import { appAlert } from '../components/AppAlert';

const STATUS: Record<BookingStatus, { label: string; bg: string; fg: string }> = {
  pending: { label: 'Payment Pending', bg: colors.warningTint, fg: colors.warning },
  confirmed: { label: 'Confirmed', bg: colors.limeTint, fg: colors.primary },
  rescheduled: { label: 'Rescheduled', bg: colors.warningTint, fg: colors.warning },
  completed: { label: 'Completed', bg: colors.primary, fg: colors.white },
  declined: { label: 'Declined', bg: colors.dangerTint, fg: colors.danger },
};

function PdfIcon() {
  return (
    <Svg width={32} height={38} viewBox="0 0 32 38">
      <Path d="M4 0h17l11 11v23a4 4 0 0 1-4 4H4a4 4 0 0 1-4-4V4a4 4 0 0 1 4-4z" fill="#E5252A" />
      <Path d="M21 0l11 11h-7a4 4 0 0 1-4-4z" fill="#F58C8F" />
      <SvgText x={15} y={28} fontSize={8.5} fontWeight="bold" fill="#FFFFFF" textAnchor="middle">
        PDF
      </SvgText>
    </Svg>
  );
}

function FileRow({ file, uploadedBy }: { file: SharedFile; uploadedBy: string }) {
  // TODO: GET /bookings/{id}/files/{fileId} streams the file with the bearer token;
  // saving / opening it needs a file library (e.g. react-native-blob-util) or a signed URL from the API.
  const download = () => appAlert(file.name, 'Downloading files is coming soon.', undefined, { icon: 'download' });
  return (
    <View style={styles.file}>
      <PdfIcon />
      <View style={styles.fileText}>
        <Text style={styles.fileName} numberOfLines={1}>
          {file.name}
        </Text>
        <Text style={styles.fileMeta}>{file.sizeMB} MB</Text>
        <Text style={styles.fileMeta} numberOfLines={1}>
          Uploaded by {uploadedBy}
        </Text>
      </View>
      <Pressable
        onPress={download}
        hitSlop={10}
        accessibilityRole="button"
        accessibilityLabel={`Download ${file.name}`}
      >
        <Icon name="download" size={24} strokeWidth={1.9} color={colors.text} />
      </Pressable>
    </View>
  );
}

export default function ConsultationDetailsScreen({ navigation, route }: ScreenProps<'ConsultationDetails'>) {
  const insets = useSafeAreaInsets();
  const { getBooking, loadBooking, cancelBooking } = useBookings();
  const b = getBooking(route.params.bookingId);
  const [cancelling, setCancelling] = useState(false);

  // details carry the shared files and the review
  useEffect(() => {
    loadBooking(route.params.bookingId).catch(() => {});
  }, [loadBooking, route.params.bookingId]);

  if (!b) {
    return (
      <View style={[styles.root, styles.missing]}>
        <Text style={styles.emptyText}>This consultation could not be found.</Text>
      </View>
    );
  }

  const status = STATUS[b.status];
  const files = b.files ?? [];

  const cancel = () =>
    appAlert(
      'Cancel this consultation?',
      b.payment === 'paid'
        ? `${formatRM(b.amount)} will be refunded to your wallet once approved.`
        : 'Your booking will be cancelled.',
      [
        { text: 'Keep Booking', style: 'cancel' },
        {
          text: 'Cancel Booking',
          style: 'destructive',
          onPress: async () => {
            setCancelling(true);
            try {
              await cancelBooking(b.id, 'Cancelled by patient');
            } catch (e) {
              appAlert('Could not cancel', errorMessage(e), undefined, { tone: 'warning' });
            } finally {
              setCancelling(false);
            }
          },
        },
      ],
    );

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <StatusBar barStyle="dark-content" />
      <ScreenHeader title="Consultation Details" onBack={() => navigation.goBack()} />

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.doctor}>
          <Image source={b.avatar} style={styles.avatar} />
          <View style={styles.doctorText}>
            <Text style={styles.name} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8}>
              {b.dietitianName}
            </Text>
            <Text style={styles.role} numberOfLines={1}>
              {b.dietitianRole}
            </Text>
            <Text style={styles.when}>
              {formatShortDate(b.start)}, {formatTime(b.start)}
            </Text>
          </View>
          <View style={[styles.badge, { backgroundColor: status.bg }]}>
            <Text style={[styles.badgeText, { color: status.fg }]}>{status.label}</Text>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Your Consultation Goal</Text>
          {b.notes ? (
            <>
              <View style={styles.goal}>
                <Text style={styles.goalText}>{b.notes}</Text>
              </View>
              <View style={styles.goalFoot}>
                <Text style={styles.submitted}>
                  {b.bookedAt ? `Submitted on ${formatShortDate(b.bookedAt)}` : ''}
                </Text>
                <View style={styles.goalChip}>
                  <Text style={styles.goalChipText}>Goal Submitted</Text>
                </View>
              </View>
            </>
          ) : (
            <Text style={styles.emptyText}>No goal was shared for this consultation.</Text>
          )}

          <View style={styles.divider} />

          <Text style={styles.sectionTitle}>Files from Your Dietitian</Text>
          <Text style={styles.sectionSub}>Documents shared for this appointment</Text>
          <View style={styles.divider} />
          {files.length > 0 ? (
            <View style={styles.files}>
              {files.map(f => (
                <FileRow key={f.id} file={f} uploadedBy={b.dietitianName} />
              ))}
            </View>
          ) : (
            <Text style={styles.emptyText}>Your dietitian hasn't shared any files yet.</Text>
          )}
        </View>

        {b.refund && (
          <Text style={styles.refund}>
            Refund of {formatRM(b.refund.amount)} · {b.refund.status === 'pending' ? 'being processed' : b.refund.status}
          </Text>
        )}
        {b.canReview && !b.review && (
          <Pressable
            onPress={() => navigation.navigate('ConsultationFeedback', { bookingId: b.id })}
            style={styles.action}
            accessibilityRole="button"
          >
            <Text style={styles.actionText}>Rate this consultation</Text>
          </Pressable>
        )}
        {b.canCancel && (
          <Pressable
            onPress={cancel}
            disabled={cancelling}
            style={styles.action}
            accessibilityRole="button"
          >
            <Text style={[styles.actionText, styles.cancelText]}>
              {cancelling ? 'Cancelling…' : 'Cancel Booking'}
            </Text>
          </Pressable>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  missing: { alignItems: 'center', justifyContent: 'center' },
  refund: { marginTop: 16, textAlign: 'center', fontFamily: fonts.medium, fontSize: 13, color: colors.textSoft },
  action: { marginTop: 16, alignItems: 'center', paddingVertical: 8 },
  actionText: { fontFamily: fonts.bold, fontSize: 14, color: colors.primary },
  cancelText: { color: colors.danger },
  content: { paddingHorizontal: 17, paddingTop: 12 },
  doctor: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 14,
    backgroundColor: '#F1FAE4',
  },
  avatar: { width: 70, height: 70, borderRadius: 10, backgroundColor: '#E6E7E5' },
  doctorText: { flex: 1 },
  name: { fontFamily: fonts.bold, fontSize: 19, color: colors.primary },
  role: { marginTop: 2, fontFamily: fonts.medium, fontSize: 13.5, color: colors.textSoft },
  when: { marginTop: 8, fontFamily: fonts.medium, fontSize: 11.5, color: colors.text },
  badge: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 5 },
  badgeText: { fontFamily: fonts.bold, fontSize: 11.5 },
  card: {
    marginTop: 14,
    padding: 14,
    borderRadius: 16,
    backgroundColor: colors.surface,
    shadowColor: '#0B1F14',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  sectionTitle: { fontFamily: fonts.bold, fontSize: 17, color: colors.primary },
  sectionSub: { marginTop: 4, fontFamily: fonts.regular, fontSize: 12.5, color: colors.textSoft },
  goal: {
    marginTop: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 6,
    backgroundColor: '#F1FAE4',
  },
  goalText: { fontFamily: fonts.regular, fontSize: 12.5, lineHeight: 17, color: colors.text },
  goalFoot: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 14,
  },
  submitted: { fontFamily: fonts.medium, fontSize: 11.5, color: colors.text },
  goalChip: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 5, backgroundColor: colors.limeTint },
  goalChipText: { fontFamily: fonts.bold, fontSize: 11, color: colors.primary },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: 14 },
  files: { gap: 12 },
  file: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  fileText: { flex: 1 },
  fileName: { fontFamily: fonts.bold, fontSize: 12.5, color: colors.text },
  fileMeta: { marginTop: 3, fontFamily: fonts.regular, fontSize: 11, color: colors.textSoft },
  emptyText: { marginTop: 8, fontFamily: fonts.regular, fontSize: 12.5, color: colors.textMuted },
});
