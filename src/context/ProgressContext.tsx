import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { INITIAL_LOGS, ProgressLog, weekOf } from '../data/progress';

type Ctx = {
  /** newest week first */
  logs: ProgressLog[];
  currentWeek: number;
  getLog: (week: number) => ProgressLog | undefined;
  /** Saves this week's check-in (replaces it if already logged). */
  saveLog: (entry: Omit<ProgressLog, 'week' | 'loggedAt'>) => ProgressLog;
};

const ProgressContext = createContext<Ctx | null>(null);

// TODO: persist / sync with the API.
export function ProgressProvider({ children }: { children: React.ReactNode }) {
  const [logs, setLogs] = useState<ProgressLog[]>(INITIAL_LOGS);
  const currentWeek = weekOf(new Date());

  const getLog = useCallback((week: number) => logs.find(l => l.week === week), [logs]);

  const saveLog = useCallback(
    (entry: Omit<ProgressLog, 'week' | 'loggedAt'>) => {
      const log: ProgressLog = { ...entry, week: weekOf(new Date()), loggedAt: new Date() };
      setLogs(prev => [log, ...prev.filter(l => l.week !== log.week)].sort((a, b) => b.week - a.week));
      return log;
    },
    [],
  );

  const value = useMemo<Ctx>(
    () => ({ logs, currentWeek, getLog, saveLog }),
    [logs, currentWeek, getLog, saveLog],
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
