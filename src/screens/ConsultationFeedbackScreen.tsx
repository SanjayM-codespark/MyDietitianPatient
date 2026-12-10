import React, { useState } from 'react';
import { Image, Pressable, StatusBar, StyleSheet, Text, TextInput, View } from 'react-native';
import { KeyboardAwareScrollView, KeyboardToolbar } from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from '../components/Icon';
import PrimaryButton from '../components/PrimaryButton';
import ScreenHeader from '../components/ScreenHeader';
import { errorMessage } from '../api/client';
import { useBookings } from '../context/BookingsContext';
import { ScreenProps } from '../navigation/types';
import { colors, fonts } from '../theme';
import { appAlert } from '../components/AppAlert';

const COMMENT_MAX = 300;
const EMPTY_STAR = '#DCE2DF';

type Aspect = 'communication' | 'professionalism' | 'usefulness';
const ASPECTS: { key: Aspect; label: string }[] = [
  { key: 'communication', label: 'Communication Quality' },
  { key: 'professionalism', label: 'Professionalism' },
  { key: 'usefulness', label: 'Usefulness of Advice' },
];

function Stars({
  value,
  onChange,
  size,
  gap,
  label,
}: {
  value: number;
  onChange: (v: number) => void;
  size: number;
  gap: number;
  label: string;
}) {
  return (
    <View style={[styles.stars, { gap }]} accessibilityRole="adjustable" accessibilityLabel={`${label}, ${value} of 5`}>
      {[1, 2, 3, 4, 5].map(n => (
        <Pressable key={n} onPress={() => onChange(n)} hitSlop={4} accessibilityLabel={`${n} star${n > 1 ? 's' : ''}`}>
          <Icon name="star" size={size} color={n <= value ? colors.star : EMPTY_STAR} />
        </Pressable>
      ))}
    </View>
  );
}

export default function ConsultationFeedbackScreen({ navigation, route }: ScreenProps<'ConsultationFeedback'>) {
  const insets = useSafeAreaInsets();
  const { getBooking, submitReview } = useBookings();
  const b = getBooking(route.params.bookingId);

  const [overall, setOverall] = useState(b?.review?.overall ?? 0);
  const [aspects, setAspects] = useState<Record<Aspect, number>>({
    communication: b?.review?.communication ?? 0,
    professionalism: b?.review?.professionalism ?? 0,
    usefulness: b?.review?.usefulness ?? 0,
  });
  const [comment, setComment] = useState(b?.review?.comment ?? '');
  const [submitting, setSubmitting] = useState(false);

  if (!b) {
    return null;
  }

  const goToBookings = () => navigation.navigate('Main', { screen: 'Bookings' });

  const submit = async () => {
    if (submitting) {
      return;
    }
    setSubmitting(true);
    try {
      await submitReview(b.id, { overall, ...aspects, comment: comment.trim() || undefined });
      appAlert('Thank you!', `Your feedback for ${b.dietitianName} has been submitted.`, [
        { text: 'Done', onPress: goToBookings },
      ], { tone: 'success', icon: 'star' });
    } catch (e) {
      appAlert('Could not submit feedback', errorMessage(e), undefined, { tone: 'warning' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <StatusBar barStyle="dark-content" />
      <ScreenHeader title="Consultation feedback" onBack={goToBookings} />

      <KeyboardAwareScrollView
        style={styles.flex}
        contentContainerStyle={styles.body}
        bottomOffset={24}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.card}>
          <View style={styles.doctor}>
            <Image source={b.avatar} style={styles.avatar} />
            <View style={styles.flex}>
              <Text style={styles.name} numberOfLines={1}>
                {b.dietitianName}
              </Text>
              <Text style={styles.role} numberOfLines={1}>
                {b.dietitianRole}
              </Text>
            </View>
          </View>
        </View>

        <Text style={styles.question}>How was your consultation?</Text>
        <View style={styles.overall}>
          <Stars value={overall} onChange={setOverall} size={36} gap={14} label="Overall rating" />
        </View>

        <View style={[styles.card, styles.aspects]}>
          {ASPECTS.map((a, i) => (
            <View key={a.key} style={[styles.aspectRow, i < ASPECTS.length - 1 && styles.divider]}>
              <Text style={styles.aspectLabel} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85}>
                {a.label}
              </Text>
              <Stars
                value={aspects[a.key]}
                onChange={v => setAspects(prev => ({ ...prev, [a.key]: v }))}
                size={24}
                gap={8}
                label={a.label}
              />
            </View>
          ))}
        </View>

        <Text style={styles.section}>
          Share your feedback <Text style={styles.optional}>(Optional)</Text>
        </Text>
        <View style={styles.commentBox}>
          <TextInput
            value={comment}
            onChangeText={t => setComment(t.slice(0, COMMENT_MAX))}
            placeholder="Share your experience with the dietitian. Your feedback helps us improve our service."
            placeholderTextColor={colors.placeholder}
            multiline
            maxLength={COMMENT_MAX}
            textAlignVertical="top"
            style={styles.comment}
          />
          <Text style={styles.counter}>
            {comment.length}/{COMMENT_MAX}
          </Text>
        </View>
      </KeyboardAwareScrollView>

      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <PrimaryButton title="Submit Review" disabled={overall === 0} loading={submitting} onPress={submit} />
      </View>

      {/* multiline input has no "done" key — the toolbar closes the keyboard */}
      <KeyboardToolbar
        theme={{
          light: { primary: colors.primary, disabled: colors.placeholder, background: colors.surface, ripple: colors.track },
          dark: { primary: colors.lime, disabled: colors.textMuted, background: '#1C1C1E', ripple: '#333333' },
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  body: { paddingHorizontal: 17, paddingTop: 12, paddingBottom: 24 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 12,
    shadowColor: '#0B1F14',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  doctor: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: { width: 66, height: 66, borderRadius: 10, backgroundColor: '#E6E7E5' },
  name: { fontFamily: fonts.bold, fontSize: 18, color: colors.primary },
  role: { marginTop: 3, fontFamily: fonts.medium, fontSize: 13.5, color: colors.textSoft },
  question: {
    marginTop: 26,
    textAlign: 'center',
    fontFamily: fonts.bold,
    fontSize: 19,
    color: colors.text,
  },
  overall: { alignItems: 'center', marginTop: 14, marginBottom: 22 },
  stars: { flexDirection: 'row', alignItems: 'center' },
  aspects: { paddingVertical: 4 },
  aspectRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    paddingVertical: 12,
  },
  divider: { borderBottomWidth: 1, borderBottomColor: colors.border },
  aspectLabel: { flex: 1, fontFamily: fonts.regular, fontSize: 13.5, color: colors.textBody },
  section: { marginTop: 28, marginBottom: 10, fontFamily: fonts.bold, fontSize: 16, color: colors.primary },
  optional: { fontFamily: fonts.regular, fontSize: 13, color: colors.textBody },
  commentBox: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 8,
  },
  comment: {
    minHeight: 72,
    maxHeight: 140,
    padding: 0,
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 19,
    color: colors.text,
  },
  counter: { alignSelf: 'flex-end', marginTop: 4, fontFamily: fonts.regular, fontSize: 11, color: colors.textMuted },
  footer: { paddingHorizontal: 17, paddingTop: 12, backgroundColor: colors.background },
});
