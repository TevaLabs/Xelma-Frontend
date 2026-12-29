import { describe, expect, it } from 'vitest';
import { sanitizeReturnTo } from './returnTo';

describe('sanitizeReturnTo', () => {
  it('returns null when no value is given', () => {
    expect(sanitizeReturnTo(null)).toBeNull();
    expect(sanitizeReturnTo(undefined)).toBeNull();
    expect(sanitizeReturnTo('')).toBeNull();
  });

  it('accepts allowlisted internal paths', () => {
    expect(sanitizeReturnTo('/dashboard')).toBe('/dashboard');
    expect(sanitizeReturnTo('/leaderboard')).toBe('/leaderboard');
    expect(sanitizeReturnTo('/learn')).toBe('/learn');
    expect(sanitizeReturnTo('/pools')).toBe('/pools');
    expect(sanitizeReturnTo('/tournament')).toBe('/tournament');
    expect(sanitizeReturnTo('/profile')).toBe('/profile');
    expect(sanitizeReturnTo('/settings')).toBe('/settings');
    expect(sanitizeReturnTo('/')).toBe('/');
  });

  it('accepts a dynamic public profile path', () => {
    expect(sanitizeReturnTo('/u/ada')).toBe('/u/ada');
  });

  it('preserves query string and hash on an allowlisted path', () => {
    expect(sanitizeReturnTo('/dashboard?asset=BTC')).toBe('/dashboard?asset=BTC');
    expect(sanitizeReturnTo('/learn#guides')).toBe('/learn#guides');
  });

  it('rejects an absolute external URL', () => {
    expect(sanitizeReturnTo('https://evil.example/phish')).toBeNull();
    expect(sanitizeReturnTo('http://evil.example')).toBeNull();
  });

  it('rejects a protocol-relative URL', () => {
    expect(sanitizeReturnTo('//evil.example/phish')).toBeNull();
  });

  it('rejects a backslash-prefixed path some browsers treat as protocol-relative', () => {
    expect(sanitizeReturnTo('/\\evil.example')).toBeNull();
  });

  it('rejects a path outside the allowlist', () => {
    expect(sanitizeReturnTo('/some/unknown/route')).toBeNull();
    expect(sanitizeReturnTo('/admin')).toBeNull();
  });

  it('rejects a value that does not start with a slash', () => {
    expect(sanitizeReturnTo('dashboard')).toBeNull();
  });
});
