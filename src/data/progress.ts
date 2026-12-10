// Weekly progress check-ins.
// Weeks are counted from the start of the patient's plan (profile
// plan_started_on, set by GET /progress); until it loads, today is week 1.

let planStart = startOfDay(new Date());

export function setPlanStart(date: Date) {
  planStart = startOfDay(date);
}

export type ProgressLog = {
  week: number;
  loggedAt: Date;
  bodyFat: number; // %
  waist: number; // cm
  weight: number; // kg
  notes?: string;
};

const DAY = 24 * 60 * 60 * 1000;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const pad = (n: number) => String(n).padStart(2, '0');
function startOfDay(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

/** Plan week (1-based) that a date falls in. */
export function weekOf(date: Date) {
  const days = Math.floor((startOfDay(date).getTime() - planStart.getTime()) / DAY);
  return Math.max(1, Math.floor(days / 7) + 1);
}

export function weekRange(week: number) {
  const start = new Date(planStart.getFullYear(), planStart.getMonth(), planStart.getDate() + (week - 1) * 7);
  const end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 6);
  return { start, end };
}

/** "28 Oct – 03 Nov" */
export function formatWeekRange(week: number) {
  const { start, end } = weekRange(week);
  const s = `${pad(start.getDate())} ${MONTHS[start.getMonth()]}`;
  const e = `${pad(end.getDate())} ${MONTHS[end.getMonth()]}`;
  return `${s} – ${e}`;
}

/** "2 Nov 2026" */
export const formatLogDate = (d: Date) => `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;

/** "27.2%" / "84 cm" */
export const formatMeasure = (value: number, unit: string) =>
  unit === '%' ? `${value}%` : `${value} ${unit}`;

// Sensible input limits for validation.
export const LIMITS = {
  bodyFat: { min: 2, max: 70, unit: '%' },
  waist: { min: 40, max: 200, unit: 'cm' },
  weight: { min: 20, max: 300, unit: 'kg' },
} as const;
