export type NotificationKind = 'appointment' | 'document';

export type AppNotification = {
  id: string;
  kind: NotificationKind;
  title: string;
  body: string;
  at: Date;
  read: boolean;
  /** booking to open when tapped */
  bookingId?: string;
};

const MIN = 60 * 1000;

// Mock notifications from the Figma — replace with the API / push.
// Times are relative to app start so "Just now" / "30 min ago" read correctly.
export function initialNotifications(now = new Date()): AppNotification[] {
  const yesterday6pm = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1, 18, 0);
  return [
    {
      id: 'n1',
      kind: 'document',
      title: 'New Diet Plan Received',
      body: 'Dt. Kelvin Lim has shared a personalised meal plan with you.',
      at: new Date(now.getTime() - 20 * 1000),
      read: false,
      bookingId: 'b3',
    },
    {
      id: 'n2',
      kind: 'appointment',
      title: 'Appointment Rescheduled',
      body: 'Your appointment with Dt. Neha Sharma has been rescheduled.',
      at: new Date(now.getTime() - 30 * MIN),
      read: true,
      bookingId: 'b2',
    },
    {
      id: 'n3',
      kind: 'appointment',
      title: 'Appointment Confirmed',
      body: 'Your consultation with Dt. Kelvin Lim is confirmed.',
      at: yesterday6pm,
      read: true,
      bookingId: 'b1',
    },
  ];
}

const pad = (n: number) => String(n).padStart(2, '0');
const time = (d: Date) => {
  const h = d.getHours();
  return `${h % 12 || 12}:${pad(d.getMinutes())} ${h < 12 ? 'AM' : 'PM'}`;
};
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

export const isToday = (d: Date, now = new Date()) => startOfDay(d) === startOfDay(now);

/** "Just now", "30 min ago", "3 hrs ago", "Yesterday, 6:00 PM", "02 Dec, 6:00 PM" */
export function formatWhen(d: Date, now = new Date()) {
  const mins = Math.floor((now.getTime() - d.getTime()) / MIN);
  if (isToday(d, now)) {
    if (mins < 1) {
      return 'Just now';
    }
    if (mins < 60) {
      return `${mins} min ago`;
    }
    const hrs = Math.floor(mins / 60);
    return `${hrs} hr${hrs > 1 ? 's' : ''} ago`;
  }
  const days = Math.round((startOfDay(now) - startOfDay(d)) / (24 * 60 * MIN));
  if (days === 1) {
    return `Yesterday, ${time(d)}`;
  }
  return `${pad(d.getDate())} ${MONTHS[d.getMonth()]}, ${time(d)}`;
}
