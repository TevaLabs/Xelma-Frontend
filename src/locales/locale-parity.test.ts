import { describe, expect, it } from 'vitest';
import en from './en';
import es from './es';

/**
 * Keys that are intentionally present on one side only. Anything not listed
 * here must exist in both catalogs, or this test fails CI on drift.
 */
const ALLOWED_ONLY_IN_EN = new Set<string>(['testFallback']);
const ALLOWED_ONLY_IN_ES = new Set<string>([]);

function collectKeyPaths(value: unknown, prefix = ''): string[] {
  if (typeof value !== 'object' || value === null) {
    return [prefix];
  }

  return Object.entries(value as Record<string, unknown>).flatMap(([key, child]) =>
    collectKeyPaths(child, prefix ? `${prefix}.${key}` : key)
  );
}

describe('locale key parity', () => {
  it('has no keys that exist only on one side, outside the allowlist', () => {
    const enKeys = new Set(collectKeyPaths(en));
    const esKeys = new Set(collectKeyPaths(es));

    const onlyInEn = [...enKeys].filter((key) => !esKeys.has(key) && !ALLOWED_ONLY_IN_EN.has(key));
    const onlyInEs = [...esKeys].filter((key) => !enKeys.has(key) && !ALLOWED_ONLY_IN_ES.has(key));

    expect(onlyInEn, `Keys present in en.ts but missing from es.ts: ${onlyInEn.join(', ')}`).toEqual([]);
    expect(onlyInEs, `Keys present in es.ts but missing from en.ts: ${onlyInEs.join(', ')}`).toEqual([]);
  });

  it('passes on the current catalogs once the allowlist is applied', () => {
    const enKeys = new Set(collectKeyPaths(en));
    const esKeys = new Set(collectKeyPaths(es));

    expect(enKeys.has('testFallback')).toBe(true);
    expect(esKeys.has('testFallback')).toBe(false);
  });
});
