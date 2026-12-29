import { MemoryRouter } from 'react-router-dom';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  DEFAULT_SETTINGS,
  SETTINGS_STORAGE_KEY,
  useSettingsStore,
} from '../store/useSettingsStore';
import i18n from '../i18n';
import Settings from './Settings';

// Stub lucide icons to keep noisy SVG output out of the diff (and avoid the
// jsdom canvas / sizing complications when icons render at fixed sizes).
vi.mock('lucide-react', () => ({
  Bell: (props: React.SVGProps<SVGSVGElement>) => <svg data-testid="icon-bell" {...props} />,
  CheckCircle2: (props: React.SVGProps<SVGSVGElement>) => (
    <svg data-testid="icon-check" {...props} />
  ),
  Eye: (props: React.SVGProps<SVGSVGElement>) => <svg data-testid="icon-eye" {...props} />,
  Gauge: (props: React.SVGProps<SVGSVGElement>) => <svg data-testid="icon-gauge" {...props} />,
  RefreshCw: (props: React.SVGProps<SVGSVGElement>) => (
    <svg data-testid="icon-refresh" {...props} />
  ),
  Rows3: (props: React.SVGProps<SVGSVGElement>) => <svg data-testid="icon-rows" {...props} />,
  Settings: (props: React.SVGProps<SVGSVGElement>) => (
    <svg data-testid="icon-settings" {...props} />
  ),
  Sliders: (props: React.SVGProps<SVGSVGElement>) => (
    <svg data-testid="icon-sliders" {...props} />
  ),
  Volume2: (props: React.SVGProps<SVGSVGElement>) => (
    <svg data-testid="icon-volume" {...props} />
  ),
}));

vi.mock('../utils/audioController', () => ({
  bindSoundPreference: vi.fn(),
  clearSoundPreferenceBinding: vi.fn(),
  playTestTone: vi.fn(() => true),
}));

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

const renderSettings = () =>
  render(
    <MemoryRouter initialEntries={['/settings']}>
      <Settings />
    </MemoryRouter>,
  );

function resetStore() {
  const actions = {
    setShowNetworkBadge: useSettingsStore.getState().setShowNetworkBadge,
    setSoundEnabled: useSettingsStore.getState().setSoundEnabled,
    setStreamerMode: useSettingsStore.getState().setStreamerMode,
    setMotionPreference: useSettingsStore.getState().setMotionPreference,
    resetToDefaults: useSettingsStore.getState().resetToDefaults,
  };
  useSettingsStore.setState({ ...DEFAULT_SETTINGS, ...actions });
}

describe('<Settings />', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    useSettingsStore.persist.clearStorage();
    resetStore();
  });

  afterEach(async () => {
    cleanup();
    await i18n.changeLanguage('en');
  });

  it('renders the four preference sections with their headings', () => {
    renderSettings();
    expect(screen.getByRole('heading', { name: 'Settings' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Network' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Sound' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Streamer mode' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Motion' })).toBeInTheDocument();
  });

  it('shows the live NetworkBadge when the pref is enabled (default)', () => {
    renderSettings();
    expect(screen.getByTestId('network-badge')).toBeInTheDocument();
  });

  it('hides the NetworkBadge preview when the toggle is off', () => {
    renderSettings();
    fireEvent.click(screen.getByTestId('settings-toggle-network-badge'));
    expect(screen.queryByTestId('network-badge')).not.toBeInTheDocument();
    expect(useSettingsStore.getState().showNetworkBadge).toBe(false);
  });

  it('toggles sound and stores result', () => {
    renderSettings();
    fireEvent.click(screen.getByTestId('settings-toggle-sound'));
    expect(useSettingsStore.getState().soundEnabled).toBe(true);
  });

  it('toggles streamer mode and stores result', () => {
    renderSettings();
    fireEvent.click(screen.getByTestId('settings-toggle-streamer'));
    expect(useSettingsStore.getState().streamerMode).toBe(true);
  });

  it('toggles compact dashboard and stores result', () => {
    renderSettings();
    const toggle = screen.getByTestId('settings-toggle-compact');
    expect(toggle).toHaveAttribute('aria-checked', 'false');
    fireEvent.click(toggle);
    expect(useSettingsStore.getState().compactMode).toBe(true);
    expect(toggle).toHaveAttribute('aria-checked', 'true');
  });

  it('renders all three motion-presence radio options', () => {
    renderSettings();
    expect(screen.getByTestId('settings-motion-option-system')).toBeInTheDocument();
    expect(screen.getByTestId('settings-motion-option-reduce')).toBeInTheDocument();
    expect(screen.getByTestId('settings-motion-option-no-preference')).toBeInTheDocument();
  });

  it('switches the motion preference when a radio is selected', () => {
    renderSettings();
    fireEvent.click(screen.getByTestId('settings-motion-option-reduce'));
    expect(useSettingsStore.getState().motionPreference).toBe('reduce');

    fireEvent.click(screen.getByTestId('settings-motion-option-no-preference'));
    expect(useSettingsStore.getState().motionPreference).toBe('no-preference');
  });

  it('resets every preference to defaults and dispatches a toast', async () => {
    const { toast } = await import('sonner');
    renderSettings();

    fireEvent.click(screen.getByTestId('settings-toggle-network-badge'));
    fireEvent.click(screen.getByTestId('settings-toggle-sound'));
    fireEvent.click(screen.getByTestId('settings-toggle-streamer'));

    fireEvent.click(screen.getByTestId('settings-reset'));
    fireEvent.click(screen.getByTestId('settings-reset-confirm'));

    await waitFor(() => {
      expect(toast.success).toHaveBeenCalledWith(
        'Settings reset',
        expect.objectContaining({ description: expect.any(String) }),
      );
    });

    const state = useSettingsStore.getState();
    expect(state.showNetworkBadge).toBe(DEFAULT_SETTINGS.showNetworkBadge);
    expect(state.soundEnabled).toBe(DEFAULT_SETTINGS.soundEnabled);
    expect(state.streamerMode).toBe(DEFAULT_SETTINGS.streamerMode);
    expect(state.motionPreference).toBe(DEFAULT_SETTINGS.motionPreference);
  });

  it('persists toggled preferences to the settings storage key', () => {
    renderSettings();
    fireEvent.click(screen.getByTestId('settings-toggle-sound'));
    fireEvent.click(screen.getByTestId('settings-toggle-streamer'));
    fireEvent.click(screen.getByTestId('settings-motion-option-reduce'));

    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    expect(raw).not.toBeNull();
    const parsed = JSON.parse(raw as string);
    expect(parsed.state.soundEnabled).toBe(true);
    expect(parsed.state.streamerMode).toBe(true);
    expect(parsed.state.motionPreference).toBe('reduce');
  });

  it('plays a test tone when the user presses Test sound (and sound is on)', async () => {
    const { playTestTone } = await import('../utils/audioController');
    renderSettings();
    fireEvent.click(screen.getByTestId('settings-toggle-sound'));
    fireEvent.click(screen.getByTestId('settings-test-sound'));
    expect(playTestTone).toHaveBeenCalled();
  });

  describe('i18n', () => {
    it('renders section headings, toggles and actions in Spanish when es is active', async () => {
      await i18n.changeLanguage('es');
      renderSettings();

      expect(screen.getByRole('heading', { name: 'Ajustes' })).toBeInTheDocument();
      expect(screen.getByRole('heading', { name: 'Red' })).toBeInTheDocument();
      expect(screen.getByRole('heading', { name: 'Densidad del panel' })).toBeInTheDocument();
      expect(screen.getByRole('heading', { name: 'Sonido' })).toBeInTheDocument();
      expect(screen.getByRole('heading', { name: 'Modo streamer' })).toBeInTheDocument();
      expect(screen.getByRole('heading', { name: 'Movimiento' })).toBeInTheDocument();

      expect(screen.getByRole('switch', { name: 'Mostrar insignia de red' })).toBeInTheDocument();
      expect(screen.getByRole('switch', { name: 'Panel compacto' })).toBeInTheDocument();
      expect(screen.getByRole('switch', { name: 'Activar efectos de sonido' })).toBeInTheDocument();
      expect(screen.getByRole('radio', { name: /Reducir siempre/ })).toBeInTheDocument();
      expect(screen.getByTestId('settings-reset')).toHaveTextContent(
        'Restablecer valores predeterminados',
      );
      expect(screen.getByTestId('settings-test-sound')).toHaveTextContent('Probar sonido');
      expect(screen.queryByRole('heading', { name: 'Settings' })).not.toBeInTheDocument();
    });

    it('toggles still update useSettingsStore while Spanish is active', async () => {
      await i18n.changeLanguage('es');
      renderSettings();

      fireEvent.click(screen.getByRole('switch', { name: 'Activar efectos de sonido' }));
      fireEvent.click(screen.getByRole('switch', { name: 'Panel compacto' }));
      fireEvent.click(screen.getByRole('radio', { name: /Reducir siempre/ }));

      const state = useSettingsStore.getState();
      expect(state.soundEnabled).toBe(true);
      expect(state.compactMode).toBe(true);
      expect(state.motionPreference).toBe('reduce');
    });

    it('dispatches the reset toast in Spanish', async () => {
      const { toast } = await import('sonner');
      await i18n.changeLanguage('es');
      renderSettings();

      fireEvent.click(screen.getByTestId('settings-toggle-sound'));
      fireEvent.click(screen.getByTestId('settings-reset'));

      expect(toast.success).toHaveBeenCalledWith(
        'Ajustes restablecidos',
        expect.objectContaining({
          description: 'Todas las preferencias han vuelto a sus valores predeterminados.',
        }),
      );
    });

    it('renders the localStorage footer with the storage key in code', () => {
      renderSettings();
      expect(screen.getByText('xelma-settings-v1').tagName).toBe('CODE');
    });
  });

  it('sets document.title for the Settings route', () => {
    renderSettings();
    expect(document.title).toBe('Settings — Xelma');
  });
});

describe('Settings reset confirmation', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    useSettingsStore.persist.clearStorage();
    resetStore();
  });

  afterEach(() => cleanup());

  /** Changes two settings so there is something to reset, then clicks Reset. */
  function openResetDialog() {
    renderSettings();
    fireEvent.click(screen.getByTestId('settings-toggle-sound'));
    fireEvent.click(screen.getByTestId('settings-toggle-streamer'));
    const resetButton = screen.getByTestId('settings-reset');
    fireEvent.click(resetButton);
    return resetButton;
  }

  it('asks for confirmation instead of resetting straight away', async () => {
    const { toast } = await import('sonner');
    openResetDialog();

    expect(screen.getByRole('dialog', { name: /reset all settings/i })).toBeInTheDocument();
    expect(useSettingsStore.getState().soundEnabled).toBe(true);
    expect(useSettingsStore.getState().streamerMode).toBe(true);
    expect(toast.success).not.toHaveBeenCalled();
  });

  it('puts focus on Cancel when the dialog opens', async () => {
    openResetDialog();
    await waitFor(() => expect(screen.getByTestId('settings-reset-cancel')).toHaveFocus());
  });

  it('keeps every setting when the dialog is cancelled and restores focus', async () => {
    const { toast } = await import('sonner');
    const resetButton = openResetDialog();

    fireEvent.click(screen.getByTestId('settings-reset-cancel'));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(useSettingsStore.getState().soundEnabled).toBe(true);
    expect(useSettingsStore.getState().streamerMode).toBe(true);
    expect(toast.success).not.toHaveBeenCalled();
    await waitFor(() => expect(resetButton).toHaveFocus());
  });

  it('cancels on Escape without changing anything and restores focus', async () => {
    const { toast } = await import('sonner');
    const resetButton = openResetDialog();

    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(useSettingsStore.getState().soundEnabled).toBe(true);
    expect(toast.success).not.toHaveBeenCalled();
    await waitFor(() => expect(resetButton).toHaveFocus());
  });

  it('resets every setting only after the user confirms', async () => {
    const { toast } = await import('sonner');
    openResetDialog();

    fireEvent.click(screen.getByTestId('settings-reset-confirm'));

    await waitFor(() => {
      expect(toast.success).toHaveBeenCalledWith(
        'Settings reset',
        expect.objectContaining({ description: expect.any(String) }),
      );
    });
    const state = useSettingsStore.getState();
    expect(state.soundEnabled).toBe(DEFAULT_SETTINGS.soundEnabled);
    expect(state.streamerMode).toBe(DEFAULT_SETTINGS.streamerMode);
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('does not leave focus on the document body after confirming', async () => {
    openResetDialog();

    fireEvent.click(screen.getByTestId('settings-reset-confirm'));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    await waitFor(() => expect(document.activeElement).not.toBe(document.body));
  });

  it('keeps keyboard focus inside the dialog', async () => {
    openResetDialog();
    const cancel = screen.getByTestId('settings-reset-cancel');
    const confirm = screen.getByTestId('settings-reset-confirm');
    await waitFor(() => expect(cancel).toHaveFocus());

    confirm.focus();
    fireEvent.keyDown(confirm, { key: 'Tab' });
    expect(cancel).toHaveFocus();

    fireEvent.keyDown(cancel, { key: 'Tab', shiftKey: true });
    expect(confirm).toHaveFocus();
  });
});