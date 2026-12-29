import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  CheckCircle2,
  Code,
  Eye,
  Gauge,
  Rows3,
  RefreshCw,
  Settings as SettingsIcon,
  Sliders,
  Volume2,
} from 'lucide-react';
import { toast } from 'sonner';
import { Trans, useTranslation } from 'react-i18next';
import {
  useSettingsStore,
  DEFAULT_SETTINGS,
  type MotionPreference,
} from '../store/useSettingsStore';
import {
  bindSoundPreference,
  clearSoundPreferenceBinding,
  playTestTone,
} from '../utils/audioController';
import NetworkBadge from '../components/NetworkBadge';
import DevSettingsDrawer from '../components/DevSettingsDrawer';
import ResetSettingsDialog from '../components/ResetSettingsDialog';
import { SHOW_DEV_SETTINGS } from '../lib/stellarConfig';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { useDocumentTitle, ROUTE_TITLES } from '../hooks/useDocumentTitle';

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(' ');
}

interface ToggleRowProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  checked: boolean;
  onToggle: () => void;
  disabled?: boolean;
  /**
   * Test handle. Forwarded to the underlying `<button role="switch">` so
   * testing-library clicks fire the real `onClick` instead of bubbling
   * through the wrapper div.
   */
  testId?: string;
}

function ToggleRow({
  title,
  description,
  icon,
  checked,
  onToggle,
  disabled,
  testId,
}: ToggleRowProps) {
  return (
    <div
      className={cx(
        'flex items-start justify-between gap-6 rounded-2xl bg-white/[0.04] border border-[#BEC7FE]/15 px-5 py-4',
        'sm:px-6 sm:py-5',
        disabled && 'opacity-60',
      )}
    >
      <div className="flex min-w-0 items-start gap-4">
        <div
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#2C4BFD]/15 text-[#BEC7FE]"
          aria-hidden
        >
          {icon}
        </div>
        <div className="min-w-0">
          <p className="text-sm font-bold tracking-wide text-white">{title}</p>
          <p className="mt-1 text-xs leading-relaxed text-gray-400">{description}</p>
        </div>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={title}
        disabled={disabled}
        data-testid={testId}
        onClick={onToggle}
        className={cx(
          'relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition cursor-pointer',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2C4BFD] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0F1A]',
          checked ? 'bg-[#2C4BFD]' : 'bg-gray-700/70',
          disabled && 'cursor-not-allowed',
        )}
      >
        <span
          className={cx(
            'absolute top-0.5 h-6 w-6 rounded-full bg-white transition-all duration-150',
            checked ? 'left-6' : 'left-1',
          )}
        />
      </button>
    </div>
  );
}

/** Maps each motion preference to its `settings.motion.options.*` locale key. */
const MOTION_OPTIONS: ReadonlyArray<{
  value: MotionPreference;
  key: 'system' | 'reduce' | 'noPreference';
}> = [
  { value: 'system', key: 'system' },
  { value: 'reduce', key: 'reduce' },
  { value: 'no-preference', key: 'noPreference' },
];

export default function Settings() {
  const { t } = useTranslation();
  useDocumentTitle(ROUTE_TITLES.settings);
  const showNetworkBadge = useSettingsStore((s) => s.showNetworkBadge);
  const soundEnabled = useSettingsStore((s) => s.soundEnabled);
  const streamerMode = useSettingsStore((s) => s.streamerMode);
  const motionPreference = useSettingsStore((s) => s.motionPreference);
  const compactMode = useSettingsStore((s) => s.compactMode);

  const setShowNetworkBadge = useSettingsStore((s) => s.setShowNetworkBadge);
  const setSoundEnabled = useSettingsStore((s) => s.setSoundEnabled);
  const setStreamerMode = useSettingsStore((s) => s.setStreamerMode);
  const setMotionPreference = useSettingsStore((s) => s.setMotionPreference);
  const setCompactMode = useSettingsStore((s) => s.setCompactMode);
  const resetToDefaults = useSettingsStore((s) => s.resetToDefaults);

  const [isDevDrawerOpen, setIsDevDrawerOpen] = useState(false);
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);
  const resetOpenerRef = useRef<HTMLElement | null>(null);

  const { reduced, systemPreference, override } = useReducedMotion();

  // Wire the audio controller to read the live store value.
  useEffect(() => {
    bindSoundPreference(() => useSettingsStore.getState().soundEnabled);
    return () => clearSoundPreferenceBinding();
  }, []);

  const hasChanged = useMemo(
    () =>
      showNetworkBadge !== DEFAULT_SETTINGS.showNetworkBadge ||
      soundEnabled !== DEFAULT_SETTINGS.soundEnabled ||
      streamerMode !== DEFAULT_SETTINGS.streamerMode ||
      compactMode !== DEFAULT_SETTINGS.compactMode ||
      motionPreference !== DEFAULT_SETTINGS.motionPreference,
    [showNetworkBadge, soundEnabled, streamerMode, motionPreference, compactMode],
  );

  const handleReset = () => {
    resetToDefaults();
    toast.success(t('settings.toasts.resetTitle'), {
      description: t('settings.toasts.resetDescription'),
    });
  };

  // Resetting asks first: it wipes the sound and streamer preferences in one click.
  const requestReset = (event: React.MouseEvent<HTMLElement>) => {
    resetOpenerRef.current = event.currentTarget;
    setIsResetConfirmOpen(true);
  };

  const handleConfirmReset = () => {
    setIsResetConfirmOpen(false);
    handleReset();
  };

  const handleTestSound = () => {
    const played = playTestTone();
    if (!played) {
      toast.error(t('settings.toasts.testSoundErrorTitle'), {
        description: t('settings.toasts.testSoundErrorDescription'),
      });
      return;
    }
    toast.success(t('settings.toasts.testSoundSuccessTitle'), {
      description: t('settings.toasts.testSoundSuccessDescription'),
      duration: 1800,
    });
  };

  return (
    <main id="main-content" className="xelma-grid-bg min-h-screen px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">
        {/* Page header */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#22D3EE]">
              {t('settings.eyebrow')}
            </p>
            <h1 className="mt-2 flex items-center gap-3 text-3xl font-black text-white sm:text-4xl">
              <span
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#2C4BFD]/15 text-[#BEC7FE]"
                aria-hidden
              >
                <SettingsIcon className="h-5 w-5" />
              </span>
              {t('settings.title')}
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-gray-400">
              {t('settings.subtitle')}
            </p>
          </div>

          <button
            type="button"
            onClick={requestReset}
            disabled={!hasChanged}
            className={cx(
              'btn-ghost inline-flex items-center justify-center gap-2 rounded-lg px-5 py-3 text-sm font-bold',
              'disabled:cursor-not-allowed disabled:opacity-50',
            )}
            data-testid="settings-reset"
          >
            <RefreshCw className="h-4 w-4" aria-hidden />
            {t('settings.resetToDefaults')}
          </button>
        </div>

        {/* Live status banner */}
        <section
          aria-live="polite"
          aria-atomic="true"
          className="mb-6 rounded-xl border border-[#BEC7FE]/15 bg-white/[0.03] p-4 sm:p-5"
          data-testid="settings-status"
        >
          <div className="flex flex-wrap items-center gap-3 text-xs text-gray-400">
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#22D3EE]/10 px-2 py-1 font-bold uppercase tracking-wide text-[#22D3EE]">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden />
              {t('settings.status.autoSaved')}
            </span>
            <span>
              {reduced ? t('settings.status.motionReduced') : t('settings.status.motionFull')}
            </span>
            <span aria-hidden className="text-gray-700">·</span>
            <span>
              {t('settings.status.systemPreference')}{' '}
              <span className="font-semibold text-gray-300">
                {systemPreference ? 'reduce' : 'no-preference'}
              </span>
            </span>
            <span aria-hidden className="text-gray-700">·</span>
            <span>
              {t('settings.status.override')}{' '}
              <span className="font-semibold text-gray-300">{override}</span>
            </span>
          </div>
        </section>

        {/* Network badge */}
        <section
          aria-labelledby="settings-network-heading"
          className="glass-card mb-6 rounded-xl p-6 sm:p-8"
          data-testid="settings-section-network"
        >
          <header className="mb-6 flex items-center gap-3">
            <div
              className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#22D3EE]/15 text-[#22D3EE]"
              aria-hidden
            >
              <Gauge className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="settings-network-heading"
                className="text-lg font-bold text-white"
              >
                {t('settings.network.title')}
              </h2>
              <p className="text-xs text-gray-500">
                {t('settings.network.description')}
              </p>
            </div>
          </header>

          <ToggleRow
            title={t('settings.network.toggleTitle')}
            description={t('settings.network.toggleDescription')}
            icon={<Gauge className="h-5 w-5" />}
            checked={showNetworkBadge}
            onToggle={() => setShowNetworkBadge(!showNetworkBadge)}
            testId="settings-toggle-network-badge"
          />

          <div className="mt-5 flex flex-wrap items-center gap-4 rounded-xl border border-[#BEC7FE]/10 bg-[#0A0F1A]/40 p-4">
            <span className="text-xs font-bold uppercase tracking-wide text-gray-400">
              {t('settings.network.preview')}
            </span>
            {showNetworkBadge ? (
              <NetworkBadge />
            ) : (
              <span className="text-xs italic text-gray-500">
                {t('settings.network.badgeHidden')}
              </span>
            )}
            <span className="ml-auto text-xs text-gray-500">
              {showNetworkBadge
                ? t('settings.network.previewShown')
                : t('settings.network.previewHidden')}
            </span>
          </div>
        </section>

        {/* Dashboard density */}
        <section
          aria-labelledby="settings-density-heading"
          className="glass-card mb-6 rounded-xl p-6 sm:p-8"
          data-testid="settings-section-density"
        >
          <header className="mb-6 flex items-center gap-3">
            <div
              className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#22D3EE]/15 text-[#22D3EE]"
              aria-hidden
            >
              <Rows3 className="h-5 w-5" />
            </div>
            <div>
              <h2 id="settings-density-heading" className="text-lg font-bold text-white">
                {t('settings.density.title')}
              </h2>
              <p className="text-xs text-gray-500">
                {t('settings.density.description')}
              </p>
            </div>
          </header>

          <ToggleRow
            title={t('settings.density.toggleTitle')}
            description={t('settings.density.toggleDescription')}
            icon={<Rows3 className="h-5 w-5" />}
            checked={compactMode}
            onToggle={() => setCompactMode(!compactMode)}
            testId="settings-toggle-compact"
          />
        </section>

        {/* Sound */}
        <section
          aria-labelledby="settings-sound-heading"
          className="glass-card mb-6 rounded-xl p-6 sm:p-8"
          data-testid="settings-section-sound"
        >
          <header className="mb-6 flex items-center gap-3">
            <div
              className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#2C4BFD]/15 text-[#BEC7FE]"
              aria-hidden
            >
              <Volume2 className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="settings-sound-heading"
                className="text-lg font-bold text-white"
              >
                {t('settings.sound.title')}
              </h2>
              <p className="text-xs text-gray-500">
                {t('settings.sound.description')}
              </p>
            </div>
          </header>

          <ToggleRow
            title={t('settings.sound.toggleTitle')}
            description={t('settings.sound.toggleDescription')}
            icon={<Bell className="h-5 w-5" />}
            checked={soundEnabled}
            onToggle={() => setSoundEnabled(!soundEnabled)}
            testId="settings-toggle-sound"
          />

          <div className="mt-5 flex flex-wrap items-center gap-3 rounded-xl border border-[#BEC7FE]/10 bg-[#0A0F1A]/40 p-4">
            <span className="text-xs text-gray-400">
              {t('settings.sound.testHint')}
            </span>
            <button
              type="button"
              onClick={handleTestSound}
              disabled={!soundEnabled}
              className={cx(
                'btn-ghost ml-auto inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold',
                'disabled:cursor-not-allowed disabled:opacity-50',
              )}
              data-testid="settings-test-sound"
            >
              <Volume2 className="h-3.5 w-3.5" aria-hidden />
              {t('settings.sound.testButton')}
            </button>
          </div>
        </section>

        {/* Streamer mode */}
        <section
          aria-labelledby="settings-streamer-heading"
          className="glass-card mb-6 rounded-xl p-6 sm:p-8"
          data-testid="settings-section-streamer"
        >
          <header className="mb-6 flex items-center gap-3">
            <div
              className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#22D3EE]/10 text-[#22D3EE]"
              aria-hidden
            >
              <Eye className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="settings-streamer-heading"
                className="text-lg font-bold text-white"
              >
                {t('settings.streamer.title')}
              </h2>
              <p className="text-xs text-gray-500">
                {t('settings.streamer.description')}
              </p>
            </div>
          </header>

          <ToggleRow
            title={t('settings.streamer.toggleTitle')}
            description={t('settings.streamer.toggleDescription')}
            icon={<Eye className="h-5 w-5" />}
            checked={streamerMode}
            onToggle={() => setStreamerMode(!streamerMode)}
            testId="settings-toggle-streamer"
          />
        </section>

        {/* Reduced motion */}
        <section
          aria-labelledby="settings-motion-heading"
          className="glass-card mb-6 rounded-xl p-6 sm:p-8"
          data-testid="settings-section-motion"
        >
          <header className="mb-6 flex items-center gap-3">
            <div
              className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#2C4BFD]/15 text-[#BEC7FE]"
              aria-hidden
            >
              <Sliders className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="settings-motion-heading"
                className="text-lg font-bold text-white"
              >
                {t('settings.motion.title')}
              </h2>
              <p className="text-xs text-gray-500">
                <Trans i18nKey="settings.motion.description" components={{ code: <code /> }} />
              </p>
            </div>
          </header>

          <fieldset className="flex flex-col gap-3">
            <legend className="sr-only">{t('settings.motion.legend')}</legend>
            {MOTION_OPTIONS.map((option, index) => {
              const isChecked = motionPreference === option.value;
              const inputId = `settings-motion-${index}`;
              return (
                <label
                  key={option.value}
                  htmlFor={inputId}
                  className={cx(
                    'flex cursor-pointer items-start gap-4 rounded-2xl border px-5 py-4 transition-colors',
                    'focus-within:outline-none focus-within:ring-2 focus-within:ring-[#2C4BFD] focus-within:ring-offset-2 focus-within:ring-offset-[#0A0F1A]',
                    isChecked
                      ? 'border-[#2C4BFD]/55 bg-[#2C4BFD]/10'
                      : 'border-[#BEC7FE]/15 bg-white/[0.04] hover:bg-white/[0.06]',
                  )}
                  data-testid={`settings-motion-option-${option.value}`}
                >
                  <input
                    id={inputId}
                    type="radio"
                    name="motion-preference"
                    value={option.value}
                    checked={isChecked}
                    onChange={() => setMotionPreference(option.value)}
                    className="mt-1 h-4 w-4 cursor-pointer accent-[#2C4BFD]"
                  />
                  <span className="flex flex-col">
                    <span className="text-sm font-bold text-white">{t(`settings.motion.options.${option.key}.label`)}</span>
                    <span className="mt-1 text-xs leading-relaxed text-gray-400">
                      {t(`settings.motion.options.${option.key}.description`)}
                    </span>
                  </span>
                </label>
              );
            })}
          </fieldset>

          <p className="mt-5 rounded-xl border border-[#BEC7FE]/10 bg-[#0A0F1A]/40 p-4 text-xs leading-relaxed text-gray-400">
            <span className="font-semibold text-gray-200">{t('settings.motion.noteLabel')}</span>{' '}
            {t('settings.motion.noteIntro')}{' '}
            <Trans
              i18nKey={
                systemPreference ? 'settings.motion.noteSystemReduce' : 'settings.motion.noteSystemAllow'
              }
              components={{
                code: (
                  <code className="rounded bg-white/5 px-1 py-0.5 font-mono text-[11px] text-gray-200" />
                ),
              }}
            />{' '}
            {t('settings.motion.noteOutro')}
          </p>
        </section>

        {/* Developer settings (dev/testnet only) */}
        {SHOW_DEV_SETTINGS && (
          <section
            aria-labelledby="settings-dev-heading"
            className="glass-card mb-6 rounded-xl p-6 sm:p-8"
            data-testid="settings-section-dev"
          >
            <header className="mb-6 flex items-center gap-3">
              <div
                className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#22D3EE]/10 text-[#22D3EE]"
                aria-hidden
              >
                <Code className="h-5 w-5" />
              </div>
              <div>
                <h2
                  id="settings-dev-heading"
                  className="text-lg font-bold text-white"
                >
                  {t('settings.developer.title')}
                </h2>
                <p className="text-xs text-gray-500">
                  {t('settings.developer.description')}
                </p>
              </div>
            </header>

            <button
              type="button"
              onClick={() => setIsDevDrawerOpen(true)}
              className="btn-ghost inline-flex items-center gap-2 rounded-lg px-5 py-3 text-sm font-bold"
              data-testid="settings-open-dev-drawer"
            >
              <Code className="h-4 w-4" aria-hidden />
              {t('settings.developer.viewConfig')}
            </button>
          </section>
        )}

        <DevSettingsDrawer
          isOpen={isDevDrawerOpen}
          onClose={() => setIsDevDrawerOpen(false)}
        />

        <ResetSettingsDialog
          open={isResetConfirmOpen}
          onCancel={() => setIsResetConfirmOpen(false)}
          onConfirm={handleConfirmReset}
          returnFocusRef={resetOpenerRef}
        />

        {/* Footer note */}
        <p className="mt-2 text-center text-xs text-gray-500">
          <Trans
            i18nKey="settings.footer"
            values={{ key: 'xelma-settings-v1' }}
            components={{
              code: <code />,
              keyCode: (
                <code className="rounded bg-white/5 px-1 py-0.5 font-mono text-[11px] text-gray-300" />
              ),
            }}
          />
        </p>
      </div>
    </main>
  );
}
