import React, { useState } from 'react';
import { StatusBar, StyleSheet, Text, TextInput, View } from 'react-native';
import { KeyboardAwareScrollView, KeyboardToolbar } from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from '../components/Icon';
import InputField from '../components/InputField';
import PrimaryButton from '../components/PrimaryButton';
import ScreenHeader from '../components/ScreenHeader';
import { errorMessage } from '../api/client';
import { appAlert } from '../components/AppAlert';
import { useProgress } from '../context/ProgressContext';
import { LIMITS } from '../data/progress';
import { ScreenProps } from '../navigation/types';
import { colors, fonts } from '../theme';

const NOTES_MAX = 300;
type Field = keyof typeof LIMITS;

/** Keep digits and a single decimal point (max 1 decimal place). */
const cleanNumber = (v: string) => {
  const s = v.replace(',', '.').replace(/[^0-9.]/g, '');
  const [int, ...rest] = s.split('.');
  return rest.length ? `${int}.${rest.join('').slice(0, 1)}` : int;
};

export default function AddProgressLogScreen({ navigation }: ScreenProps<'AddProgressLog'>) {
  const insets = useSafeAreaInsets();
  const { saveLog, getLog, currentWeek } = useProgress();
  const [values, setValues] = useState<Record<Field, string>>({ bodyFat: '', waist: '', weight: '' });
  const [notes, setNotes] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);

  const alreadyLogged = !!getLog(currentWeek);

  const errorFor = (f: Field) => {
    const raw = values[f];
    const { min, max, unit } = LIMITS[f];
    const n = Number(raw);
    if (!raw) {
      return 'Required';
    }
    if (Number.isNaN(n) || n < min || n > max) {
      return `Enter a value between ${min} and ${max} ${unit}`;
    }
    return null;
  };
  const allFilled = (Object.keys(values) as Field[]).every(f => values[f].length > 0);
  const valid = (Object.keys(values) as Field[]).every(f => !errorFor(f));

  const save = async () => {
    setSubmitted(true);
    if (!valid || saving) {
      return;
    }
    setSaving(true);
    try {
      await saveLog({
        bodyFat: Number(values.bodyFat),
        waist: Number(values.waist),
        weight: Number(values.weight),
        notes: notes.trim() || undefined,
      });
      navigation.goBack();
    } catch (e) {
      appAlert('Could not save your check-in', errorMessage(e), undefined, { tone: 'warning' });
      setSaving(false);
    }
  };

  const field = (f: Field, icon: 'user' | 'waist' | 'weight', placeholder: string) => {
    const error = submitted ? errorFor(f) : null;
    return (
      <View>
        <InputField
          icon={icon}
          placeholder={placeholder}
          value={values[f]}
          onChangeText={v => setValues(prev => ({ ...prev, [f]: cleanNumber(v) }))}
          keyboardType="decimal-pad"
          maxLength={5}
          suffix={values[f] ? LIMITS[f].unit : undefined}
        />
        {!!error && <Text style={styles.error}>{error}</Text>}
      </View>
    );
  };

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <StatusBar barStyle="dark-content" />
      <ScreenHeader title="Add Progress Log" onBack={() => navigation.goBack()} />

      <KeyboardAwareScrollView
        style={styles.flex}
        contentContainerStyle={styles.body}
        bottomOffset={24}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {alreadyLogged && (
          <View style={styles.info}>
            <Icon name="info" size={16} strokeWidth={1.8} color={colors.primary} />
            <Text style={styles.infoText}>
              You’ve already logged Week {currentWeek}. Saving will update it.
            </Text>
          </View>
        )}

        <View style={styles.fields}>
          {field('bodyFat', 'user', 'Body Fat')}
          {field('waist', 'waist', 'Waist Size')}
          {field('weight', 'weight', 'Weight')}
        </View>

        <Text style={styles.section}>
          Notes <Text style={styles.optional}>(Optional)</Text>
        </Text>
        <View style={styles.notesBox}>
          <TextInput
            value={notes}
            onChangeText={t => setNotes(t.slice(0, NOTES_MAX))}
            placeholder="I followed the meal plan and exercised 4 days this week."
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
          title={alreadyLogged ? 'Update Progress Log' : 'Save Progress Log'}
          onPress={save}
          disabled={!allFilled}
          loading={saving}
        />
      </View>

      {/* number pads / multiline notes have no "done" key */}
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
  body: { paddingHorizontal: 17, paddingTop: 14, paddingBottom: 24 },
  info: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 10,
    backgroundColor: colors.limeTint,
    marginBottom: 14,
  },
  infoText: { flex: 1, fontFamily: fonts.semiBold, fontSize: 12, color: colors.primary },
  fields: { gap: 12 },
  error: { marginTop: 5, marginLeft: 4, fontFamily: fonts.medium, fontSize: 11.5, color: colors.danger },
  section: { marginTop: 26, marginBottom: 12, fontFamily: fonts.bold, fontSize: 15.5, color: colors.primary },
  optional: { fontFamily: fonts.regular, fontSize: 12.5, color: colors.textSoft },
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
    minHeight: 64,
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
