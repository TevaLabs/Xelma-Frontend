import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import PredictionPulse from './PredictionPulse';
import * as usePredictionPulseModule from '../hooks/usePredictionPulse';
import * as useReducedMotionModule from '../hooks/useReducedMotion';

vi.mock('../hooks/usePredictionPulse');
vi.mock('../hooks/useReducedMotion');

describe('PredictionPulse', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useReducedMotionModule.useReducedMotion).mockReturnValue({ reduced: false });
  });

  it('renders live count when socket is connected', () => {
    vi.mocked(usePredictionPulseModule.usePredictionPulse).mockReturnValue({
      count: 42,
      flashing: false,
      isLive: true,
    });

    render(<PredictionPulse />);

    expect(screen.getByTestId('prediction-pulse')).toHaveAttribute('data-live', 'true');
    expect(screen.getByTestId('prediction-pulse')).toHaveAttribute('data-count', '42');
    expect(screen.getByText('42')).toBeInTheDocument();
  });

  it('renders offline indicator when socket is disconnected', () => {
    vi.mocked(usePredictionPulseModule.usePredictionPulse).mockReturnValue({
      count: 15,
      flashing: false,
      isLive: false,
    });

    render(<PredictionPulse />);

    expect(screen.getByTestId('prediction-pulse')).toHaveAttribute('data-live', 'false');
    expect(screen.getByText('—')).toBeInTheDocument();
    expect(screen.getByLabelText('Prediction feed offline')).toBeInTheDocument();
  });

  it('applies animation classes when flashing and live', () => {
    vi.mocked(usePredictionPulseModule.usePredictionPulse).mockReturnValue({
      count: 10,
      flashing: true,
      isLive: true,
    });

    const { container } = render(<PredictionPulse />);

    const icon = container.querySelector('svg');
    const count = screen.getByText('10');

    expect(icon?.classList.contains('animate-[prediction-pulse-icon_0.6s_ease-out]')).toBe(true);
    expect(count.classList.contains('animate-[prediction-pulse-count_0.6s_ease-out]')).toBe(true);
  });

  it('skips animation when reduced motion is preferred', () => {
    vi.mocked(useReducedMotionModule.useReducedMotion).mockReturnValue({ reduced: true });
    vi.mocked(usePredictionPulseModule.usePredictionPulse).mockReturnValue({
      count: 8,
      flashing: true,
      isLive: true,
    });

    const { container } = render(<PredictionPulse />);

    const icon = container.querySelector('svg');
    const count = screen.getByText('8');

    expect(icon?.classList.contains('animate-[prediction-pulse-icon_0.6s_ease-out]')).toBe(false);
    expect(count.classList.contains('animate-[prediction-pulse-count_0.6s_ease-out]')).toBe(false);
  });

  it('skips animation when socket is offline', () => {
    vi.mocked(usePredictionPulseModule.usePredictionPulse).mockReturnValue({
      count: 20,
      flashing: true,
      isLive: false,
    });

    const { container } = render(<PredictionPulse />);

    const icon = container.querySelector('svg');

    expect(icon?.classList.contains('animate-[prediction-pulse-icon_0.6s_ease-out]')).toBe(false);
  });

  it('applies custom className prop', () => {
    vi.mocked(usePredictionPulseModule.usePredictionPulse).mockReturnValue({
      count: 5,
      flashing: false,
      isLive: true,
    });

    render(<PredictionPulse className="custom-class" />);

    expect(screen.getByTestId('prediction-pulse')).toHaveClass('custom-class');
  });

  it('formats large counts with locale separators', () => {
    vi.mocked(usePredictionPulseModule.usePredictionPulse).mockReturnValue({
      count: 1234,
      flashing: false,
      isLive: true,
    });

    render(<PredictionPulse />);

    expect(screen.getByText('1,234')).toBeInTheDocument();
  });

  it('provides accessible label for screen readers', () => {
    vi.mocked(usePredictionPulseModule.usePredictionPulse).mockReturnValue({
      count: 7,
      flashing: false,
      isLive: true,
    });

    render(<PredictionPulse />);

    expect(screen.getByLabelText('7 recent predictions this session')).toBeInTheDocument();
  });

  it('uses singular form for count of 1', () => {
    vi.mocked(usePredictionPulseModule.usePredictionPulse).mockReturnValue({
      count: 1,
      flashing: false,
      isLive: true,
    });

    render(<PredictionPulse />);

    expect(screen.getByLabelText('1 recent prediction this session')).toBeInTheDocument();
  });
});
