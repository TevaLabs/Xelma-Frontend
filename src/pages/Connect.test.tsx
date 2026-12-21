import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

// Mock useStellarAddressValidation
vi.mock('../hooks/useStellarAddressValidation', () => ({
  useStellarAddressValidation: vi.fn(() => ({
    state: 'idle',
    isValid: false,
    isValidating: false,
    errorMessage: null,
  })),
}));

// Mock react-router-dom
const mockNavigate = vi.fn();
vi.mock('react-router-dom', () => ({
  useNavigate: () => mockNavigate,
}));

// Mock WalletConnect component
vi.mock('../components/WalletConnect', () => ({
  default: () => <div data-testid="wallet-connect">WalletConnect Mock</div>,
}));

// Mock useWalletStore
vi.mock('../store/useWalletStore', () => ({
  useWalletStore: vi.fn(),
  selectIsWalletConnected: vi.fn((state: { status: string; publicKey: string | null }) => state.status === 'connected' && Boolean(state.publicKey)),
  selectNeedsFunding: vi.fn(() => false),
}));

// Mock sonner toast
vi.mock('sonner', () => ({
  toast: {
    error: vi.fn(),
    success: vi.fn(),
  },
}));

import i18n from '../i18n';
import Connect from './Connect';
import { useWalletStore } from '../store/useWalletStore';

const mockUseWalletStore = vi.mocked(useWalletStore);

function mockWalletState(status: string, publicKey: string | null, isWatchOnly = false) {
  mockUseWalletStore.mockImplementation((selector: any) => {
    const store = { status, publicKey, isWatchOnly, disconnect: vi.fn() };
    if (typeof selector === 'function') return selector(store);
    return store;
  });
}

describe('Connect Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockWalletState('idle', null);
  });

  describe('rendering', () => {
    it('renders the Connect Wallet heading', () => {
      render(<Connect />);
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Connect Wallet');
    });

    it('renders the subtitle about Freighter wallet', () => {
      render(<Connect />);
      expect(
        screen.getByText(/Connect your Freighter wallet to get started/i),
      ).toBeInTheDocument();
    });

    it('renders the WalletConnect component', () => {
      render(<Connect />);
      expect(screen.getByTestId('wallet-connect')).toBeInTheDocument();
    });

    it('renders the watch-only toggle button', () => {
      render(<Connect />);
      expect(
        screen.getByRole('button', { name: /Watch-only: view an address without signing/i }),
      ).toBeInTheDocument();
    });
  });

  describe('wallet connected state', () => {
    it('shows Continue to Dashboard button when wallet is connected', () => {
      mockWalletState('connected', 'GTEST1234567890');
      render(<Connect />);

      expect(
        screen.getByRole('button', { name: /Continue to Dashboard/i }),
      ).toBeInTheDocument();
    });

    it('navigates to /dashboard when Continue button is clicked', () => {
      mockWalletState('connected', 'GTEST1234567890');
      render(<Connect />);

      fireEvent.click(screen.getByRole('button', { name: /Continue to Dashboard/i }));
      expect(mockNavigate).toHaveBeenCalledWith('/dashboard');
    });

    it('does not show Continue button when wallet is not connected', () => {
      mockWalletState('idle', null);
      render(<Connect />);

      expect(screen.queryByRole('button', { name: /Continue to Dashboard/i })).toBeNull();
    });

    it('does not show Continue button when wallet is connecting', () => {
      mockWalletState('connecting', null);
      render(<Connect />);

      expect(screen.queryByRole('button', { name: /Continue to Dashboard/i })).toBeNull();
    });
  });

  describe('watch-only address panel', () => {
    it('reveals network selection and address input when watch-only toggle is clicked', () => {
      render(<Connect />);

      const toggle = screen.getByRole('button', {
        name: /Watch-only: view an address without signing/i,
      });
      fireEvent.click(toggle);

      // Network buttons should appear
      expect(screen.getByRole('button', { name: 'Mainnet' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Testnet' })).toBeInTheDocument();

      // Address input should appear
      expect(screen.getByLabelText('Stellar Address')).toBeInTheDocument();

      // View button should appear
      expect(screen.getByRole('button', { name: /View in Watch-Only Mode/i })).toBeInTheDocument();
    });

    it('hides watch-only panel content when toggle is clicked twice', () => {
      render(<Connect />);

      const toggle = screen.getByRole('button', {
        name: /Watch-only: view an address without signing/i,
      });

      // Open
      fireEvent.click(toggle);
      expect(screen.getByLabelText('Stellar Address')).toBeInTheDocument();

      // Close
      fireEvent.click(toggle);
      expect(screen.queryByLabelText('Stellar Address')).toBeNull();
    });

    it('disables View button when address is invalid', () => {
      render(<Connect />);

      fireEvent.click(
        screen.getByRole('button', { name: /Watch-only: view an address without signing/i }),
      );

      const viewBtn = screen.getByRole('button', { name: /View in Watch-Only Mode/i });
      expect(viewBtn).toBeDisabled();
    });
  });

  describe('watch-only connected state', () => {
    it('renders Watch-Only Mode heading and does not render the Freighter WalletConnect', () => {
      mockWalletState('connected', 'GTEST1234567890', true);
      render(<Connect />);

      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Watch-Only Mode');
      expect(screen.queryByTestId('wallet-connect')).toBeNull();
    });

    it('shows Watch-only address active and Disconnect/Continue actions', () => {
      mockWalletState('connected', 'GTEST1234567890', true);
      render(<Connect />);

      expect(screen.getByText(/Watch-only address active/i)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Disconnect/i })).toBeInTheDocument();
      expect(
        screen.getByRole('button', { name: /Continue to Dashboard/i }),
      ).toBeInTheDocument();
    });

    it('does not show Freighter WalletConnect for a watch-only address', () => {
      mockWalletState('connected', 'GTEST1234567890', true);
      render(<Connect />);

      // Assert the WalletConnect mock (Freighter flow) is never rendered
      expect(screen.queryByTestId('wallet-connect')).toBeNull();
    });
  });

  describe('no network calls', () => {
    it('does not make real fetch calls', () => {
      const fetchSpy = vi.spyOn(globalThis, 'fetch');
      render(<Connect />);
      // The only fetch that could happen is from mocked hooks/components
      // Verify no unmocked fetch was triggered
      expect(fetchSpy).not.toHaveBeenCalled();
      fetchSpy.mockRestore();
    });

    it('sets document.title for the Connect route', () => {
      render(<Connect />);
      expect(document.title).toBe('Connect Wallet — Xelma');
    });
  });

  describe('i18n (es)', () => {
    beforeEach(async () => {
      await i18n.changeLanguage('es');
    });

    afterEach(async () => {
      await i18n.changeLanguage('en');
    });

    it('renders the Freighter connect heading and subtitle in Spanish', () => {
      render(<Connect />);
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Conectar cartera');
      expect(screen.getByText('Conecta tu cartera Freighter para comenzar')).toBeInTheDocument();
      // Freighter flow is still rendered unchanged.
      expect(screen.getByTestId('wallet-connect')).toBeInTheDocument();
    });

    it('renders the watch-only panel controls in Spanish', () => {
      render(<Connect />);

      fireEvent.click(
        screen.getByRole('button', { name: /Solo lectura: ver una dirección sin firmar/i }),
      );

      expect(screen.getByRole('button', { name: 'Red principal' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Red de prueba' })).toBeInTheDocument();
      expect(screen.getByLabelText('Dirección Stellar')).toBeInTheDocument();
      expect(
        screen.getByText(/Introduce una dirección Stellar de 56 caracteres/i),
      ).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Ver en modo solo lectura/i })).toBeDisabled();
    });

    it('renders the watch-only connected state in Spanish', () => {
      mockWalletState('connected', 'GTEST1234567890', true);
      render(<Connect />);

      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Modo solo lectura');
      expect(screen.getByText('Dirección de solo lectura activa')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Desconectar' })).toBeInTheDocument();

      fireEvent.click(screen.getByRole('button', { name: 'Continuar al panel' }));
      expect(mockNavigate).toHaveBeenCalledWith('/dashboard');
    });
  });
});
