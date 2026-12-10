import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { toBooking, toWalletTxn } from '../api/mappers';
import * as Api from '../api/patient';
import { Booking, PaymentMethod, Review } from '../data/bookings';
import { useSession, useSignedInUserId } from './SessionContext';

export type WalletTxn = {
  id: string;
  title: string;
  subtitle: string;
  date: Date;
  /** RM — positive = money in (refund / top-up), negative = paid out */
  amount: number;
};

type NewBooking = {
  dietitianId: string;
  /** the slot's `start` from GET /dietitians/{id}/slots (ISO, +08:00) */
  startISO: string;
  area: string;
  notes: string;
  method: PaymentMethod;
};

type Ctx = {
  bookings: Booking[];
  loading: boolean;
  /** GET /bookings (all tabs) */
  refresh: () => Promise<void>;
  getBooking: (id: string) => Booking | undefined;
  /** GET /bookings/{id} — includes shared files and the review */
  loadBooking: (id: string) => Promise<Booking>;
  walletBalance: number;
  /** newest first */
  transactions: WalletTxn[];
  refreshWallet: () => Promise<void>;
  /** POST /wallet/top-up, then confirms it (sandbox) — resolves with the new balance */
  topUp: (amount: number, method: 'fpx' | 'card') => Promise<number>;
  /**
   * POST /bookings, then for FPX / card confirms the payment (POST /pay).
   * Wallet bookings are confirmed (and charged) straight away.
   */
  createBooking: (b: NewBooking) => Promise<Booking>;
  /** POST /bookings/{id}/complete — when the video call ends */
  completeBooking: (id: string) => Promise<void>;
  /** POST /bookings/{id}/review */
  submitReview: (id: string, review: Omit<Review, 'submittedAt'>) => Promise<void>;
  /** POST /bookings/{id}/cancel — paid bookings get a refund request */
  cancelBooking: (id: string, reason: string) => Promise<Booking>;
};

const BookingsContext = createContext<Ctx | null>(null);

// Bookings + wallet, shared by the booking flow, My Bookings and Profile.
export function BookingsProvider({ children }: { children: React.ReactNode }) {
  const userId = useSignedInUserId();
  const { user } = useSession();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(false);
  const [walletBalance, setWalletBalance] = useState(0);
  const [transactions, setTransactions] = useState<WalletTxn[]>([]);

  const upsert = useCallback((b: Booking) => {
    setBookings(prev => (prev.some(x => x.id === b.id) ? prev.map(x => (x.id === b.id ? { ...x, ...b } : x)) : [b, ...prev]));
    return b;
  }, []);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await Api.listBookings();
      // keep details (files, review) already fetched for a booking
      setBookings(prev =>
        data.map(toBooking).map(b => {
          const old = prev.find(x => x.id === b.id);
          return old ? { ...old, ...b, files: b.files ?? old.files, review: b.review ?? old.review } : b;
        }),
      );
    } finally {
      setLoading(false);
    }
  }, []);

  const refreshWallet = useCallback(async () => {
    const w = await Api.getWallet();
    setWalletBalance(Number(w.balance));
    setTransactions(w.transactions.map(toWalletTxn));
  }, []);

  const topUp = useCallback(async (amount: number, method: 'fpx' | 'card') => {
    const { payment } = await Api.topUpWallet(amount, method);
    // TODO: when the gateway is live (sandbox: false), open payment.checkout_url
    // and confirm with the gateway's own reference instead.
    const w = await Api.confirmTopUp(payment.reference, `SANDBOX-${Date.now()}`);
    setWalletBalance(Number(w.balance));
    setTransactions(w.transactions.map(toWalletTxn));
    return Number(w.balance);
  }, []);

  useEffect(() => {
    if (userId) {
      refresh().catch(() => {});
      refreshWallet().catch(() => {});
    } else {
      setBookings([]);
      setTransactions([]);
      setWalletBalance(0);
    }
  }, [userId, refresh, refreshWallet]);

  // the profile carries the balance too — use it until /wallet answers
  const profileBalance = user?.profile.wallet_balance;
  useEffect(() => {
    if (profileBalance != null) {
      setWalletBalance(Number(profileBalance));
    }
  }, [profileBalance]);

  const getBooking = useCallback((id: string) => bookings.find(b => b.id === id), [bookings]);

  const loadBooking = useCallback(
    async (id: string) => upsert(toBooking((await Api.getBookingDetails(id)).booking)),
    [upsert],
  );

  const createBooking = useCallback(
    async ({ dietitianId, startISO, area, notes, method }: NewBooking) => {
      const res = await Api.createBooking({
        dietitian_id: dietitianId,
        start: startISO,
        area,
        notes: notes.trim() || undefined,
        payment_method: method,
        consultation_type: 'video',
      });
      let booking = res.booking;
      if (res.payment) {
        // TODO: when the gateway is live (sandbox: false), open res.payment.checkout_url
        // and confirm with the gateway's own reference instead.
        const paid = await Api.payBooking(booking.id, res.payment.reference, `SANDBOX-${Date.now()}`);
        booking = paid.booking;
      }
      const mapped = upsert(toBooking(booking));
      if (method === 'wallet') {
        refreshWallet().catch(() => {});
      }
      return mapped;
    },
    [upsert, refreshWallet],
  );

  const completeBooking = useCallback(
    async (id: string) => {
      upsert(toBooking((await Api.completeBooking(id)).booking));
    },
    [upsert],
  );

  const submitReview = useCallback(
    async (id: string, review: Omit<Review, 'submittedAt'>) => {
      const res = await Api.reviewBooking(id, review);
      upsert(toBooking(res.booking));
    },
    [upsert],
  );

  const cancelBooking = useCallback(
    async (id: string, reason: string) => {
      const b = upsert(toBooking((await Api.cancelBooking(id, reason)).booking));
      refreshWallet().catch(() => {});
      return b;
    },
    [upsert, refreshWallet],
  );

  const value = useMemo<Ctx>(
    () => ({
      bookings,
      loading,
      refresh,
      getBooking,
      loadBooking,
      walletBalance,
      transactions,
      refreshWallet,
      topUp,
      createBooking,
      completeBooking,
      submitReview,
      cancelBooking,
    }),
    [
      topUp,
      bookings,
      loading,
      refresh,
      getBooking,
      loadBooking,
      walletBalance,
      transactions,
      refreshWallet,
      createBooking,
      completeBooking,
      submitReview,
      cancelBooking,
    ],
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
