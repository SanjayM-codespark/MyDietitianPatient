import React from 'react';
import MultiSelectStep from '../components/MultiSelectStep';
import { useOnboarding } from '../context/OnboardingContext';
import { FOOD_PREFERENCES } from '../data/onboardingOptions';
import { ScreenProps } from '../navigation/types';

export default function FoodPreferencesScreen({
  navigation,
}: ScreenProps<'FoodPreferences'>) {
  const { profile, update } = useOnboarding();

  return (
    <MultiSelectStep
      title="What are your food preferences?"
      subtitle="Select all that apply."
      step={3}
      options={FOOD_PREFERENCES}
      selected={profile.foodPreferences}
      onChange={foodPreferences => update({ foodPreferences })}
      exclusiveIds={['no_preference']}
      onContinue={() => {
        // TODO: POST profile to API
        navigation.reset({ index: 0, routes: [{ name: 'ProfileCompleted' }] });
      }}
    />
  );
}
