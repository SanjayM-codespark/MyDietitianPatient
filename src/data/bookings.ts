import { ImageSourcePropType } from 'react-native';

/** pending = booked but the FPX / card payment isn't confirmed yet */
export type BookingStatus = 'pending' | 'confirmed' | 'rescheduled' | 'completed' | 'declined';
export type BookingTab = 'upcoming' | 'completed' | 'cancelled';

export type PaymentMethod = 'fpx' | 'card' | 'wallet';

export type SharedFile = {
  id: string;
  name: string;
  sizeMB: number;
  mime?: string;
  /** API path (relative to the patient API) that streams the file */
  downloadPath?: string;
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
  payment: 'paid' | 'unpaid' | 'refunded';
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
  tab: BookingTab;
  canCancel: boolean;
  canReview: boolean;
  /** set once the patient cancels a paid booking */
  refund?: { amount: number; status: string };
  cancelReason?: string;
};

export const TAB_FOR_STATUS: Record<BookingStatus, BookingTab> = {
  pending: 'upcoming',
  confirmed: 'upcoming',
  rescheduled: 'upcoming',
  completed: 'completed',
  declined: 'cancelled',
};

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
