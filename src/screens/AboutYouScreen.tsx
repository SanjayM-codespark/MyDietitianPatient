import React from 'react';
import MultiSelectStep from '../components/MultiSelectStep';
import { useOnboarding } from '../context/OnboardingContext';
import { HEALTH_CONDITIONS } from '../data/onboardingOptions';
import { ScreenProps } from '../navigation/types';
import { useSaveStep } from '../hooks/useSaveStep';

export default function AboutYouScreen({ navigation }: ScreenProps<'AboutYou'>) {
  const { profile, update } = useOnboarding();
  const { saving, save } = useSaveStep();

  // height / weight are entered on Basic Details but saved with this step (as in the API)
  const onContinue = async () => {
    const saved = await save({
      height: Number(profile.height),
      height_unit: profile.heightUnit === 'Ft' ? 'ft' : 'cm',
      weight: Number(profile.weight),
      weight_unit: profile.weightUnit === 'Lb' ? 'lb' : 'kg',
      conditions: profile.conditions,
      other_condition: profile.otherCondition.trim() || null,
    });
    if (saved) {
      navigation.navigate('HealthGoals');
    }
  };

  return (
    <MultiSelectStep
      title="Tell us About You"
      subtitle="Help us personalize your experience."
      step={1}
      options={HEALTH_CONDITIONS}
      selected={profile.conditions}
      onChange={conditions => update({ conditions })}
      exclusiveIds={['none']}
      other={{
        value: profile.otherCondition,
        onChange: otherCondition => update({ otherCondition }),
      }}
      onContinue={onContinue}
      loading={saving}
    />
  );
}
