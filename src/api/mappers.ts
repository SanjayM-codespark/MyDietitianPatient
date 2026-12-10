import { IconName } from '../components/Icon';
import { WalletTxn } from '../context/BookingsContext';
import { Gender, PatientProfile } from '../context/OnboardingContext';
import { Booking } from '../data/bookings';
import { Dietitian, DIETITIAN_PLACEHOLDER, Specialty } from '../data/dietitians';
import { AppNotification } from '../data/notifications';
import { ProgressLog } from '../data/progress';
import {
  ApiBooking,
  ApiDietitian,
  ApiNotification,
  ApiProgressLog,
  ApiSpecialty,
  ApiTransaction,
  ApiUser,
} from './patient';

/** API image URL → <Image> source, with a placeholder when there is none. */
export const imageFrom = (url: string | null | undefined) => (url ? { uri: url } : DIETITIAN_PLACEHOLDER);

/** "YYYY-MM-DD" → local midnight (new Date() would read it as UTC). */
export function parseDay(day: string) {
  const [y, m, d] = day.split('-').map(Number);
  return new Date(y, m - 1, d);
}

const pad = (n: number) => String(n).padStart(2, '0');

/** Date → "YYYY-MM-DD" in local time. */
export const toDay = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export function toDietitian(d: ApiDietitian): Dietitian {
  return {
    id: d.id,
    name: d.name,
    role: d.role,
    years: d.years,
    rating: d.rating,
    reviews: d.reviews,
    tags: d.tags ?? [],
    specialties: d.specialties ?? d.tags ?? [],
    price: Number(d.price),
    gender: d.gender,
    location: d.location ?? '',
    consultations: d.consultations ?? String(d.consultations_count ?? 0),
    cancellationRate: d.cancellation_rate ?? 0,
    about: d.about ?? '',
    avatar: imageFrom(d.avatar_url ?? d.photo_url),
    photo: imageFrom(d.photo_url ?? d.avatar_url),
    portrait: imageFrom(d.photo_url ?? d.avatar_url),
    clinic: d.clinic ?? undefined,
    languages: d.languages,
    education: d.education ?? undefined,
    mohLicenseNo: d.moh_license_no ?? undefined,
  };
}

// API icon keys → the app's own specialty icons
const SPECIALTY_ICONS: Record<string, IconName> = {
  scale: 'weightLoss',
  weight: 'weightLoss',
  droplet: 'diabetesDrop',
  drop: 'diabetesDrop',
  kidney: 'kidneys',
  kidneys: 'kidneys',
  dumbbell: 'dumbbell',
  sports: 'dumbbell',
  female: 'female',
  male: 'male',
  heart: 'heart',
};

function specialtyIcon(s: ApiSpecialty): IconName {
  if (SPECIALTY_ICONS[s.icon]) {
    return SPECIALTY_ICONS[s.icon];
  }
  const name = s.name.toLowerCase();
  if (name.includes('weight')) {
    return 'weightLoss';
  }
  if (name.includes('diabet')) {
    return 'diabetesDrop';
  }
  if (name.includes('renal') || name.includes('kidney')) {
    return 'kidneys';
  }
  if (name.includes('sport')) {
    return 'dumbbell';
  }
  return 'heart';
}

export const toSpecialty = (s: ApiSpecialty): Specialty => ({
  id: s.id,
  label: s.name,
  icon: specialtyIcon(s),
  expertise: s.name,
});

export function toBooking(b: ApiBooking): Booking {
  return {
    id: b.id,
    code: b.code,
    dietitianId: b.dietitian_id,
    dietitianName: b.dietitian_name,
    dietitianRole: b.dietitian_role,
    avatar: imageFrom(b.dietitian_avatar_url),
    status: b.status,
    tab: b.tab,
    start: new Date(b.start),
    previousStart: b.previous_start ? new Date(b.previous_start) : undefined,
    durationMins: b.duration_mins,
    amount: Number(b.amount),
    payment: b.payment,
    method: b.method ?? undefined,
    area: b.area ?? undefined,
    notes: b.notes ?? undefined,
    bookedAt: b.booked_at ? new Date(b.booked_at) : undefined,
    files: b.files?.map(f => ({
      id: f.id,
      name: f.name,
      sizeMB: f.size_mb,
      mime: f.mime,
      downloadPath: f.download_path,
    })),
    review: b.review
      ? {
          overall: b.review.overall,
          communication: b.review.communication,
          professionalism: b.review.professionalism,
          usefulness: b.review.usefulness,
          comment: b.review.comment ?? undefined,
          submittedAt: new Date(b.review.submitted_at),
        }
      : undefined,
    canCancel: b.can_cancel,
    canReview: b.can_review,
    refund: b.refund ? { amount: Number(b.refund.amount), status: b.refund.status } : undefined,
    cancelReason: b.cancel_reason ?? undefined,
  };
}

export const toWalletTxn = (t: ApiTransaction): WalletTxn => ({
  id: t.id,
  title: t.title,
  subtitle: t.subtitle,
  date: new Date(t.date),
  amount: Number(t.amount),
});

export const toProgressLog = (l: ApiProgressLog): ProgressLog => ({
  week: l.week,
  loggedAt: new Date(l.logged_at),
  bodyFat: Number(l.body_fat),
  waist: Number(l.waist),
  weight: Number(l.weight),
  notes: l.notes ?? undefined,
});

export const toNotification = (n: ApiNotification): AppNotification => ({
  id: n.id,
  kind: n.kind === 'document' ? 'document' : 'appointment',
  title: n.title,
  body: n.body,
  at: new Date(n.at),
  read: n.read,
  bookingId: n.booking_id ?? undefined,
});

/** "YYYY-MM-DD" (API) → "MM-DD-YYYY" (the onboarding form). */
const dobToForm = (dob: string | null) => {
  const m = dob ? /^(\d{4})-(\d{2})-(\d{2})$/.exec(dob) : null;
  return m ? `${m[2]}-${m[3]}-${m[1]}` : '';
};

/** "MM-DD-YYYY" (the onboarding form) → "YYYY-MM-DD" (API). */
export const dobToApi = (dob: string) => {
  const m = /^(\d{2})-(\d{2})-(\d{4})$/.exec(dob);
  return m ? `${m[3]}-${m[1]}-${m[2]}` : undefined;
};

/** Signed-in user → the onboarding form, so returning users see their answers. */
export function profileFromUser(u: ApiUser): Partial<PatientProfile> {
  const p = u.profile;
  return {
    contact: u.email ?? u.phone ?? '',
    fullName: u.name ?? '',
    dob: dobToForm(p.date_of_birth),
    gender: (p.gender as Gender | null) ?? null,
    height: p.height_cm != null ? String(p.height_cm) : '',
    heightUnit: 'Cm',
    weight: p.weight_kg != null ? String(p.weight_kg) : '',
    weightUnit: 'Kg',
    conditions: p.conditions ?? [],
    otherCondition: p.other_condition ?? '',
    goals: p.goals ?? [],
    foodPreferences: p.food_preferences ?? [],
  };
}
