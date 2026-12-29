import { describe, expect, it } from 'vitest';
import en from './locales/en';
import es from './locales/es';
import fr from './locales/fr';
import { availableLanguages, defaultLanguage } from './i18n';

function collectKeyPaths(obj: unknown, prefix = ''): string[] {
  if (typeof obj !== 'object' || obj === null) {
    return [prefix];
  }

  return Object.entries(obj).flatMap(([key, value]) =>
    collectKeyPaths(value, prefix ? `${prefix}.${key}` : key)
  );
}

describe('locale key parity', () => {
  const enKeys = collectKeyPaths(en).sort();

  it('registers en as the default language and includes it in availableLanguages', () => {
    expect(defaultLanguage).toBe('en');
    expect(availableLanguages.map((language) => language.code)).toContain('en');
  });

  it('keeps the es catalog in sync with en (same key tree)', () => {
    // testFallback is intentionally en-only so the Landing fallback test can
    // exercise i18next's fallbackLng (see locales/locale-parity.test.ts).
    expect(collectKeyPaths(es).sort()).toEqual(enKeys.filter((key) => key !== 'testFallback'));
  });

  it('keeps the fr catalog in sync with en (same key tree)', () => {
    expect(collectKeyPaths(fr).sort()).toEqual(enKeys);
  });

  it('registers fr in availableLanguages', () => {
    expect(availableLanguages).toContainEqual({ code: 'fr', label: 'Français' });
  });
});
