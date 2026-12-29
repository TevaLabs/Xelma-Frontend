export const ONBOARDING_PROGRESS_VERSION = 1;
export const ONBOARDING_PROGRESS_EVENT = 'xelma:onboarding-progress';

export type OnboardingStepKey = 'install' | 'connect' | 'fund' | 'predict';

export interface OnboardingProgress {
  version: typeof ONBOARDING_PROGRESS_VERSION;
  completed: Partial<Record<OnboardingStepKey, true>>;
}

const STORAGE_PREFIX = 'xelma_onboarding_progress';

export function onboardingProgressKey(address: string, network: string): string {
  return `${STORAGE_PREFIX}:v${ONBOARDING_PROGRESS_VERSION}:${network.toLowerCase()}:${address.toLowerCase()}`;
}

export function readOnboardingProgress(key: string): OnboardingProgress {
  const empty: OnboardingProgress = { version: ONBOARDING_PROGRESS_VERSION, completed: {} };
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return empty;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return empty;
    const value = parsed as Partial<OnboardingProgress>;
    if (value.version !== ONBOARDING_PROGRESS_VERSION || !value.completed || typeof value.completed !== 'object') return empty;
    const completed: OnboardingProgress['completed'] = {};
    for (const step of ['install', 'connect', 'fund', 'predict'] as const) {
      if (value.completed[step] === true) completed[step] = true;
    }
    return { version: ONBOARDING_PROGRESS_VERSION, completed };
  } catch {
    return empty;
  }
}

export function completeOnboardingStep(key: string, step: OnboardingStepKey): void {
  try {
    const progress = readOnboardingProgress(key);
    if (progress.completed[step]) return;
    localStorage.setItem(key, JSON.stringify({
      version: ONBOARDING_PROGRESS_VERSION,
      completed: { ...progress.completed, [step]: true },
    } satisfies OnboardingProgress));
    window.dispatchEvent(new CustomEvent(ONBOARDING_PROGRESS_EVENT));
  } catch {
    // Storage can be disabled or full; onboarding must remain usable.
  }
}

export function getOnboardingProgressKey(address: string | null, network: string | null): string | null {
  return address && network ? onboardingProgressKey(address, network) : null;
}
