import { describe, it, expect } from 'vitest';
import { validateApiUrl } from './config';

describe('validateApiUrl (#1172)', () => {
  it('accepts a well-formed http URL', () => {
    expect(validateApiUrl('http://localhost:3000')).toEqual({ valid: true });
  });

  it('accepts a well-formed https URL', () => {
    expect(validateApiUrl('https://xelma-backend.onrender.com')).toEqual({ valid: true });
  });

  it('rejects an empty value', () => {
    const result = validateApiUrl('');
    expect(result.valid).toBe(false);
    expect(result.reason).toMatch(/empty/i);
  });

  it('rejects a bare host missing the protocol', () => {
    const result = validateApiUrl('localhost:3000');
    expect(result.valid).toBe(false);
    expect(result.reason).toMatch(/http/i);
  });

  it('rejects a relative path', () => {
    const result = validateApiUrl('/api');
    expect(result.valid).toBe(false);
  });

  it('rejects an unsupported protocol', () => {
    const result = validateApiUrl('ftp://example.com');
    expect(result.valid).toBe(false);
    expect(result.reason).toMatch(/unsupported protocol/i);
  });
});
