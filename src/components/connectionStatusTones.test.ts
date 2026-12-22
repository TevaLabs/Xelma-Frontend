import { describe, expect, it } from 'vitest';
import {
  DEFAULT_STATUS_TONE,
  STATUS_TONES,
} from './connectionStatusTones';

describe('connectionStatusTones', () => {
  it.each([
    ['connected', 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300', 'bg-emerald-400'],
    ['connecting', 'border-sky-500/30 bg-sky-500/10 text-sky-300', 'bg-sky-400 animate-pulse'],
    ['reconnecting', 'border-amber-500/30 bg-amber-500/10 text-amber-300', 'bg-amber-400 animate-pulse'],
    ['disconnected', 'border-rose-500/30 bg-rose-500/10 text-rose-300', 'bg-rose-500'],
  ] as const)('%s maps to its expected chip and dot tones', (status, chip, dot) => {
    expect(STATUS_TONES[status]).toEqual({ chip, dot });
  });

  it('pulses only while connecting or reconnecting', () => {
    for (const status of ['connected', 'disconnected'] as const) {
      expect(STATUS_TONES[status].dot).not.toContain('animate-pulse');
    }

    for (const status of ['connecting', 'reconnecting'] as const) {
      expect(STATUS_TONES[status].dot).toContain('animate-pulse');
    }
  });

  it('uses the disconnected tone as the safe fallback', () => {
    expect(DEFAULT_STATUS_TONE).toBe(STATUS_TONES.disconnected);
  });

  it('keeps the fallback available for unknown or missing runtime statuses', () => {
    const lookupTone = (status: string | undefined) =>
      STATUS_TONES[status as keyof typeof STATUS_TONES] ?? DEFAULT_STATUS_TONE;

    expect(lookupTone('unexpected-status')).toBe(STATUS_TONES.disconnected);
    expect(lookupTone(undefined)).toBe(STATUS_TONES.disconnected);
  });
});
