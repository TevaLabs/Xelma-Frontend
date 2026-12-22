import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, X, Download, Wallet, Library, TrendingUp } from 'lucide-react';
import { MODAL_OVERLAY, MODAL_CONTENT } from '../utils/motion';
import { useWalletStore } from '../store/useWalletStore';
import {
  completeOnboardingStep,
  getOnboardingProgressKey,
  ONBOARDING_PROGRESS_EVENT,
  readOnboardingProgress,
  type OnboardingStepKey,
} from '../utils/onboardingProgress';

const ONBOARDING_KEY = 'xelma_onboarding_dismissed';

interface Step {
  key: OnboardingStepKey;
  label: string;
  description: string;
  icon: typeof Download;
  link: string;
  external: boolean;
}

const STEPS: Step[] = [
  { key: 'install', label: 'Install Freighter', description: 'Get the Freighter wallet extension to interact with Stellar.', icon: Download, link: 'https://freighter.app', external: true },
  { key: 'connect', label: 'Connect Wallet', description: 'Link your Freighter wallet to Xelma and authorize the connection.', icon: Wallet, link: '/connect', external: false },
  { key: 'fund', label: 'Fund Testnet', description: 'Learn how to get free testnet XLM for practice predictions.', icon: Library, link: '/learn', external: false },
  { key: 'predict', label: 'Place Practice Prediction', description: 'Put your vXLM to work — make your first prediction on the terminal.', icon: TrendingUp, link: '/dashboard', external: false },
];

function StepAction({ step, completed }: { step: Step; completed: boolean }) {
  const Icon = step.icon;
  const content = (
    <div className={`flex items-start gap-3 rounded-xl border p-3.5 transition-colors ${completed ? 'border-emerald-500/30 bg-emerald-500/5' : 'border-white/5 bg-white/[0.02] hover:border-[#2C4BFD]/20 hover:bg-[#2C4BFD]/5'}`}>
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#2C4BFD]/15 text-cyan-300">
        {completed ? <Check className="h-4 w-4 text-emerald-300" aria-hidden /> : <Icon className="h-4 w-4" />}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-white">{step.label}</p>
        <p className="mt-0.5 text-xs text-gray-400 leading-relaxed">{step.description}</p>
      </div>
      {completed && <span className="text-xs font-semibold text-emerald-300">Completed</span>}
    </div>
  );

  return step.external
    ? <a href={step.link} target="_blank" rel="noopener noreferrer">{content}</a>
    : <Link to={step.link}>{content}</Link>;
}

export default function OnboardingChecklist() {
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return false;
    try { return localStorage.getItem(ONBOARDING_KEY) !== 'true'; } catch { return true; }
  });
  const [progressRevision, setProgressRevision] = useState(0);
  const { status, publicKey, network, balance, isWatchOnly } = useWalletStore();

  const progressKey = getOnboardingProgressKey(publicKey, network);
  const progress = progressKey ? readOnboardingProgress(progressKey) : { version: 1 as const, completed: {} };

  const dismiss = () => {
    try { localStorage.setItem(ONBOARDING_KEY, 'true'); } catch { /* storage may be unavailable */ }
    setVisible(false);
  };

  const refreshProgress = useCallback(() => setProgressRevision((revision) => revision + 1), []);

  useEffect(() => {
    window.addEventListener(ONBOARDING_PROGRESS_EVENT, refreshProgress);
    return () => window.removeEventListener(ONBOARDING_PROGRESS_EVENT, refreshProgress);
  }, [refreshProgress]);

  useEffect(() => {
    if (!progressKey || status !== 'connected') return;
    completeOnboardingStep(progressKey, 'install');
    if (!isWatchOnly) completeOnboardingStep(progressKey, 'connect');
    const amount = balance ? Number.parseFloat(balance.replace(/[^\d.-]/g, '')) : 0;
    if (!isWatchOnly && network?.toLowerCase().includes('test') && Number.isFinite(amount) && amount > 0) completeOnboardingStep(progressKey, 'fund');
  }, [progressKey, status, isWatchOnly, balance]);

  if (!visible) return null;
  // Reading the revision makes event-driven progress updates re-render this view.
  void progressRevision;

  return (
    <div className={`fixed inset-0 z-[200] flex items-center justify-center p-4 backdrop-blur-sm bg-black/60 ${MODAL_OVERLAY}`} onClick={(e) => { if (e.target === e.currentTarget) dismiss(); }}>
      <div className={`relative w-full max-w-md rounded-2xl border border-[#BEC7FE]/12 bg-[#111827] p-6 shadow-2xl sm:p-8 ${MODAL_CONTENT}`}>
        <button onClick={dismiss} className="absolute right-4 top-4 rounded-lg p-1.5 text-gray-400 hover:bg-white/5 hover:text-white transition-colors" aria-label="Dismiss onboarding checklist">
          <X className="h-5 w-5" />
        </button>
        <h2 className="text-xl font-bold text-white">Welcome to Xelma</h2>
        <p className="mt-1 text-sm text-gray-400">Follow these steps to get started with on-chain predictions.</p>
        <div className="mt-6 space-y-3">
          {STEPS.map((step) => <StepAction key={step.key} step={step} completed={progress.completed[step.key] === true} />)}
        </div>
        <button onClick={dismiss} className="mt-6 w-full rounded-xl bg-gradient-to-r from-[#2C4BFD] to-[#06B6D4] px-4 py-3 text-sm font-bold text-white transition-all hover:opacity-90 cursor-pointer">
          Let's Go
        </button>
      </div>
    </div>
  );
}
