import React from 'react';
import MultiSelectStep from '../components/MultiSelectStep';
import { useOnboarding } from '../context/OnboardingContext';
import { HEALTH_CONDITIONS } from '../data/onboardingOptions';
import { ScreenProps } from '../navigation/types';

export default function AboutYouScreen({ navigation }: ScreenProps<'AboutYou'>) {
  const { profile, update } = useOnboarding();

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
      onContinue={() => navigation.navigate('HealthGoals')}
    />
  );
}
