import { describe, it, expect } from 'vitest';
import { isValidEmail } from './waitlistApi';

describe('isValidEmail', () => {
  it('accepts a standard email', () => {
    expect(isValidEmail('user@example.com')).toBe(true);
  });
  it('accepts a subdomain email', () => {
    expect(isValidEmail('user@mail.example.co.uk')).toBe(true);
  });
  it('rejects an email with no @', () => {
    expect(isValidEmail('notanemail')).toBe(false);
  });
  it('rejects an empty string', () => {
    expect(isValidEmail('')).toBe(false);
  });
  it('rejects an email with no domain after @', () => {
    expect(isValidEmail('user@')).toBe(false);
  });
  it('rejects an email with spaces', () => {
    expect(isValidEmail('user @example.com')).toBe(false);
  });
  it('rejects an email with no TLD separator', () => {
    expect(isValidEmail('user@nodot')).toBe(false);
  });
});
