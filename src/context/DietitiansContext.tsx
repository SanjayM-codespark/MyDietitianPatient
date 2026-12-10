import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { errorMessage } from '../api/client';
import { toDietitian } from '../api/mappers';
import { ApiDietitian, ApiOptions, getDietitianDetails, getOptions } from '../api/patient';
import { Dietitian, EXPERTISE, PRICE_MAX, PRICE_MIN, PRICE_STEP, SESSION_MINS } from '../data/dietitians';

type Ctx = {
  /** cached dietitian (from any list / details call), or undefined */
  getDietitian: (id: string) => Dietitian | undefined;
  /** caches API dietitians and returns them mapped */
  remember: (list: ApiDietitian[]) => Dietitian[];
  /** GET /dietitians/{id}; refreshes the cache */
  loadDietitian: (id: string) => Promise<Dietitian>;
  /** "Area of Expertise" chips (GET /options) */
  expertise: string[];
  price: { min: number; max: number; step: number };
  sessionMins: number;
};

const DietitiansContext = createContext<Ctx | null>(null);

// Every dietitian the app has seen, keyed by id, so screens that only get an
// id in their params (booking flow, compare, video call) can render at once.
export function DietitiansProvider({ children }: { children: React.ReactNode }) {
  const [cache, setCache] = useState<Record<string, Dietitian>>({});
  const [options, setOptions] = useState<ApiOptions | null>(null);
  const inflight = useRef<Record<string, Promise<Dietitian>>>({});

  useEffect(() => {
    getOptions()
      .then(setOptions)
      .catch(() => {}); // the built-in defaults still work
  }, []);

  const remember = useCallback((list: ApiDietitian[]) => {
    const mapped = list.map(toDietitian);
    if (mapped.length) {
      setCache(prev => {
        const next = { ...prev };
        mapped.forEach(d => (next[d.id] = d));
        return next;
      });
    }
    return mapped;
  }, []);

  const loadDietitian = useCallback(
    (id: string) => {
      if (!inflight.current[id]) {
        inflight.current[id] = getDietitianDetails(id)
          .then(({ dietitian }) => remember([dietitian])[0])
          .finally(() => {
            delete inflight.current[id];
          });
      }
      return inflight.current[id];
    },
    [remember],
  );

  const getDietitian = useCallback((id: string) => cache[id], [cache]);

  const value = useMemo<Ctx>(
    () => ({
      getDietitian,
      remember,
      loadDietitian,
      expertise: options?.expertise?.length ? options.expertise : EXPERTISE,
      price: options?.price ?? { min: PRICE_MIN, max: PRICE_MAX, step: PRICE_STEP },
      sessionMins: options?.session_minutes ?? SESSION_MINS,
    }),
    [getDietitian, remember, loadDietitian, options],
  );

  return <DietitiansContext.Provider value={value}>{children}</DietitiansContext.Provider>;
}

export function useDietitians() {
  const ctx = useContext(DietitiansContext);
  if (!ctx) {
    throw new Error('useDietitians must be used inside DietitiansProvider');
  }
  return ctx;
}

/**
 * A dietitian by id: the cached copy straight away, refreshed from
 * GET /dietitians/{id} (pass refresh=false to only fetch when not cached).
 */
export function useDietitian(id: string | undefined, refresh = true) {
  const { getDietitian, loadDietitian } = useDietitians();
  const cached = id ? getDietitian(id) : undefined;
  const [error, setError] = useState<string | null>(null);
  const hasCached = !!cached;

  useEffect(() => {
    if (!id || (!refresh && hasCached)) {
      return;
    }
    setError(null);
    loadDietitian(id).catch(e => setError(errorMessage(e)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, refresh, loadDietitian]);

  return { dietitian: cached, loading: !cached && !error, error };
}
