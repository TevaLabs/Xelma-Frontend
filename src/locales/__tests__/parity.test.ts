import { describe, expect, it } from 'vitest';
import en from '../en';
import es from '../es';

type Catalog = { [key: string]: string | Catalog };

function flattenKeys(catalog: Catalog, prefix = ''): string[] {
  return Object.entries(catalog).flatMap(([key, value]) => {
    const path = prefix ? `${prefix}.${key}` : key;
    return typeof value === 'string' ? [path] : flattenKeys(value, path);
  });
}

describe('locale catalogs', () => {
  it.each(['settings', 'connect', 'chat'] as const)(
    'en and es define the same %s.* keys',
    (namespace) => {
      const enKeys = flattenKeys(en[namespace] as Catalog, namespace).sort();
      const esKeys = flattenKeys(es[namespace] as Catalog, namespace).sort();
      expect(esKeys).toEqual(enKeys);
      expect(enKeys.length).toBeGreaterThan(0);
    },
  );

  it.each(['settings', 'connect', 'chat'] as const)(
    'es %s.* values are non-empty strings',
    (namespace) => {
      const walk = (node: Catalog) => {
        Object.values(node).forEach((value) => {
          if (typeof value === 'string') expect(value.trim()).not.toBe('');
          else walk(value);
        });
      };
      walk(es[namespace] as Catalog);
    },
  );
});
