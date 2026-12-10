import React, { useState } from 'react';
import { Pressable, StatusBar, StyleSheet, Text, TextInput, View } from 'react-native';
import { KeyboardAwareScrollView, KeyboardToolbar } from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { errorMessage, isApiError } from '../api/client';
import { createTicket } from '../api/patient';
import { appAlert } from '../components/AppAlert';
import OptionSheet from '../components/booking/OptionSheet';
import Icon from '../components/Icon';
import PrimaryButton from '../components/PrimaryButton';
import ScreenHeader from '../components/ScreenHeader';
import { useBookings } from '../context/BookingsContext';
import { formatShortDate } from '../data/bookings';
import { ScreenProps } from '../navigation/types';
import { colors, fonts } from '../theme';
import { TICKET_CATEGORIES } from './SupportScreen';

const SUBJECT_MAX = 120;
const MESSAGE_MAX = 1000;
const NO_BOOKING = 'Not about a booking';

// Raise a support ticket (POST /support/tickets).
export default function NewTicketScreen({ navigation, route }: ScreenProps<'NewTicket'>) {
  const insets = useSafeAreaInsets();
  const { bookings } = useBookings();
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState<string | null>(null);
  const [bookingId, setBookingId] = useState<string | null>(route.params?.bookingId ?? null);
  const [message, setMessage] = useState('');
  const [bookingOpen, setBookingOpen] = useState(false);
  const [sending, setSending] = useState(false);

  const bookingLabel = (id: string) => {
    const b = bookings.find(x => x.id === id);
    return b ? `${b.code} · ${b.dietitianName} · ${formatShortDate(b.start)}` : id;
  };
  const bookingOptions = [NO_BOOKING, ...bookings.map(b => bookingLabel(b.id))];

  const valid = subject.trim().length >= 3 && !!category && message.trim().length >= 10;

  const submit = async () => {
    if (!valid || sending || !category) {
      return;
    }
    setSending(true);
    try {
      const { ticket } = await createTicket({
        subject: subject.trim(),
        category,
        message: message.trim(),
        booking_id: bookingId ?? undefined,
      });
      navigation.replace('Ticket', { ticketId: ticket.id, created: true });
    } catch (e) {
      const msg = isApiError(e)
        ? e.field('subject') ?? e.field('message') ?? e.field('category') ?? e.message
        : errorMessage(e);
      appAlert('Could not send your ticket', msg, undefined, { tone: 'warning' });
      setSending(false);
    }
  };

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <StatusBar barStyle="dark-content" />
      <ScreenHeader title="Raise a Ticket" onBack={() => navigation.goBack()} />

      <KeyboardAwareScrollView
        style={styles.flex}
        contentContainerStyle={styles.body}
        bottomOffset={24}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.section}>What is it about?</Text>
        <View style={styles.chips}>
          {TICKET_CATEGORIES.map(c => {
            const on = c.id === category;
            return (
              <Pressable
                key={c.id}
                onPress={() => setCategory(c.id)}
                style={[styles.chip, on && styles.chipOn]}
                accessibilityRole="radio"
                accessibilityState={{ checked: on }}
              >
                <Text style={[styles.chipText, on && styles.chipTextOn]}>{c.label}</Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={styles.section}>Subject</Text>
        <TextInput
          value={subject}
          onChangeText={t => setSubject(t.slice(0, SUBJECT_MAX))}
          placeholder="e.g. Refund not received"
          placeholderTextColor={colors.placeholder}
          style={styles.input}
          returnKeyType="next"
          maxLength={SUBJECT_MAX}
        />

        <Text style={styles.section}>
          Related Booking <Text style={styles.optional}>(Optional)</Text>
        </Text>
        <Pressable
          style={styles.select}
          onPress={() => setBookingOpen(true)}
          accessibilityRole="button"
          accessibilityLabel={bookingId ? `Related booking, ${bookingLabel(bookingId)}` : 'Choose a related booking'}
        >
          <Text style={[styles.selectText, !bookingId && styles.placeholder]} numberOfLines={1}>
            {bookingId ? bookingLabel(bookingId) : 'Choose a booking'}
          </Text>
          <Icon name="chevronDown" size={20} strokeWidth={2.2} color={colors.text} />
        </Pressable>

        <Text style={styles.section}>Message</Text>
        <View style={styles.messageBox}>
          <TextInput
            value={message}
            onChangeText={t => setMessage(t.slice(0, MESSAGE_MAX))}
            placeholder="Tell us what happened…"
            placeholderTextColor={colors.placeholder}
            multiline
            textAlignVertical="top"
            maxLength={MESSAGE_MAX}
            style={styles.message}
          />
          <Text style={styles.counter}>
            {message.length}/{MESSAGE_MAX}
          </Text>
        </View>
      </KeyboardAwareScrollView>

      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <PrimaryButton title="Submit Ticket" onPress={submit} disabled={!valid} loading={sending} />
      </View>

      <KeyboardToolbar />

      <OptionSheet
        visible={bookingOpen}
        title="Related Booking"
        options={bookingOptions}
        selected={bookingId ? bookingLabel(bookingId) : NO_BOOKING}
        onClose={() => setBookingOpen(false)}
        onSelect={label => {
          setBookingId(label === NO_BOOKING ? null : bookings.find(b => bookingLabel(b.id) === label)?.id ?? null);
          setBookingOpen(false);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  body: { paddingHorizontal: 17, paddingBottom: 24 },
  section: { marginTop: 18, marginBottom: 10, fontFamily: fonts.bold, fontSize: 15, color: colors.primary },
  optional: { fontFamily: fonts.medium, fontSize: 13, color: colors.textMuted },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#D6EEAE',
    backgroundColor: colors.surface,
  },
  chipOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontFamily: fonts.semiBold, fontSize: 13, color: colors.text },
  chipTextOn: { color: colors.white },
  input: {
    height: 52,
    paddingHorizontal: 15,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    fontFamily: fonts.medium,
    fontSize: 14.5,
    color: colors.text,
  },
  select: {
    height: 52,
    paddingHorizontal: 15,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  selectText: { flex: 1, fontFamily: fonts.medium, fontSize: 14, color: colors.text },
  placeholder: { color: colors.placeholder },
  messageBox: {
    minHeight: 160,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  message: {
    flex: 1,
    minHeight: 110,
    padding: 0,
    fontFamily: fonts.regular,
    fontSize: 14,
    lineHeight: 20,
    color: colors.text,
  },
  counter: { alignSelf: 'flex-end', fontFamily: fonts.medium, fontSize: 11.5, color: colors.textMuted },
  footer: { paddingHorizontal: 17, paddingTop: 8, backgroundColor: colors.background },
});
