import React from 'react';
import MultiSelectStep from '../components/MultiSelectStep';
import { useOnboarding } from '../context/OnboardingContext';
import { HEALTH_GOALS } from '../data/onboardingOptions';
import { ScreenProps } from '../navigation/types';

export default function HealthGoalsScreen({
  navigation,
}: ScreenProps<'HealthGoals'>) {
  const { profile, update } = useOnboarding();

  return (
    <MultiSelectStep
      title="What are your health goals?"
      subtitle="Select all that apply."
      step={2}
      options={HEALTH_GOALS}
      selected={profile.goals}
      onChange={goals => update({ goals })}
      onContinue={() => navigation.navigate('FoodPreferences')}
    />
  );
}
