import React, { useState } from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Option } from '../data/onboardingOptions';
import { colors, fonts, radius, spacing } from '../theme';
import Icon from './Icon';
import OnboardingHeader from './OnboardingHeader';
import OptionCard from './OptionCard';
import PrimaryButton from './PrimaryButton';

type Props = {
  title: string;
  subtitle: string;
  step: number;
  options: Option[];
  selected: string[];
  onChange: (ids: string[]) => void;
  /** Ids that clear every other choice when picked (e.g. "None"). */
  exclusiveIds?: string[];
  /** Shows the "Other (Please specify)" row with a text box. */
  other?: { value: string; onChange: (v: string) => void };
  onContinue: () => void;
  /** saving — spinner on Continue */
  loading?: boolean;
};

export default function MultiSelectStep({
  title,
  subtitle,
  step,
  options,
  selected,
  onChange,
  exclusiveIds = [],
  other,
  onContinue,
  loading = false,
}: Props) {
  const [otherOpen, setOtherOpen] = useState(!!other?.value);

  const toggle = (id: string) => {
    if (selected.includes(id)) {
      onChange(selected.filter(s => s !== id));
    } else if (exclusiveIds.includes(id)) {
      onChange([id]);
      if (other) {
        setOtherOpen(false);
        other.onChange('');
      }
    } else {
      onChange([...selected.filter(s => !exclusiveIds.includes(s)), id]);
    }
  };

  const canContinue = selected.length > 0 || !!other?.value.trim();

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <View style={styles.flex}>
        <OnboardingHeader title={title} subtitle={subtitle} step={step} />
        <KeyboardAwareScrollView
          style={styles.flex}
          bottomOffset={24}
          contentContainerStyle={styles.list}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {options.map(o => (
            <OptionCard
              key={o.id}
              title={o.title}
              description={o.description}
              image={o.image}
              selected={selected.includes(o.id)}
              onPress={() => toggle(o.id)}
            />
          ))}

          {other && (
            <View style={styles.otherCard}>
              <Pressable
                style={styles.otherRow}
                onPress={() => setOtherOpen(v => !v)}
              >
                <Icon name="plusCircle" size={22} color={colors.textSoft} />
                <Text style={styles.otherLabel}>Other (Please specify)</Text>
              </Pressable>
              {otherOpen && (
                <TextInput
                  value={other.value}
                  onChangeText={v => {
                    other.onChange(v);
                    if (v && selected.some(s => exclusiveIds.includes(s))) {
                      onChange(selected.filter(s => !exclusiveIds.includes(s)));
                    }
                  }}
                  placeholder="Add a condition not listed above"
                  placeholderTextColor={colors.placeholder}
                  style={styles.otherInput}
                  returnKeyType="done"
                  autoFocus
                />
              )}
            </View>
          )}
        </KeyboardAwareScrollView>

        <View style={styles.footer}>
          <PrimaryButton
            title="Continue"
            withArrow
            disabled={!canContinue}
            loading={loading}
            onPress={onContinue}
          />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  list: {
    paddingHorizontal: spacing.screen,
    paddingBottom: 24,
    gap: spacing.gap,
  },
  otherCard: {
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  otherRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  otherLabel: { fontFamily: fonts.semiBold, fontSize: 15, color: colors.textSoft },
  otherInput: {
    marginTop: 12,
    marginLeft: 30,
    height: 44,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 12,
    fontFamily: fonts.regular,
    fontSize: 14,
    color: colors.text,
  },
  footer: {
    paddingHorizontal: spacing.screen,
    paddingTop: 8,
    paddingBottom: Platform.OS === 'android' ? 16 : 4,
  },
});
