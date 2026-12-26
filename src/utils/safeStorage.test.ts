import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { isPlainObject, readJson, writeJson } from './safeStorage';

type TestValue = { id: string };

const isTestValue = (value: unknown): value is TestValue =>
  isPlainObject(value) && typeof value.id === 'string';

describe('safeStorage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  describe('readJson', () => {
    it('reads and parses a valid object value', () => {
      localStorage.setItem('test-key', JSON.stringify({ id: 'abc' }));

      expect(readJson('test-key', isTestValue)).toEqual({ id: 'abc' });
    });

    it('returns null for a missing key', () => {
      expect(readJson('missing-key', isTestValue)).toBeNull();
    });

    it('returns null for corrupt JSON', () => {
      localStorage.setItem('test-key', '{invalid-json');

      expect(readJson('test-key', isTestValue)).toBeNull();
    });

    it.each([
      ['string', JSON.stringify('value')],
      ['number', JSON.stringify(42)],
      ['null', JSON.stringify(null)],
      ['array', JSON.stringify([{ id: 'abc' }])],
      ['boolean', JSON.stringify(true)],
    ])('returns null for non-object value (%s)', (_label, raw) => {
      localStorage.setItem('test-key', raw);

      expect(readJson('test-key', isTestValue)).toBeNull();
    });

    it('returns null when the guard rejects the parsed object', () => {
      localStorage.setItem('test-key', JSON.stringify({ id: 123 }));

      expect(readJson('test-key', isTestValue)).toBeNull();
    });

    it('returns null when localStorage.getItem throws', () => {
      const originalGetItem = localStorage.getItem;
      localStorage.getItem = vi.fn().mockImplementation(() => {
        throw new Error('Storage unavailable');
      });

      try {
        expect(readJson('test-key', isTestValue)).toBeNull();
      } finally {
        localStorage.getItem = originalGetItem;
      }
    });
  });

  describe('writeJson', () => {
    it('writes serialized JSON and returns true', () => {
      expect(writeJson('test-key', { id: 'abc' })).toBe(true);
      expect(localStorage.getItem('test-key')).toBe(JSON.stringify({ id: 'abc' }));
    });

    it('returns false and does not throw on quota errors', () => {
      const originalSetItem = localStorage.setItem;
      localStorage.setItem = vi.fn().mockImplementation(() => {
        throw new DOMException('Quota exceeded', 'QuotaExceededError');
      });

      try {
        expect(() => writeJson('test-key', { id: 'abc' })).not.toThrow();
        expect(writeJson('test-key', { id: 'abc' })).toBe(false);
      } finally {
        localStorage.setItem = originalSetItem;
      }
    });
  });
});
