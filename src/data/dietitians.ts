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
};

// Mock data from the Figma — replace with the API later.
// Only Kelvin Lim's details screen exists in the Figma; location, stats and
// "about" for the others are placeholders in the same style.
// Photos are placeholders cropped from the design; swap for real exports.
// Note: the Figma shows Kelvin Lim at RM 165 on "All Dietitians" but RM 180 on
// Home and in his booking — one price is used everywhere (RM 180).
export const DIETITIANS: Dietitian[] = [
  {
    id: 'aishah-razak',
    name: 'Dt. Aishah Razak',
    role: 'Clinical Dietitian',
    years: 8,
    rating: 4.9,
    reviews: 256,
    tags: ['Weight Loss', 'Diabetes'],
    price: 150,
    gender: 'female',
    location: 'Kuala Lumpur, Malaysia',
    consultations: '3,200+',
    cancellationRate: 1,
    specialties: ['Weight Loss', 'Diabetes', 'PCOS'],
    about:
      'Dt. Aishah Razak is a clinical dietitian focused on weight management and diabetes care. She builds practical, culturally familiar meal plans that help clients reach healthy, lasting results.',
    avatar: require('../assets/images/dietitians/portrait/aishah_razak.png'),
    photo: require('../assets/images/dietitians/aishah_razak.png'),
    portrait: require('../assets/images/dietitians/portrait/aishah_razak.png'),
  },
  {
    id: 'kelvin-lim',
    name: 'Dt. Kelvin Lim',
    role: 'Sports Nutrition',
    years: 6,
    rating: 4.8,
    reviews: 198,
    tags: ['Sports', 'Muscle Gain'],
    price: 180,
    gender: 'male',
    location: 'Petaling Jaya, Malaysia',
    consultations: '2,500+',
    cancellationRate: 2,
    specialties: ['Sports', 'Muscle Gain', 'Weight Management'],
    about:
      'Dt. Kelvin Lim is an experienced sports nutritionist specialising in performance nutrition, muscle gain and active lifestyle plans. He helps clients achieve better fitness, strength and overall well-being.',
    avatar: require('../assets/images/dietitians/avatar_kelvin_lim.png'),
    hero: require('../assets/images/dietitians/hero/kelvin_lim.png'),
    photo: require('../assets/images/dietitians/kelvin_lim.png'),
    portrait: require('../assets/images/dietitians/portrait/kelvin_lim.png'),
  },
  {
    id: 'nur-farhana',
    name: 'Dt. Nur Farhana',
    role: 'Renal Dietitian',
    years: 10,
    rating: 4.9,
    reviews: 312,
    tags: ['Renal Care', 'Hypertension'],
    price: 180,
    gender: 'female',
    location: 'Shah Alam, Malaysia',
    consultations: '4,100+',
    cancellationRate: 1,
    specialties: ['Renal Care', 'Hypertension', 'Heart Health'],
    about:
      'Dt. Nur Farhana is a renal dietitian with over a decade of experience supporting kidney health and blood-pressure control through carefully balanced, easy-to-follow diets.',
    avatar: require('../assets/images/dietitians/portrait/nur_farhana.png'),
    photo: require('../assets/images/dietitians/nur_farhana.png'),
    portrait: require('../assets/images/dietitians/portrait/nur_farhana.png'),
  },
  {
    id: 'arif-iskandar',
    name: 'Dt. Arif Iskandar',
    role: 'Diabetes Dietitian',
    years: 7,
    rating: 4.8,
    reviews: 204,
    tags: ['Diabetes', 'Weight Loss'],
    price: 150,
    gender: 'male',
    location: 'Johor Bahru, Malaysia',
    consultations: '2,800+',
    cancellationRate: 3,
    specialties: ['Diabetes', 'Weight Loss', 'General Diet'],
    about:
      'Dt. Arif Iskandar helps people living with diabetes manage blood sugar through smart food choices, portion control and sustainable weight loss.',
    avatar: require('../assets/images/dietitians/portrait/arif_iskandar.png'),
    photo: require('../assets/images/dietitians/arif_iskandar.png'),
    portrait: require('../assets/images/dietitians/portrait/arif_iskandar.png'),
  },
];

export type Specialty = {
  id: string;
  label: string;
  icon: IconName;
  /** the "Area of Expertise" value this tile filters by */
  expertise: string;
};

export const SPECIALTIES: Specialty[] = [
  { id: 'weight-loss', label: 'Weight\nLoss', icon: 'weightLoss', expertise: 'Weight Loss' },
  { id: 'diabetes', label: 'Diabetes', icon: 'diabetesDrop', expertise: 'Diabetes' },
  { id: 'renal', label: 'Renal\nCare', icon: 'kidneys', expertise: 'Renal Care' },
  { id: 'sports', label: 'Sports\nNutrition', icon: 'dumbbell', expertise: 'Sports' },
];

/** "Area of Expertise" chips in the Filter Dietitians sheet. */
export const EXPERTISE = [
  'Weight Loss',
  'Diabetes',
  'Renal Care',
  'Sports',
  'PCOS',
  'Heart Health',
  'Child Nutrition',
  'General Diet',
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

export function matchesFilters(d: Dietitian, f: Filters) {
  const exp = EXPERIENCE_OPTIONS.find(o => o.id === f.experience)!;
  return (
    (f.expertise.length === 0 || d.tags.some(t => f.expertise.includes(t))) &&
    d.price <= f.maxPrice &&
    d.years >= exp.min &&
    d.years <= exp.max &&
    (f.gender === 'any' || d.gender === f.gender)
  );
}

/** Case-insensitive match on name, role and tags. */
export function matchesSearch(d: Dietitian, query: string) {
  const q = query.trim().toLowerCase();
  if (!q) {
    return true;
  }
  return [d.name, d.role, ...d.tags].some(field => field.toLowerCase().includes(q));
}

/** How many dietitians can be compared against the one being viewed. */
export const MAX_COMPARE = 3;

export const getDietitian = (id: string) => DIETITIANS.find(d => d.id === id);

/** Consultation slots offered each day (24h "HH:MM"). */
export const DAILY_SLOTS = ['09:00', '10:30', '12:00', '15:30', '18:00', '20:30'];
export const SESSION_MINS = 30;
