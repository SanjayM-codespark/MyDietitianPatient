import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { Booking, BOOKINGS, PaymentMethod, Review } from '../data/bookings';
import { Dietitian, SESSION_MINS } from '../data/dietitians';

export type WalletTxn = {
  id: string;
  title: string;
  subtitle: string;
  date: Date;
  /** RM — positive = money in (refund / top-up), negative = paid out */
  amount: number;
};

type NewBooking = {
  dietitian: Dietitian;
  start: Date;
  area: string;
  notes: string;
  method: PaymentMethod;
};

type Ctx = {
  bookings: Booking[];
  walletBalance: number;
  /** newest first */
  transactions: WalletTxn[];
  getBooking: (id: string) => Booking | undefined;
  /** Is this dietitian already booked at exactly this time? */
  isSlotTaken: (dietitianId: string, start: Date) => boolean;
  /** Creates a confirmed, paid booking (and charges the wallet if used). */
  createBooking: (b: NewBooking) => Booking;
  /** Marks a consultation as completed (e.g. when the video call ends). */
  completeBooking: (id: string) => void;
  /** Saves the patient's feedback for a consultation. */
  submitReview: (id: string, review: Omit<Review, 'submittedAt'>) => void;
};

const BookingsContext = createContext<Ctx | null>(null);

// TODO: from the API.
// The Figma wallet lists money received from patients (copied from the
// dietitian app); for a patient it shows refunds / top-ups (+) and E-Wallet
// payments (−). These two entries add up to the RM 250.00 opening balance —
// the refund matches the declined Kelvin Lim booking on 12 Nov.
const INITIAL_TXNS: WalletTxn[] = [
  {
    id: 't2',
    title: 'Dt. Kelvin Lim',
    subtitle: 'Refund · Video Consultation',
    date: new Date(2026, 10, 12, 11, 5),
    amount: 180,
  },
  {
    id: 't1',
    title: 'Wallet Top-up',
    subtitle: 'FPX (Online Banking)',
    date: new Date(2026, 10, 2, 10, 24),
    amount: 70,
  },
];
const INITIAL_WALLET = INITIAL_TXNS.reduce((sum, t) => sum + t.amount, 0);

function newCode(existing: Booking[]) {
  let code = '';
  do {
    code = `BK${Math.floor(100000 + Math.random() * 900000)}`;
  } while (existing.some(b => b.code === code));
  return code;
}

// Bookings + wallet, shared by the booking flow, My Bookings and Profile.
// TODO: replace with API calls (create booking, payment gateway, wallet).
export function BookingsProvider({ children }: { children: React.ReactNode }) {
  const [bookings, setBookings] = useState<Booking[]>(BOOKINGS);
  const [walletBalance, setWalletBalance] = useState(INITIAL_WALLET);
  const [transactions, setTransactions] = useState<WalletTxn[]>(INITIAL_TXNS);

  const getBooking = useCallback((id: string) => bookings.find(b => b.id === id), [bookings]);

  const isSlotTaken = useCallback(
    (dietitianId: string, start: Date) =>
      bookings.some(
        b =>
          b.dietitianId === dietitianId &&
          (b.status === 'confirmed' || b.status === 'rescheduled') &&
          b.start.getTime() === start.getTime(),
      ),
    [bookings],
  );

  const createBooking = useCallback(
    ({ dietitian, start, area, notes, method }: NewBooking) => {
      const booking: Booking = {
        id: `b${Date.now()}`,
        code: newCode(bookings),
        dietitianId: dietitian.id,
        dietitianName: dietitian.name,
        dietitianRole: dietitian.role,
        avatar: dietitian.avatar,
        status: 'confirmed',
        start,
        durationMins: SESSION_MINS,
        amount: dietitian.price,
        payment: 'paid',
        method,
        area,
        notes: notes.trim() || undefined,
        bookedAt: new Date(),
      };
      setBookings(prev => [booking, ...prev]);
      if (method === 'wallet') {
        setWalletBalance(w => w - dietitian.price);
        setTransactions(prev => [
          {
            id: `t${Date.now()}`,
            title: dietitian.name,
            subtitle: 'Video Consultation',
            date: new Date(),
            amount: -dietitian.price,
          },
          ...prev,
        ]);
      }
      return booking;
    },
    [bookings],
  );

  const completeBooking = useCallback((id: string) => {
    setBookings(prev => prev.map(b => (b.id === id ? { ...b, status: 'completed' } : b)));
  }, []);

  const submitReview = useCallback((id: string, review: Omit<Review, 'submittedAt'>) => {
    setBookings(prev =>
      prev.map(b => (b.id === id ? { ...b, review: { ...review, submittedAt: new Date() } } : b)),
    );
  }, []);

  const value = useMemo<Ctx>(
    () => ({
      bookings,
      walletBalance,
      transactions,
      getBooking,
      isSlotTaken,
      createBooking,
      completeBooking,
      submitReview,
    }),
    [bookings, walletBalance, transactions, getBooking, isSlotTaken, createBooking, completeBooking, submitReview],
  );

  return <BookingsContext.Provider value={value}>{children}</BookingsContext.Provider>;
}

export function useBookings() {
  const ctx = useContext(BookingsContext);
  if (!ctx) {
    throw new Error('useBookings must be used inside BookingsProvider');
  }
  return ctx;
}
