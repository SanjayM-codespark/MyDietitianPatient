import React, { useState } from 'react';
import { Pressable, StatusBar, StyleSheet, Text, TextInput, View } from 'react-native';
import { KeyboardAwareScrollView, KeyboardToolbar } from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import BookingHeader from '../components/booking/BookingHeader';
import DoctorSummary, { InfoRow } from '../components/booking/DoctorSummary';
import OptionSheet from '../components/booking/OptionSheet';
import Icon from '../components/Icon';
import PrimaryButton from '../components/PrimaryButton';
import { formatDate, formatTime } from '../data/bookings';
import { useDietitian, useDietitians } from '../context/DietitiansContext';
import { ScreenProps } from '../navigation/types';
import { colors, fonts } from '../theme';

const NOTES_MAX = 300;

export default function BookConsultationScreen({ navigation, route }: ScreenProps<'BookConsultation'>) {
  const insets = useSafeAreaInsets();
  const { dietitianId, startISO } = route.params;
  const { dietitian: d } = useDietitian(dietitianId, false);
  const { sessionMins } = useDietitians();
  const start = new Date(startISO);
  const [area, setArea] = useState<string | null>(null);
  const [notes, setNotes] = useState('');
  const [areaOpen, setAreaOpen] = useState(false);

  if (!d) {
    return null;
  }

  // the dietitian's own specialties first, then a general option
  const areas = [...d.specialties, 'General Nutrition Advice'];

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <StatusBar barStyle="dark-content" />
      <BookingHeader avatar={d.avatar} dietitianName={d.name} step={2} onBack={() => navigation.goBack()} />

      <KeyboardAwareScrollView
        style={styles.flex}
        contentContainerStyle={styles.body}
        bottomOffset={24}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.section}>Consultation Summary</Text>
        <View style={styles.card}>
          <DoctorSummary dietitian={d} />
          <View style={styles.divider} />
          <InfoRow label="Consultation Type" value="Online Video Consultation" />
          <InfoRow label="Date" value={formatDate(start)} />
          <InfoRow label="Time" value={`${formatTime(start)} (${sessionMins} mins)`} />
          <InfoRow label="Fee" value={`RM ${d.price}`} last />
        </View>

        <Text style={styles.section}>Area of Consultation</Text>
        <Pressable
          style={styles.select}
          onPress={() => setAreaOpen(true)}
          accessibilityRole="button"
          accessibilityLabel={area ? `Area of consultation, ${area}` : 'Select area of consultation'}
        >
          <Text style={[styles.selectText, !area && styles.placeholder]} numberOfLines={1}>
            {area ?? 'Select from below'}
          </Text>
          <Icon name="chevronDown" size={20} strokeWidth={2.2} color={colors.text} />
        </Pressable>

        <Text style={styles.section}>
          Consultation Notes <Text style={styles.optional}>(Optional)</Text>
        </Text>
        <View style={styles.notesBox}>
          <TextInput
            value={notes}
            onChangeText={t => setNotes(t.slice(0, NOTES_MAX))}
            placeholder="Share your concerns or topics you’d like to discuss..."
            placeholderTextColor={colors.placeholder}
            multiline
            maxLength={NOTES_MAX}
            textAlignVertical="top"
            style={styles.notes}
          />
          <Text style={styles.counter}>
            {notes.length}/{NOTES_MAX}
          </Text>
        </View>
      </KeyboardAwareScrollView>

      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <PrimaryButton
          title="Book Appointment"
          disabled={!area}
          onPress={() =>
            area &&
            navigation.navigate('BookPayment', { dietitianId: d.id, startISO, area, notes: notes.trim() })
          }
        />
      </View>

      {/* multiline notes have no "done" key — the toolbar closes the keyboard */}
      <KeyboardToolbar
        theme={{
          light: { primary: colors.primary, disabled: colors.placeholder, background: colors.surface, ripple: colors.track },
          dark: { primary: colors.lime, disabled: colors.textMuted, background: '#1C1C1E', ripple: '#333333' },
        }}
      />

      <OptionSheet
        visible={areaOpen}
        title="Area of Consultation"
        options={areas}
        selected={area}
        onClose={() => setAreaOpen(false)}
        onSelect={v => {
          setArea(v);
          setAreaOpen(false);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  body: { paddingHorizontal: 17, paddingBottom: 24 },
  section: { marginTop: 20, marginBottom: 12, fontFamily: fonts.bold, fontSize: 15.5, color: colors.primary },
  optional: { fontFamily: fonts.regular, fontSize: 12.5, color: colors.textSoft },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 14,
    shadowColor: '#0B1F14',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  divider: { height: 1, backgroundColor: colors.border, marginTop: 12 },
  select: {
    height: 54,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  selectText: { flex: 1, fontFamily: fonts.semiBold, fontSize: 14, color: colors.text },
  placeholder: { fontFamily: fonts.regular, color: colors.placeholder },
  notesBox: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 8,
  },
  notes: {
    minHeight: 72,
    maxHeight: 140,
    padding: 0,
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 19,
    color: colors.text,
  },
  counter: {
    alignSelf: 'flex-end',
    marginTop: 4,
    fontFamily: fonts.regular,
    fontSize: 11,
    color: colors.textMuted,
  },
  footer: { paddingHorizontal: 17, paddingTop: 12, backgroundColor: colors.background },
});
