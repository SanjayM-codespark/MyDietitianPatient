import { ImageSourcePropType } from 'react-native';

export type BookingStatus = 'confirmed' | 'rescheduled' | 'completed' | 'declined';
export type BookingTab = 'upcoming' | 'completed' | 'cancelled';

export type PaymentMethod = 'fpx' | 'card' | 'wallet';

export type SharedFile = {
  id: string;
  name: string;
  sizeMB: number;
};

export type Review = {
  overall: number; // 1–5
  communication: number;
  professionalism: number;
  usefulness: number;
  comment?: string;
  submittedAt: Date;
};

export type Booking = {
  id: string;
  /** shown to the user, e.g. "BK726491" */
  code: string;
  dietitianId?: string;
  dietitianName: string;
  dietitianRole: string;
  avatar: ImageSourcePropType;
  status: BookingStatus;
  /** consultation start (for rescheduled: the NEW slot) */
  start: Date;
  durationMins: number;
  /** rescheduled only: the original slot */
  previousStart?: Date;
  amount: number; // RM
  payment: 'paid' | 'refunded';
  method?: PaymentMethod;
  area?: string;
  /** the patient's consultation goal, entered while booking */
  notes?: string;
  /** when the booking (and its goal) was submitted */
  bookedAt?: Date;
  /** documents the dietitian shared for this consultation */
  files?: SharedFile[];
  /** the patient's feedback after the consultation */
  review?: Review;
};

export const TAB_FOR_STATUS: Record<BookingStatus, BookingTab> = {
  confirmed: 'upcoming',
  rescheduled: 'upcoming',
  completed: 'completed',
  declined: 'cancelled',
};

const KELVIN = require('../assets/images/dietitians/avatar_kelvin_lim.png');
const NEHA = require('../assets/images/dietitians/avatar_neha_sharma.png');

// Mock bookings — replace with the API.
// The Figma uses "Thu, 04 Nov 2026" everywhere, but 4 Nov 2026 is a Wednesday
// and is already in the past for "Upcoming", so upcoming slots use future
// dates here and every weekday is computed from the real date.
export const BOOKINGS: Booking[] = [
  {
    id: 'b1',
    code: 'BK726491',
    dietitianId: 'kelvin-lim',
    dietitianName: 'Dt. Kelvin Lim',
    dietitianRole: 'Sports Nutrition',
    avatar: KELVIN,
    status: 'confirmed',
    start: new Date(2026, 11, 10, 10, 30),
    durationMins: 30,
    amount: 180,
    payment: 'paid',
  },
  {
    id: 'b2',
    code: 'BK718352',
    dietitianName: 'Dt. Neha Sharma',
    dietitianRole: 'Clinical Nutritionist',
    avatar: NEHA,
    status: 'rescheduled',
    previousStart: new Date(2026, 11, 10, 10, 30),
    start: new Date(2026, 11, 10, 11, 0),
    durationMins: 30,
    amount: 180,
    payment: 'paid',
  },
  {
    id: 'b3',
    code: 'BK704118',
    dietitianName: 'Dt. Kelvin Lim',
    dietitianRole: 'Sports Nutrition',
    avatar: KELVIN,
    status: 'completed',
    start: new Date(2026, 10, 24, 10, 30),
    durationMins: 30,
    amount: 180,
    payment: 'paid',
    notes: 'I would like to improve my eating habits and follow a meal plan that fits my daily routine.',
    bookedAt: new Date(2026, 10, 20, 9, 15),
    files: [
      { id: 'f1', name: 'Personalised Meal Plan.pdf', sizeMB: 2.4 },
      { id: 'f2', name: 'Consultation Preparation.pdf', sizeMB: 2.4 },
    ],
  },
  {
    id: 'b4',
    code: 'BK709963',
    dietitianName: 'Dt. Kelvin Lim',
    dietitianRole: 'Sports Nutrition',
    avatar: KELVIN,
    status: 'declined',
    start: new Date(2026, 10, 12, 10, 30),
    durationMins: 30,
    amount: 180,
    payment: 'refunded',
  },
];

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const pad = (n: number) => String(n).padStart(2, '0');

/** "Thu, 10 Dec 2026" */
export function formatDate(d: Date) {
  return `${DAYS[d.getDay()]}, ${pad(d.getDate())} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

/** "10:30 AM" */
export function formatTime(d: Date) {
  const h = d.getHours();
  return `${h % 12 || 12}:${pad(d.getMinutes())} ${h < 12 ? 'AM' : 'PM'}`;
}

/** "02 Nov 2026" */
export function formatShortDate(d: Date) {
  return `${pad(d.getDate())} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

/** "Thu, 10 Dec 2026, 10:30 AM" */
export const formatDateTime = (d: Date) => `${formatDate(d)}, ${formatTime(d)}`;

/** "RM 180.00" */
export const formatRM = (amount: number) => `RM ${amount.toFixed(2)}`;
