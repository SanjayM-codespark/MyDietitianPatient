import { ImageSourcePropType } from 'react-native';
import { IconName } from '../components/Icon';

export type Dietitian = {
  id: string;
  name: string;
  role: string;
  years: number;
  rating: number;
  reviews: number;
  tags: string[];
  price: number; // RM per consultation
  gender: 'male' | 'female';
  location: string;
  consultations: string; // e.g. "2,500+"
  cancellationRate: number; // %
  /** full specialty list shown on the details screen */
  specialties: string[];
  about: string;
  /** square headshot — booking summaries */
  avatar: ImageSourcePropType;
  /** large cut-out for the details hero (falls back to portrait) */
  hero?: ImageSourcePropType;
  /** landscape photo — Home carousel */
  photo: ImageSourcePropType;
  /** portrait photo — lists (All Dietitians, Favorites) */
  portrait: ImageSourcePropType;
  clinic?: string;
  languages?: string[];
  education?: string;
  mohLicenseNo?: string;
};

export type Specialty = {
  id: string;
  label: string;
  icon: IconName;
  /** the "Area of Expertise" value this tile filters by */
  expertise: string;
};

/** Placeholder photo for dietitians without one. */
export const DIETITIAN_PLACEHOLDER = require('../assets/images/dietitians/placeholder.png');

/** "Area of Expertise" chips in the Filter Dietitians sheet. */
// Defaults until GET /options answers (DietitiansContext swaps in the live list).
export const EXPERTISE = [
  'Weight Loss',
  'Diabetes',
  'Renal Care',
  'Sports Nutrition',
  'Paediatrics',
  'PCOS',
  'Cardiac Nutrition',
  'Clinical Nutrition',
];

export const PRICE_MIN = 50;
export const PRICE_MAX = 300;
export const PRICE_STEP = 10;

export type ExperienceId = 'any' | '1-3' | '3-5' | '5-10' | '10+';
export const EXPERIENCE_OPTIONS: { id: ExperienceId; label: string; min: number; max: number }[] = [
  { id: 'any', label: 'Any Experience', min: 0, max: Infinity },
  { id: '1-3', label: '1-3 Years', min: 1, max: 3 },
  { id: '3-5', label: '3-5 Years', min: 3, max: 5 },
  { id: '5-10', label: '5-10 Years', min: 5, max: 10 },
  { id: '10+', label: '10+ Years', min: 10, max: Infinity },
];

export type GenderId = 'any' | 'male' | 'female';
// order as in the Figma
export const GENDER_OPTIONS: { id: GenderId; label: string }[] = [
  { id: 'male', label: 'Male' },
  { id: 'any', label: 'Any Gender' },
  { id: 'female', label: 'Female' },
];

export type Filters = {
  expertise: string[];
  maxPrice: number;
  experience: ExperienceId;
  gender: GenderId;
};

export const DEFAULT_FILTERS: Filters = {
  expertise: [],
  maxPrice: PRICE_MAX,
  experience: 'any',
  gender: 'any',
};

/** How many filter groups differ from the defaults (for the filter-icon badge). */
export function activeFilterCount(f: Filters) {
  return (
    (f.expertise.length > 0 ? 1 : 0) +
    (f.maxPrice < PRICE_MAX ? 1 : 0) +
    (f.experience !== 'any' ? 1 : 0) +
    (f.gender !== 'any' ? 1 : 0)
  );
}

/** How many dietitians can be compared against the one being viewed. */
export const MAX_COMPARE = 3;

export const SESSION_MINS = 30;
