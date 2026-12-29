import type React from 'react';
import { LoadingState, ErrorState, EmptyState } from '../components/ui/StatusStates';

export default {
  title: 'Glass Card Primitives/StatusStates',
  decorators: [
    (Story: React.FC) => (
      <div style={{ background: '#0A0F1A', padding: '24px', minHeight: '300px' }}>
        <Story />
      </div>
    ),
  ],
};

// LoadingState variants
export const LoadingSpinner = () => <LoadingState />;
export const LoadingSpinnerCustomMessage = () => (
  <LoadingState message="Fetching predictions..." />
);
export const LoadingSkeleton = () => <LoadingState variant="skeleton" />;
export const LoadingSkeletonCustomLines = () => (
  <LoadingState variant="skeleton" skeletonLines={5} message="Building your feed..." />
);

// ErrorState variants
export const ErrorDefault = () => (
  <ErrorState message="Failed to load rounds. Please try again." />
);
export const ErrorWithRetry = () => (
  <ErrorState
    message="Unable to connect to the network."
    onRetry={() => alert('Retrying...')}
  />
);
export const ErrorCustomTitle = () => (
  <ErrorState
    title="Round Not Found"
    message="This prediction round no longer exists or has been removed."
    onRetry={() => alert('Retrying...')}
  />
);

// EmptyState variants
export const EmptyDefault = () => (
  <EmptyState title="Nothing Here" message="There is no content to display." />
);
export const EmptyNoRounds = () => (
  <EmptyState
    variant="no-rounds"
    title="No Active Rounds"
    message="Check back soon for new prediction rounds."
  />
);
export const EmptyNoHistory = () => (
  <EmptyState
    variant="no-history"
    title="No History Yet"
    message="Your completed predictions will appear here."
  />
);
export const EmptyOffline = () => (
  <EmptyState
    variant="offline"
    title="You're Offline"
    message="Please check your connection and try again."
  />
);
export const EmptyCustomIcon = () => (
  <EmptyState
    title="No Predictions"
    message="You haven't submitted any predictions yet."
    icon={<span style={{ fontSize: 40, marginBottom: 16, display: 'block' }}>🎯</span>}
  />
);
