import type React from 'react';
import type { StoryFn } from '@storybook/react';
import EmptyState from '../components/EmptyState';
import {
  NoHistoryIllustration,
  NoRoundsIllustration,
  OfflineIllustration,
} from '../components/icons/StellarIllustrations';

export default {
  title: 'Glass Card Primitives/EmptyState',
  component: EmptyState,
  argTypes: {
    title: { control: 'text' },
    description: { control: 'text' },
    className: { control: 'text' },
  },
  decorators: [
    (Story: React.FC) => (
      <div style={{ background: '#0A0F1A', padding: '24px', minHeight: '300px' }}>
        <Story />
      </div>
    ),
  ],
};

export const Default: StoryFn<typeof EmptyState> = (args) => <EmptyState {...args} />;

export const WithTitle: StoryFn<typeof EmptyState> = (args) => (
  <EmptyState
    {...args}
    title={args.title ?? 'No Rounds Available'}
    description={args.description ?? 'Check back soon for new prediction rounds.'}
  />
);

export const NoRounds: StoryFn<typeof EmptyState> = (args) => (
  <EmptyState
    {...args}
    title={args.title ?? 'No Active Rounds'}
    description={args.description ?? 'There are no open prediction rounds on the dashboard right now.'}
    icon={<NoRoundsIllustration size={96} />}
    action={
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
        <button type="button" style={{ padding: '8px 16px', borderRadius: 8 }}>
          Create Round
        </button>
        <button type="button" style={{ padding: '8px 16px', borderRadius: 8, opacity: 0.8 }}>
          View Archive
        </button>
      </div>
    }
  />
);

export const NoHistory: StoryFn<typeof EmptyState> = (args) => (
  <EmptyState
    {...args}
    title={args.title ?? 'No Activity Yet'}
    description={args.description ?? 'Your prediction history will appear here once you participate.'}
    icon={<NoHistoryIllustration size={96} />}
    action={
      <button type="button" style={{ padding: '8px 16px', borderRadius: 8 }}>
        Make a Prediction
      </button>
    }
  />
);

export const ChatOffline: StoryFn<typeof EmptyState> = (args) => (
  <EmptyState
    {...args}
    title={args.title ?? 'Chat Offline'}
    description={args.description ?? 'Unable to reach the live chat channel. Reconnect or browse rounds.'}
    icon={<OfflineIllustration size={96} />}
    action={
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
        <button type="button" style={{ padding: '8px 16px', borderRadius: 8 }}>
          Reconnect
        </button>
        <button type="button" style={{ padding: '8px 16px', borderRadius: 8, opacity: 0.8 }}>
          Open Dashboard
        </button>
      </div>
    }
  />
);
