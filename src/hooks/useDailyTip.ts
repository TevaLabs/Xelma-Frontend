import { useEffect, useState } from 'react';
import { educationApi } from '../lib/api-client';
import type { Tip } from '../types/education';

export const DAILY_TIP_CACHE_KEY = 'xelma_daily_tip';

interface DailyTipCache {
  date: string;
  tip: Tip;
}

export interface UseDailyTipResult {
  tip: Tip | null;
  loading: boolean;
}

/** Current UTC day as YYYY-MM-DD; a cached tip expires when this changes. */
function getTodayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

/** Returns today's cached tip, or null if it is missing, expired or corrupt. */
function readCachedTip(): Tip | null {
  const cached = localStorage.getItem(DAILY_TIP_CACHE_KEY);
  if (!cached) return null;

  try {
    const parsed = JSON.parse(cached) as DailyTipCache;
    return parsed.date === getTodayKey() && parsed.tip ? parsed.tip : null;
  } catch {
    return null;
  }
}

/**
 * Loads the daily tip, fetching at most once per UTC day when a tip is
 * available. If the fetch fails or returns nothing, `tip` stays null.
 */
export function useDailyTip(): UseDailyTipResult {
  const [tip, setTip] = useState<Tip | null>(readCachedTip);
  const [loading, setLoading] = useState(tip === null);

  useEffect(() => {
    if (tip !== null) return;

    const today = getTodayKey();
    void educationApi.getTip().then((fetched) => {
      if (fetched) {
        const entry: DailyTipCache = { date: today, tip: fetched };
        localStorage.setItem(DAILY_TIP_CACHE_KEY, JSON.stringify(entry));
        setTip(fetched);
      }
      setLoading(false);
    }).catch(() => {
      setLoading(false);
    });
  }, [tip]);

  return { tip, loading };
}
