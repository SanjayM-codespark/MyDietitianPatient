import React, { useState } from 'react';
import {
  Keyboard,
  LayoutAnimation,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  KeyboardAwareScrollView,
  KeyboardToolbar,
} from 'react-native-keyboard-controller';
import { SafeAreaView } from 'react-native-safe-area-context';
import DatePickerSheet from '../components/DatePickerSheet';
import Icon, { IconName } from '../components/Icon';
import InputField from '../components/InputField';
import OnboardingHeader from '../components/OnboardingHeader';
import PrimaryButton from '../components/PrimaryButton';
import { Gender, useOnboarding } from '../context/OnboardingContext';
import { dobToApi } from '../api/mappers';
import { ScreenProps } from '../navigation/types';
import { useSaveStep } from '../hooks/useSaveStep';
import { colors, fonts, radius, spacing } from '../theme';

const GENDERS: { id: Gender; label: string; icon: IconName }[] = [
  { id: 'male', label: 'Male', icon: 'male' },
  { id: 'female', label: 'Female', icon: 'female' },
  { id: 'prefer_not_to_say', label: 'Prefer not to say', icon: 'xSquare' },
];

const pad = (n: number) => String(n).padStart(2, '0');

/** Date → "MM-DD-YYYY" (the format shown in the Figma). */
const formatDob = (d: Date) =>
  `${pad(d.getMonth() + 1)}-${pad(d.getDate())}-${d.getFullYear()}`;

/** "MM-DD-YYYY" → Date, or null. */
function parseDob(dob: string) {
  const m = /^(\d{2})-(\d{2})-(\d{4})$/.exec(dob);
  return m ? new Date(Number(m[3]), Number(m[1]) - 1, Number(m[2])) : null;
}

const MIN_AGE = 5;

export default function BasicDetailsScreen({
  navigation,
}: ScreenProps<'BasicDetails'>) {
  const { profile, update } = useOnboarding();
  const { saving, save } = useSaveStep();
  const [genderOpen, setGenderOpen] = useState(false);
  const [dobOpen, setDobOpen] = useState(false);

  const today = new Date();
  const maxDob = new Date(today.getFullYear() - MIN_AGE, today.getMonth(), today.getDate());

  const toggleGender = () => {
    Keyboard.dismiss();
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setGenderOpen(o => !o);
  };

  const pickGender = (g: Gender) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    update({ gender: g });
    setGenderOpen(false);
  };

  const selectedGender = GENDERS.find(g => g.id === profile.gender);

  const canContinue =
    profile.fullName.trim().length > 1 &&
    !!parseDob(profile.dob) &&
    !!profile.gender &&
    Number(profile.height) > 0 &&
    Number(profile.weight) > 0;

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <View style={styles.flex}>
        <OnboardingHeader
          title="Basic Details"
          subtitle="Tell us a bit about yourself."
        />
        {/* Focused inputs scroll above the keyboard; header and footer stay put. */}
        <KeyboardAwareScrollView
          style={styles.flex}
          contentContainerStyle={styles.form}
          keyboardShouldPersistTaps="handled"
          bottomOffset={24}
          showsVerticalScrollIndicator={false}
        >
          <InputField
            icon="user"
            placeholder="Full Name"
            value={profile.fullName}
            onChangeText={v => update({ fullName: v })}
            autoCapitalize="words"
            textContentType="name"
            returnKeyType="done"
          />
          <InputField
            icon="calendar"
            placeholder="MM-DD-YYYY"
            value={profile.dob}
            onPress={() => {
              Keyboard.dismiss();
              setDobOpen(true);
            }}
          />

          {/* Gender dropdown expands inline, as in the Figma */}
          <View style={[styles.select, (genderOpen || selectedGender) && styles.selectActive]}>
            <Pressable style={styles.selectHead} onPress={toggleGender}>
              <Icon
                name={genderOpen || !selectedGender ? 'gender' : selectedGender.icon}
                color={selectedGender && !genderOpen ? colors.textBody : colors.placeholder}
              />
              <Text
                style={[
                  styles.selectText,
                  (!selectedGender || genderOpen) && styles.placeholder,
                ]}
              >
                {genderOpen || !selectedGender ? 'Gender' : selectedGender.label}
              </Text>
              <Icon
                name={genderOpen ? 'chevronUp' : 'chevronDown'}
                size={20}
                strokeWidth={2.2}
                color={colors.text}
              />
            </Pressable>
            {genderOpen &&
              GENDERS.map(g => (
                <Pressable key={g.id} style={styles.option} onPress={() => pickGender(g.id)}>
                  <Icon name={g.icon} color={colors.textBody} />
                  <Text
                    style={[
                      styles.optionText,
                      profile.gender === g.id && styles.optionTextActive,
                    ]}
                  >
                    {g.label}
                  </Text>
                </Pressable>
              ))}
          </View>

          <InputField
            icon="height"
            placeholder="Height"
            value={profile.height}
            onChangeText={v => update({ height: v.replace(/[^0-9.]/g, '') })}
            keyboardType="decimal-pad"
            maxLength={5}
            unit={profile.heightUnit}
            onUnitPress={() =>
              update({ heightUnit: profile.heightUnit === 'Cm' ? 'Ft' : 'Cm' })
            }
          />
          <InputField
            icon="weight"
            placeholder="Weight"
            value={profile.weight}
            onChangeText={v => update({ weight: v.replace(/[^0-9.]/g, '') })}
            keyboardType="decimal-pad"
            maxLength={5}
            unit={profile.weightUnit}
            onUnitPress={() =>
              update({ weightUnit: profile.weightUnit === 'Kg' ? 'Lb' : 'Kg' })
            }
          />
        </KeyboardAwareScrollView>

        <View style={styles.footer}>
          <PrimaryButton
            title="Continue"
            withArrow
            disabled={!canContinue}
            loading={saving}
            onPress={async () => {
              const saved = await save({
                full_name: profile.fullName.trim(),
                date_of_birth: dobToApi(profile.dob),
                gender: profile.gender ?? undefined,
              });
              if (saved) {
                navigation.navigate('AboutYou');
              }
            }}
          />
        </View>
      </View>

      {/* Done / prev / next bar — number pads have no return key on iOS */}
      <KeyboardToolbar theme={toolbarTheme} />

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
    </SafeAreaView>
  );
}

const toolbarTheme = {
  light: {
    primary: colors.primary,
    disabled: colors.placeholder,
    background: colors.surface,
    ripple: colors.track,
  },
  dark: {
    primary: colors.lime,
    disabled: colors.textMuted,
    background: '#1C1C1E',
    ripple: '#333333',
  },
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  form: {
    paddingHorizontal: spacing.screen,
    paddingTop: 12,
    paddingBottom: 24,
    gap: spacing.gap,
  },
  select: {
    borderRadius: radius.input,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: 15,
    paddingBottom: 4,
  },
  selectActive: { borderColor: colors.borderStrong },
  selectHead: {
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  selectText: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: 15,
    color: colors.text,
  },
  placeholder: { color: colors.placeholder },
  option: {
    height: 40,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  optionText: { fontFamily: fonts.medium, fontSize: 15, color: colors.text },
  optionTextActive: { fontFamily: fonts.bold },
  footer: {
    paddingHorizontal: spacing.screen,
    paddingTop: 8,
    paddingBottom: Platform.OS === 'android' ? 16 : 4,
  },
});
