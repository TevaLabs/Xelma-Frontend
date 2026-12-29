import { beforeEach, describe, expect, it, vi } from 'vitest';
import { completeOnboardingStep, getOnboardingProgressKey, ONBOARDING_PROGRESS_EVENT, onboardingProgressKey, readOnboardingProgress } from './onboardingProgress';

describe('onboarding progress persistence', () => {
  beforeEach(() => localStorage.clear());

  it('scopes progress to wallet address and network', () => {
    expect(onboardingProgressKey('GABC', 'TESTNET')).not.toBe(onboardingProgressKey('GDEF', 'TESTNET'));
    expect(onboardingProgressKey('GABC', 'TESTNET')).not.toBe(onboardingProgressKey('GABC', 'PUBLIC'));
    expect(getOnboardingProgressKey(null, 'TESTNET')).toBeNull();
  });

  it('persists completed milestones across reads', () => {
    const key = onboardingProgressKey('GABC', 'TESTNET');
    completeOnboardingStep(key, 'connect');
    completeOnboardingStep(key, 'fund');
    expect(readOnboardingProgress(key)).toEqual({ version: 1, completed: { connect: true, fund: true } });
  });

  it('dispatches an event after a milestone is saved', () => {
    const listener = vi.fn();
    window.addEventListener(ONBOARDING_PROGRESS_EVENT, listener);
    completeOnboardingStep(onboardingProgressKey('GABC', 'TESTNET'), 'install');
    expect(listener).toHaveBeenCalledOnce();
    window.removeEventListener(ONBOARDING_PROGRESS_EVENT, listener);
  });

  it('ignores malformed, stale-version, and unexpected stored values', () => {
    const key = onboardingProgressKey('GABC', 'TESTNET');
    localStorage.setItem(key, '{broken');
    expect(readOnboardingProgress(key).completed).toEqual({});
    localStorage.setItem(key, JSON.stringify({ version: 0, completed: { install: true } }));
    expect(readOnboardingProgress(key).completed).toEqual({});
    localStorage.setItem(key, JSON.stringify({ version: 1, completed: { install: true, connect: 'yes', unknown: true } }));
    expect(readOnboardingProgress(key).completed).toEqual({ install: true });
  });
});