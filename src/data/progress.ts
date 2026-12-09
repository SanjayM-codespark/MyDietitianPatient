// Weekly progress check-ins.
// Weeks are counted from the start of the patient's plan; the Figma's ranges
// (14–20 Oct, 21–27 Oct, 28 Oct–3 Nov) give a start date of Wed 14 Oct 2026.
// TODO: plan start date + logs come from the API.

export const PLAN_START = new Date(2026, 9, 14);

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
const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

/** Plan week (1-based) that a date falls in. */
export function weekOf(date: Date) {
  const days = Math.floor((startOfDay(date).getTime() - PLAN_START.getTime()) / DAY);
  return Math.max(1, Math.floor(days / 7) + 1);
}

export function weekRange(week: number) {
  const start = new Date(PLAN_START.getFullYear(), PLAN_START.getMonth(), PLAN_START.getDate() + (week - 1) * 7);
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

export const INITIAL_LOGS: ProgressLog[] = [
  {
    week: 3,
    loggedAt: new Date(2026, 10, 2, 9, 15),
    bodyFat: 27.2,
    waist: 84,
    weight: 70.5,
    notes: 'I followed the meal plan and exercised 4 days this week.',
  },
  { week: 2, loggedAt: new Date(2026, 9, 27, 8, 40), bodyFat: 27.9, waist: 85, weight: 71.2 },
  {
    week: 1,
    loggedAt: new Date(2026, 9, 20, 19, 5),
    bodyFat: 28.5,
    waist: 86,
    weight: 72,
    notes: 'First week — cut down on sugary drinks.',
  },
];
