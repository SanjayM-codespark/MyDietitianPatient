import React, { createContext, useContext, useMemo, useState } from 'react';

export type Gender = 'male' | 'female' | 'prefer_not_to_say';

export type PatientProfile = {
  contact: string; // mobile number or email used to sign up
  fullName: string;
  dob: string; // MM-DD-YYYY
  gender: Gender | null;
  height: string;
  heightUnit: 'Cm' | 'Ft';
  weight: string;
  weightUnit: 'Kg' | 'Lb';
  conditions: string[];
  otherCondition: string;
  goals: string[];
  foodPreferences: string[];
};

const initialProfile: PatientProfile = {
  contact: '',
  fullName: '',
  dob: '',
  gender: null,
  height: '',
  heightUnit: 'Cm',
  weight: '',
  weightUnit: 'Kg',
  conditions: [],
  otherCondition: '',
  goals: [],
  foodPreferences: [],
};

type Ctx = {
  profile: PatientProfile;
  update: (patch: Partial<PatientProfile>) => void;
  reset: () => void;
};

const OnboardingContext = createContext<Ctx | null>(null);

export function OnboardingProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<PatientProfile>(initialProfile);

  const value = useMemo<Ctx>(
    () => ({
      profile,
      update: patch => setProfile(p => ({ ...p, ...patch })),
      reset: () => setProfile(initialProfile),
    }),
    [profile],
  );

  return (
    <OnboardingContext.Provider value={value}>
      {children}
    </OnboardingContext.Provider>
  );
}

export function useOnboarding() {
  const ctx = useContext(OnboardingContext);
  if (!ctx) {
    throw new Error('useOnboarding must be used inside OnboardingProvider');
  }
  return ctx;
}
