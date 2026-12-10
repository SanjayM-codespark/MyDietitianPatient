import React from 'react';
import MultiSelectStep from '../components/MultiSelectStep';
import { useOnboarding } from '../context/OnboardingContext';
import { FOOD_PREFERENCES } from '../data/onboardingOptions';
import { ScreenProps } from '../navigation/types';
import { useSaveStep } from '../hooks/useSaveStep';

export default function FoodPreferencesScreen({
  navigation,
}: ScreenProps<'FoodPreferences'>) {
  const { profile, update } = useOnboarding();
  const { saving, save } = useSaveStep();

  return (
    <MultiSelectStep
      title="What are your food preferences?"
      subtitle="Select all that apply."
      step={3}
      options={FOOD_PREFERENCES}
      selected={profile.foodPreferences}
      onChange={foodPreferences => update({ foodPreferences })}
      exclusiveIds={['no_preference']}
      onContinue={async () => {
        // complete: true marks the profile done and starts the progress plan
        if (await save({ food_preferences: profile.foodPreferences, complete: true })) {
          navigation.reset({ index: 0, routes: [{ name: 'ProfileCompleted' }] });
        }
      }}
      loading={saving}
    />
  );
}
