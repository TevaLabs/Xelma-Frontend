import type React from 'react';
import { StakePresets } from '../components/StakePresets';

export default {
  title: 'Glass Card Primitives/StakePresets',
  decorators: [
    (Story: React.FC) => (
      <div style={{ background: '#0A0F1A', padding: '24px', minHeight: '200px' }}>
        <Story />
      </div>
    ),
  ],
};

/** Connected wallet with plenty of balance — no preset needs clamping. */
export const Default = () => (
  <StakePresets balance="500" connected onSelect={() => {}} />
);

/** Wallet not connected — every preset button is disabled. */
export const Disabled = () => (
  <StakePresets balance={null} connected={false} onSelect={() => {}} />
);

/**
 * Balance is below the 50 and 100 fixed presets, so those (and MAX) clamp to
 * what's actually spendable instead of their face amount.
 */
export const ClampedMax = () => (
  <StakePresets balance="30" connected onSelect={() => {}} />
);
