import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { parseDay, toProgressLog } from '../api/mappers';
import { getProgress, saveProgress } from '../api/patient';
import { ProgressLog, setPlanStart, weekOf } from '../data/progress';
import { useSignedInUserId } from './SessionContext';

type Ctx = {
  /** newest week first */
  logs: ProgressLog[];
  loading: boolean;
  currentWeek: number;
  getLog: (week: number) => ProgressLog | undefined;
  refresh: () => Promise<void>;
  /** POST /progress — saves this week's check-in (replaces it if already logged). */
  saveLog: (entry: Omit<ProgressLog, 'week' | 'loggedAt'>) => Promise<ProgressLog>;
};

const ProgressContext = createContext<Ctx | null>(null);

export function ProgressProvider({ children }: { children: React.ReactNode }) {
  const userId = useSignedInUserId();
  const [logs, setLogs] = useState<ProgressLog[]>([]);
  const [loading, setLoading] = useState(false);
  const [currentWeek, setCurrentWeek] = useState(() => weekOf(new Date()));

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const p = await getProgress();
      if (p.plan_started_on) {
        setPlanStart(parseDay(p.plan_started_on));
      }
      setCurrentWeek(p.current_week || weekOf(new Date()));
      setLogs(p.logs.map(toProgressLog).sort((a, b) => b.week - a.week));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (userId) {
      refresh().catch(() => {});
    } else {
      setLogs([]);
    }
  }, [userId, refresh]);

  const getLog = useCallback((week: number) => logs.find(l => l.week === week), [logs]);

  const saveLog = useCallback(async (entry: Omit<ProgressLog, 'week' | 'loggedAt'>) => {
    const { log } = await saveProgress({
      body_fat: entry.bodyFat,
      waist: entry.waist,
      weight: entry.weight,
      notes: entry.notes,
    });
    const saved = toProgressLog(log);
    setLogs(prev => [saved, ...prev.filter(l => l.week !== saved.week)].sort((a, b) => b.week - a.week));
    return saved;
  }, []);

  const value = useMemo<Ctx>(
    () => ({ logs, loading, currentWeek, getLog, refresh, saveLog }),
    [logs, loading, currentWeek, getLog, refresh, saveLog],
  );

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress() {
  const ctx = useContext(ProgressContext);
  if (!ctx) {
    throw new Error('useProgress must be used inside ProgressProvider');
  }
  return ctx;
}
