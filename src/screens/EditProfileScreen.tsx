import React, { useEffect, useRef, useState } from 'react';
import { Keyboard, Pressable, StatusBar, StyleSheet, Text, TextInput, View } from 'react-native';
import { KeyboardAwareScrollView, KeyboardToolbar } from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { errorMessage, isApiError } from '../api/client';
import { dobToApi, profileFromUser } from '../api/mappers';
import { ApiGender } from '../api/patient';
import { appAlert } from '../components/AppAlert';
import DatePickerSheet from '../components/DatePickerSheet';
import Icon, { IconName } from '../components/Icon';
import InputField from '../components/InputField';
import PrimaryButton from '../components/PrimaryButton';
import ScreenHeader from '../components/ScreenHeader';
import { useOnboarding } from '../context/OnboardingContext';
import { useSession } from '../context/SessionContext';
import { FOOD_PREFERENCES, HEALTH_CONDITIONS, HEALTH_GOALS, Option } from '../data/onboardingOptions';
import { ScreenProps } from '../navigation/types';
import { colors, fonts } from '../theme';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_AGE = 5;

const GENDERS: { id: ApiGender; label: string; icon: IconName }[] = [
  { id: 'male', label: 'Male', icon: 'male' },
  { id: 'female', label: 'Female', icon: 'female' },
  { id: 'prefer_not_to_say', label: 'Prefer not to say', icon: 'xSquare' },
];

const pad = (n: number) => String(n).padStart(2, '0');
const formatDob = (d: Date) => `${pad(d.getMonth() + 1)}-${pad(d.getDate())}-${d.getFullYear()}`;
function parseDob(dob: string) {
  const m = /^(\d{2})-(\d{2})-(\d{4})$/.exec(dob);
  return m ? new Date(Number(m[3]), Number(m[1]) - 1, Number(m[2])) : null;
}

/** Multi-select chips; ids in `exclusive` clear the others (e.g. "None"). */
function ChipGroup({
  options,
  selected,
  onChange,
  exclusive = [],
}: {
  options: Option[];
  selected: string[];
  onChange: (ids: string[]) => void;
  exclusive?: string[];
}) {
  const toggle = (id: string) => {
    if (selected.includes(id)) {
      onChange(selected.filter(s => s !== id));
    } else if (exclusive.includes(id)) {
      onChange([id]);
    } else {
      onChange([...selected.filter(s => !exclusive.includes(s)), id]);
    }
  };
  return (
    <View style={styles.chips}>
      {options.map(o => {
        const on = selected.includes(o.id);
        return (
          <Pressable
            key={o.id}
            onPress={() => toggle(o.id)}
            style={[styles.chip, on && styles.chipOn]}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: on }}
          >
            {on && <Icon name="check" size={13} strokeWidth={3} color={colors.white} />}
            <Text style={[styles.chipText, on && styles.chipTextOn]}>{o.title}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

// Edit everything collected during onboarding (PUT /me).
export default function EditProfileScreen({ navigation }: ScreenProps<'EditProfile'>) {
  const insets = useSafeAreaInsets();
  const { user, saveProfile } = useSession();
  const { profile, update } = useOnboarding();
  const [email, setEmail] = useState(user?.email ?? '');
  const [city, setCity] = useState(user?.profile.city ?? '');
  const [state, setState] = useState(user?.profile.state ?? '');
  const [dobOpen, setDobOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  // start from the saved profile, and drop unsaved edits when leaving
  const userRef = useRef(user);
  userRef.current = user;
  useEffect(() => {
    if (userRef.current) {
      update(profileFromUser(userRef.current));
    }
    return () => {
      if (userRef.current) {
        update(profileFromUser(userRef.current));
      }
    };
  }, [update]);

  const today = new Date();
  const maxDob = new Date(today.getFullYear() - MIN_AGE, today.getMonth(), today.getDate());

  const nameOk = profile.fullName.trim().length > 1;
  const emailOk = !email.trim() || EMAIL_RE.test(email.trim());
  const valid =
    nameOk &&
    emailOk &&
    !!parseDob(profile.dob) &&
    !!profile.gender &&
    Number(profile.height) > 0 &&
    Number(profile.weight) > 0;

  const save = async () => {
    if (!valid || saving) {
      return;
    }
    setSaving(true);
    try {
      await saveProfile({
        full_name: profile.fullName.trim(),
        email: email.trim() || undefined,
        date_of_birth: dobToApi(profile.dob),
        gender: profile.gender ?? undefined,
        height: Number(profile.height),
        height_unit: profile.heightUnit === 'Ft' ? 'ft' : 'cm',
        weight: Number(profile.weight),
        weight_unit: profile.weightUnit === 'Lb' ? 'lb' : 'kg',
        conditions: profile.conditions,
        other_condition: profile.otherCondition.trim() || null,
        goals: profile.goals,
        food_preferences: profile.foodPreferences,
        city: city.trim() || null,
        state: state.trim() || null,
      });
      appAlert('Profile updated', 'Your details have been saved.', [{ text: 'Done', onPress: () => navigation.goBack() }], {
        tone: 'success',
      });
    } catch (e) {
      const msg = isApiError(e)
        ? Object.values(e.errors)[0]?.[0] ?? e.message
        : errorMessage(e);
      appAlert('Could not save your profile', msg, undefined, { tone: 'warning' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <StatusBar barStyle="dark-content" />
      <ScreenHeader title="Edit Profile" onBack={() => navigation.goBack()} />

      <KeyboardAwareScrollView
        style={styles.flex}
        contentContainerStyle={styles.body}
        bottomOffset={24}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.section}>Basic Details</Text>
        <View style={styles.fields}>
          <InputField
            icon="user"
            placeholder="Full Name"
            value={profile.fullName}
            onChangeText={v => update({ fullName: v })}
            autoCapitalize="words"
            textContentType="name"
          />
          <InputField
            icon="mail"
            placeholder="Email (optional)"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
          />
          {!emailOk && <Text style={styles.error}>Enter a valid email address.</Text>}
          {!!user?.phone && (
            <View style={styles.locked}>
              <Icon name="phone" size={20} strokeWidth={1.8} color={colors.textMuted} />
              <Text style={styles.lockedText}>{user.phone}</Text>
              <Text style={styles.lockedNote}>Login number</Text>
            </View>
          )}
          <InputField
            icon="calendar"
            placeholder="Date of Birth (MM-DD-YYYY)"
            value={profile.dob}
            onPress={() => {
              Keyboard.dismiss();
              setDobOpen(true);
            }}
          />
        </View>

        <Text style={styles.label}>Gender</Text>
        <View style={styles.genders}>
          {GENDERS.map(g => {
            const on = profile.gender === g.id;
            return (
              <Pressable
                key={g.id}
                onPress={() => update({ gender: g.id })}
                style={[styles.gender, on && styles.genderOn]}
                accessibilityRole="radio"
                accessibilityState={{ checked: on }}
              >
                <Icon name={g.icon} size={18} strokeWidth={1.8} color={on ? colors.white : colors.text} />
                <Text style={[styles.genderText, on && styles.genderTextOn]} numberOfLines={1}>
                  {g.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={[styles.fields, styles.fieldsGap]}>
          <InputField
            icon="height"
            placeholder="Height"
            value={profile.height}
            onChangeText={v => update({ height: v.replace(/[^0-9.]/g, '') })}
            keyboardType="decimal-pad"
            maxLength={5}
            unit={profile.heightUnit}
            onUnitPress={() => update({ heightUnit: profile.heightUnit === 'Cm' ? 'Ft' : 'Cm' })}
          />
          <InputField
            icon="weight"
            placeholder="Weight"
            value={profile.weight}
            onChangeText={v => update({ weight: v.replace(/[^0-9.]/g, '') })}
            keyboardType="decimal-pad"
            maxLength={5}
            unit={profile.weightUnit}
            onUnitPress={() => update({ weightUnit: profile.weightUnit === 'Kg' ? 'Lb' : 'Kg' })}
          />
        </View>

        <Text style={styles.section}>Location</Text>
        <View style={styles.row}>
          <TextInput
            value={city}
            onChangeText={setCity}
            placeholder="City"
            placeholderTextColor={colors.placeholder}
            style={[styles.input, styles.flex]}
          />
          <TextInput
            value={state}
            onChangeText={setState}
            placeholder="State"
            placeholderTextColor={colors.placeholder}
            style={[styles.input, styles.flex]}
          />
        </View>

        <Text style={styles.section}>Health Conditions</Text>
        <ChipGroup
          options={HEALTH_CONDITIONS}
          selected={profile.conditions}
          onChange={conditions => update({ conditions })}
          exclusive={['none']}
        />
        <TextInput
          value={profile.otherCondition}
          onChangeText={v => update({ otherCondition: v })}
          placeholder="Other condition (optional)"
          placeholderTextColor={colors.placeholder}
          style={[styles.input, styles.other]}
        />

        <Text style={styles.section}>Health Goals</Text>
        <ChipGroup options={HEALTH_GOALS} selected={profile.goals} onChange={goals => update({ goals })} />

        <Text style={styles.section}>Food Preferences</Text>
        <ChipGroup
          options={FOOD_PREFERENCES}
          selected={profile.foodPreferences}
          onChange={foodPreferences => update({ foodPreferences })}
          exclusive={['no_preference']}
        />
      </KeyboardAwareScrollView>

      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <PrimaryButton title="Save Changes" onPress={save} disabled={!valid} loading={saving} />
      </View>

      <KeyboardToolbar />

      <DatePickerSheet
        visible={dobOpen}
        value={parseDob(profile.dob)}
        defaultDate={new Date(today.getFullYear() - 25, 0, 1)}
        maxDate={maxDob}
        onCancel={() => setDobOpen(false)}
        onConfirm={d => {
          update({ dob: formatDob(d) });
          setDobOpen(false);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  body: { paddingHorizontal: 17, paddingBottom: 32 },
  section: { marginTop: 22, marginBottom: 12, fontFamily: fonts.bold, fontSize: 15.5, color: colors.primary },
  label: { marginTop: 16, marginBottom: 10, fontFamily: fonts.semiBold, fontSize: 13.5, color: colors.textSoft },
  fields: { gap: 12 },
  fieldsGap: { marginTop: 16 },
  error: { marginTop: -6, fontFamily: fonts.semiBold, fontSize: 12, color: colors.danger },
  locked: {
    height: 52,
    paddingHorizontal: 15,
    borderRadius: 12,
    backgroundColor: colors.track,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  lockedText: { flex: 1, fontFamily: fonts.medium, fontSize: 15, color: colors.textSoft },
  lockedNote: { fontFamily: fonts.medium, fontSize: 11.5, color: colors.textMuted },
  genders: { flexDirection: 'row', gap: 8 },
  gender: {
    flex: 1,
    height: 46,
    paddingHorizontal: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  genderOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  genderText: { flexShrink: 1, fontFamily: fonts.semiBold, fontSize: 12.5, color: colors.text },
  genderTextOn: { color: colors.white },
  row: { flexDirection: 'row', gap: 10 },
  input: {
    height: 52,
    paddingHorizontal: 15,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    fontFamily: fonts.medium,
    fontSize: 15,
    color: colors.text,
  },
  other: { marginTop: 12 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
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
  footer: { paddingHorizontal: 17, paddingTop: 8, backgroundColor: colors.background },
});
