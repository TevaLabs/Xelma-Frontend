import type React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import * as stories from '../HudStatusRow.stories';

type StoryWithDecorators = React.FC & {
  decorators?: Array<(Story: React.FC) => React.JSX.Element | null>;
};

function renderStory(story: StoryWithDecorators) {
  const Decorated = (story.decorators ?? []).reduce<React.FC>(
    (Inner, decorator) => {
      const Wrapped = () => decorator(Inner);
      return Wrapped;
    },
    story,
  );
  return render(<Decorated />);
}

const row = () => screen.getByRole('status', { name: 'Platform status' });

describe('HudStatusRow stories', () => {
  it('Connected seeds an active round, connected wallet and live stream', () => {
    renderStory(stories.Connected);
    expect(row()).toHaveAttribute('data-round-active', 'true');
    expect(row()).toHaveAttribute('data-wallet-connected', 'true');
    expect(row()).toHaveAttribute('data-stream-status', 'connected');
    expect(row()).toHaveAttribute('data-player-count', '128');
  });

  it('Reconnecting seeds a reconnecting socket and loading round', () => {
    renderStory(stories.Reconnecting);
    expect(row()).toHaveAttribute('data-stream-status', 'reconnecting');
    expect(row()).toHaveAttribute('data-round-loading', 'true');
  });

  it('WalletError seeds a wallet error state', () => {
    renderStory(stories.WalletError);
    expect(row()).toHaveAttribute('data-wallet-status', 'error');
    expect(row()).toHaveAttribute('data-wallet-connected', 'false');
  });

  it('InactiveRound seeds no active round and no players', () => {
    renderStory(stories.InactiveRound);
    expect(row()).toHaveAttribute('data-round-active', 'false');
    expect(row()).toHaveAttribute('data-round-loading', 'false');
    expect(row()).toHaveAttribute('data-player-count', '0');
  });

  it('Offline seeds a disconnected socket', () => {
    renderStory(stories.Offline);
    expect(row()).toHaveAttribute('data-stream-status', 'disconnected');
  });
});
