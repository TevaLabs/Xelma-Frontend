import { useEffect, useState, useMemo, useRef, useCallback, type KeyboardEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useVirtualizer } from '@tanstack/react-virtual';
import clsx from 'clsx';
import { ArrowDown, ArrowUp, ArrowUpDown, Crown } from 'lucide-react';
import IdenticonAvatar from './IdenticonAvatar';
import { leaderboardApi, type LeaderboardEntry } from '../lib/api-client';
import { useWalletStore, selectIsWalletConnected } from '../store/useWalletStore';
import { ErrorState, EmptyState } from './ui/StatusStates';
import { PanelHeader } from './ui/PanelHeader';
import { formatVXLM } from '../lib/utils';
import { TRANSITION, TRANSITION_COLORS, TRANSFORM_TRANSITION } from '../utils/motion';
import { useDocumentTitle, ROUTE_TITLES } from '../hooks/useDocumentTitle';

// ---------------------------------------------------------------------------
// Types & constants
// ---------------------------------------------------------------------------

const FILTER_OPTIONS = ['all', 'daily', 'weekly', 'monthly'] as const;
type FilterOption = typeof FILTER_OPTIONS[number];

const FILTER_PARAM = 'filter';
const ROW_HEIGHT = 80; // px – fixed height for every virtualised row
const OVERSCAN = 5;

function isValidFilter(value: string | null): value is FilterOption {
  return FILTER_OPTIONS.includes(value as FilterOption);
}

interface LeaderboardUser {
  id: string;
  name: string;
  avatar: string;
  xlm: number;
}

type SortField = 'rank' | 'score';
type SortDirection = 'asc' | 'desc';

function mapEntryToUser(entry: LeaderboardEntry, index: number): LeaderboardUser {
  const id = String(entry.id ?? entry.userId ?? index);
  const name = entry.username ?? entry.name ?? 'Anonymous';
  const xlm = Number(entry.xlm ?? entry.score ?? 0);
  const avatar = entry.avatar && typeof entry.avatar === 'string' ? entry.avatar : '';
  return { id, name, avatar, xlm };
}

// ---------------------------------------------------------------------------
// Loading skeleton (#1162) — mirrors the podium + ranked-list layout so data
// replaces placeholders in place instead of causing a layout jump.
// ---------------------------------------------------------------------------

const PODIUM_SKELETON_SIZES = ['w-24 h-24', 'w-32 h-32', 'w-24 h-24'];

function LeaderboardSkeleton({ loadingMessage }: { loadingMessage: string }) {
  return (
    <div role="status" aria-busy="true" aria-label={loadingMessage} className="min-h-[40vh]">
      <div
        className="flex flex-col md:flex-row items-end justify-center gap-6 mb-16 mt-24"
        aria-hidden="true"
      >
        {PODIUM_SKELETON_SIZES.map((size, index) => (
          <div key={index} className="flex flex-col items-center w-full md:w-1/3">
            <div className={clsx(size, 'rounded-full bg-white/5 animate-pulse mb-4')} />
            <div className="h-4 w-20 rounded bg-white/5 animate-pulse mb-2" />
            <div className="h-5 w-16 rounded-full bg-white/5 animate-pulse" />
          </div>
        ))}
      </div>
      <div className="max-w-3xl mx-auto space-y-3" aria-hidden="true">
        {Array.from({ length: 5 }).map((_, index) => (
          <div
            key={index}
            className="rounded-2xl bg-white/5 animate-pulse"
            style={{ height: ROW_HEIGHT - 12 }}
          />
        ))}
      </div>
      <p className="sr-only">{loadingMessage}</p>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

const Leaderboard = () => {
  useDocumentTitle(ROUTE_TITLES.leaderboard);
  const { t } = useTranslation();
  const [users, setUsers] = useState<LeaderboardUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sortField, setSortField] = useState<SortField>('rank');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');

  // ── #203: URL query param for filter ──────────────────────────────────────
  const [searchParams, setSearchParams] = useSearchParams();
  const rawFilter = searchParams.get(FILTER_PARAM);
  const activeFilter: FilterOption = isValidFilter(rawFilter) ? rawFilter : 'all';

  const setFilter = useCallback(
    (next: FilterOption) => {
      setSearchParams(
        (prev) => {
          const updated = new URLSearchParams(prev);
          updated.set(FILTER_PARAM, next);
          return updated;
        },
        { replace: true }
      );
    },
    [setSearchParams]
  );

  // ── #429: keyboard-roving filter tabs (WAI-ARIA Tabs pattern, automatic
  // activation) — exactly one tab is tabbable (the active one) at a time;
  // Left/Right (and Up/Down) rove focus and select, Home/End jump to the
  // first/last tab. Mouse clicks are untouched (still call setFilter directly).
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const handleTabKeyDown = useCallback(
    (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
      let nextIndex: number | null = null;

      switch (event.key) {
        case 'ArrowRight':
        case 'ArrowDown':
          nextIndex = (index + 1) % FILTER_OPTIONS.length;
          break;
        case 'ArrowLeft':
        case 'ArrowUp':
          nextIndex = (index - 1 + FILTER_OPTIONS.length) % FILTER_OPTIONS.length;
          break;
        case 'Home':
          nextIndex = 0;
          break;
        case 'End':
          nextIndex = FILTER_OPTIONS.length - 1;
          break;
        default:
          return;
      }

      event.preventDefault();
      const nextOption = FILTER_OPTIONS[nextIndex];
      setFilter(nextOption);
      tabRefs.current[nextIndex]?.focus();
    },
    [setFilter]
  );

  // ── Data fetch ─────────────────────────────────────────────────────────────
  const fetchLeaderboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await leaderboardApi.getLeaderboard('UP_DOWN');
      const mapped = (Array.isArray(data) ? data : []).map(mapEntryToUser);
      setUsers(mapped);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load leaderboard');
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchLeaderboard();
  }, [fetchLeaderboard]);

  // ── Wallet ─────────────────────────────────────────────────────────────────
  const walletPublicKey = useWalletStore((s) => s.publicKey);
  const isWalletConnected = useWalletStore(selectIsWalletConnected);

  // ── Sorting & derived data ─────────────────────────────────────────────────
  const sortedUsers = useMemo(() => [...users].sort((a, b) => b.xlm - a.xlm), [users]);

  const currentUser = useMemo(() => {
    if (!walletPublicKey) return null;
    return sortedUsers.find((u) => u.id === walletPublicKey) ?? null;
  }, [sortedUsers, walletPublicKey]);

  const currentUserRank = currentUser
    ? sortedUsers.findIndex((u) => u.id === currentUser.id) + 1
    : null;

  const walletShortAddress = walletPublicKey
    ? `${walletPublicKey.slice(0, 4)}...${walletPublicKey.slice(-4)}`
    : t('leaderboard.walletSummary.fallbackWallet');

  const topThree = sortedUsers.slice(0, 3);
  const rankedRestUsers = useMemo(
    () => sortedUsers.slice(3).map((user, index) => ({ ...user, rank: index + 4 })),
    [sortedUsers]
  );

  const displayedRestUsers = useMemo(() => {
    const items = [...rankedRestUsers];
    items.sort((a, b) => {
      const diff = sortField === 'rank' ? a.rank - b.rank : a.xlm - b.xlm;
      return sortDirection === 'asc' ? diff : -diff;
    });
    return items;
  }, [rankedRestUsers, sortField, sortDirection]);

  const handleSort = useCallback(
    (field: SortField) => {
      if (sortField === field) {
        setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
      } else {
        setSortField(field);
        setSortDirection(field === 'rank' ? 'asc' : 'desc');
      }
    },
    [sortField]
  );

  const renderSortIcon = (field: SortField) => {
    if (sortField !== field) {
      return <ArrowUpDown className="w-3.5 h-3.5 opacity-50" aria-hidden="true" />;
    }
    return sortDirection === 'asc' ? (
      <ArrowUp className="w-3.5 h-3.5 text-cyan-400" aria-hidden="true" />
    ) : (
      <ArrowDown className="w-3.5 h-3.5 text-cyan-400" aria-hidden="true" />
    );
  };

  const [rank1, rank2, rank3] = topThree;
  const podiumSlots = [
    { rank: 2, user: rank2, order: 'order-2 md:order-1', medal: 'Silver', avatarSize: 'w-24 h-24', border: 'border-4 border-[#C0C0C0]', barHeight: 'h-28' },
    { rank: 1, user: rank1, order: 'order-1 md:order-2 -mt-6 md:-mt-12 z-10', medal: 'Gold', avatarSize: 'w-32 h-32', border: 'border-[5px] border-[#FFD700]', barHeight: 'h-36' },
    { rank: 3, user: rank3, order: 'order-3 md:order-3', medal: 'Bronze', avatarSize: 'w-24 h-24', border: 'border-4 border-[#CD7F32]', barHeight: 'h-20' },
  ] as const;

  // ── #202: Virtualizer setup ────────────────────────────────────────────────
  const listRef = useRef<HTMLDivElement | null>(null);

  // eslint-disable-next-line react-hooks/incompatible-library -- useVirtualizer intentionally returns functions; React Compiler memoization skip is expected
  const rowVirtualizer = useVirtualizer({
    count: displayedRestUsers.length,
    getScrollElement: () => listRef.current,
    estimateSize: () => ROW_HEIGHT,
    overscan: OVERSCAN,
  });

  // ---------------------------------------------------------------------------
  // Loading / error states
  // ---------------------------------------------------------------------------

  const containerWrapper = (children: React.ReactNode) => (
    <div id="main-content" className="xelma-grid-bg min-h-screen text-[#F3F4F6] relative overflow-hidden px-4 pb-12 pt-8">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(44,75,253,0.15),_transparent_60%)]" />
      <div className="relative w-full max-w-4xl mx-auto">
        <h1 className="hero-headline text-3xl sm:text-4xl font-extrabold text-white text-center mb-16 tracking-tight">
          {t('leaderboard.title')}
        </h1>
        {children}
      </div>
    </div>
  );

  if (loading) {
    return containerWrapper(<LeaderboardSkeleton loadingMessage={t('leaderboard.loading')} />);
  }

  if (error) {
    return containerWrapper(
      <ErrorState message={error} onRetry={fetchLeaderboard} className="min-h-[40vh]" />
    );
  }

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------

  return (
    <div id="main-content" className="xelma-grid-bg min-h-screen text-[#F3F4F6] relative overflow-hidden px-4 pb-12 pt-8">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(44,75,253,0.15),_transparent_60%)]" />
      <div className="pointer-events-none absolute -left-24 top-32 h-80 w-80 rounded-full bg-cyan-500/5 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 top-16 h-96 w-96 rounded-full bg-[#2C4BFD]/5 blur-3xl" />

      <div className="relative w-full max-w-4xl mx-auto">
        <PanelHeader
          variant="hero"
          className="mb-10"
          title={t('leaderboard.title')}
          action={
            <div
              role="tablist"
              aria-label={t('leaderboard.timeRangeFilter')}
              className="flex justify-center gap-2 flex-wrap"
            >
              {FILTER_OPTIONS.map((opt, index) => (
                <button
                  key={opt}
                  ref={(el) => {
                    tabRefs.current[index] = el;
                  }}
                  type="button"
                  role="tab"
                  aria-selected={activeFilter === opt}
                  tabIndex={activeFilter === opt ? 0 : -1}
                  onClick={() => setFilter(opt)}
                  onKeyDown={(event) => handleTabKeyDown(event, index)}
                  className={clsx(
                    'rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-wider transition-colors',
                    activeFilter === opt
                      ? 'bg-cyan-500 text-white shadow-[0_0_12px_rgba(6,182,212,0.5)]'
                      : 'glass-card text-gray-400 hover:text-white hover:border-cyan-500/40'
                  )}
                >
                  {t(`leaderboard.filters.${opt}`)}
                </button>
              ))}
            </div>
          }
        />

        {/* ── Sticky current-user summary (#202 preserved) ── */}
        {isWalletConnected && (
          <div
            className={clsx(
              `mb-8 rounded-2xl glass-card p-5 lg:sticky lg:top-20 lg:z-20 ${TRANSITION}`,
              currentUser ? 'accent-border-teal' : ''
            )}
          >
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#22d3ee]">
                  {t('leaderboard.walletSummary.heading')}
                </p>
                <p className="mt-2 text-lg font-bold text-white">
                  {currentUser ? currentUser.name : walletShortAddress}
                </p>
              </div>
              <div className="text-left md:text-right">
                <p className="text-sm font-semibold text-cyan-200">
                  {currentUser
                    ? t('leaderboard.walletSummary.rank', { rank: currentUserRank })
                    : t('leaderboard.walletSummary.unranked')}
                </p>
                <p className="text-sm text-gray-400">
                  {currentUser
                    ? formatVXLM(currentUser.xlm)
                    : t('leaderboard.walletSummary.unrankedSubtitle')}
                </p>
              </div>
            </div>
            <div className="mt-4 text-xs text-gray-400 border-t border-white/5 pt-3">
              {currentUser
                ? t('leaderboard.walletSummary.rankedHint')
                : t('leaderboard.walletSummary.unrankedHint')}
            </div>
          </div>
        )}

        {/* ── Podium ── */}
        <div
          className="flex flex-col md:flex-row items-end justify-center gap-6 mb-16 mt-24"
          aria-label={t('leaderboard.podiumAriaLabel')}
        >
          {podiumSlots.map(({ rank, user, order, medal, avatarSize, border, barHeight }) => user && (
            <div key={rank} className={`${order} flex flex-col items-center w-full md:w-1/3 group`}>
              <div className={`relative ${rank === 1 ? 'mb-5' : 'mb-4'} ${TRANSFORM_TRANSITION} md:group-hover:-translate-y-2`}>
                <div className={`${avatarSize} ${border} rounded-full overflow-hidden shadow-[0_0_20px_rgba(6,182,212,0.2)] z-10 relative bg-[#111827] ring-2 ring-cyan-400/20 ring-offset-2 ring-offset-[#0A0F1A]`}>
                  {user.avatar ? (
                    <img src={user.avatar} alt={`${medal} medal: ${user.name}`} className="w-full h-full object-cover" />
                  ) : (
                    <IdenticonAvatar address={user.id} name={user.name} className="w-full h-full object-cover" />
                  )}
                </div>
                <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 bg-cyan-500 text-white text-sm font-extrabold py-1 px-3.5 rounded-full shadow-[0_0_14px_rgba(6,182,212,0.45)] z-20 whitespace-nowrap min-w-[32px] text-center border-2 border-[#0A0F1A]">
                  #{rank}
                </div>
                {rank === 1 && (
                  <div className="absolute -top-8 left-1/2 -translate-x-1/2 text-[#FFD700] animate-bounce drop-shadow-[0_0_10px_rgba(255,215,0,0.8)]" aria-hidden="true">
                    <Crown size={36} fill="currentColor" />
                  </div>
                )}
              </div>
              <p className={`font-bold text-white ${rank === 1 ? 'text-2xl' : 'text-lg'} mb-1 group-hover:text-cyan-200 ${TRANSITION_COLORS}`}>
                {user.name}
              </p>
              <p className="text-cyan-300 font-bold text-sm bg-cyan-500/10 border border-cyan-500/25 px-3.5 py-1 rounded-full shadow-[0_0_10px_rgba(6,182,212,0.08)]">
                {formatVXLM(user.xlm)}
              </p>
              <div className={`w-full ${barHeight} glass-card bg-gradient-to-t from-cyan-500/20 via-cyan-500/5 to-slate-900/40 rounded-t-2xl border-b-0 border-cyan-500/20 mt-4 hidden md:block shadow-[0_-4px_20px_rgba(6,182,212,0.08)]`} />
            </div>
          ))}
        </div>

        {/* ── #202: Virtualised ranked list ── */}
        {displayedRestUsers.length > 0 ? (
          <div className="max-w-3xl mx-auto">
            <div
              role="row"
              className="mb-3 grid grid-cols-[auto_1fr_auto] items-center gap-6 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-gray-400"
            >
              <div
                role="columnheader"
                aria-sort={
                  sortField === 'rank'
                    ? sortDirection === 'asc'
                      ? 'ascending'
                      : 'descending'
                    : 'none'
                }
              >
                <button
                  type="button"
                  onClick={() => handleSort('rank')}
                  className="inline-flex items-center gap-1 hover:text-cyan-300 transition-colors cursor-pointer"
                  aria-label={t('leaderboard.sortByRank')}
                >
                  <span>{t('leaderboard.columns.rank')}</span>
                  {renderSortIcon('rank')}
                </button>
              </div>
              <div role="columnheader">
                <span>{t('leaderboard.columns.player')}</span>
              </div>
              <div
                role="columnheader"
                className="text-right"
                aria-sort={
                  sortField === 'score'
                    ? sortDirection === 'asc'
                      ? 'ascending'
                      : 'descending'
                    : 'none'
                }
              >
                <button
                  type="button"
                  onClick={() => handleSort('score')}
                  className="inline-flex items-center gap-1 hover:text-cyan-300 transition-colors cursor-pointer"
                  aria-label={t('leaderboard.sortByScore')}
                >
                  <span>{t('leaderboard.columns.score')}</span>
                  {renderSortIcon('score')}
                </button>
              </div>
            </div>
            <div
              ref={listRef}
              className="overflow-auto"
              style={{ height: Math.min(displayedRestUsers.length * ROW_HEIGHT, 600) }}
              aria-label={t('leaderboard.rankedListAriaLabel')}
            >
              <ul
                style={{ height: rowVirtualizer.getTotalSize(), position: 'relative' }}
              >
                {rowVirtualizer.getVirtualItems().map((virtualRow) => {
                  const user = displayedRestUsers[virtualRow.index];
                  const isCurrent = currentUser?.id === user.id;

                  return (
                    <li
                      key={user.id}
                      style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '100%',
                        height: `${virtualRow.size}px`,
                        transform: `translateY(${virtualRow.start}px)`,
                        padding: '0 0 12px 0',
                      }}
                    >
                      <div
                        className={clsx(
                          `flex flex-col items-center gap-3 md:flex-row md:justify-between md:gap-0 rounded-2xl p-4 shadow-sm group h-full ${TRANSITION}`,
                          isCurrent
                            ? 'glass-card accent-border-teal bg-cyan-500/5'
                            : 'glass-card hover:bg-white/5 hover:border-cyan-500/30 hover:shadow-[0_0_15px_rgba(6,182,212,0.08)] transform hover:-translate-y-0.5'
                        )}
                      >
                        <div className="flex items-center gap-6 w-full justify-center md:justify-start">
                          <span className="text-cyan-400/60 font-bold text-lg w-8 text-center tabular-nums">
                            {user.rank}
                          </span>
                          <div className="w-12 h-12 rounded-full overflow-hidden bg-slate-900 border border-white/10 group-hover:border-cyan-500/30 transition-colors shrink-0">
                            {user.avatar ? (
                              <img
                                src={user.avatar}
                                alt={user.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <IdenticonAvatar address={user.id} name={user.name} className="w-full h-full object-cover" />
                            )}
                          </div>
                          <span className="font-bold text-white text-lg group-hover:text-cyan-200 transition-colors truncate">
                            {user.name}
                          </span>
                        </div>
                        <div className="text-center md:text-right w-full md:w-auto mt-2 md:mt-0 bg-cyan-950/30 border border-cyan-500/20 px-4 py-2 rounded-xl shadow-[0_0_12px_rgba(6,182,212,0.05)] shrink-0">
                          <span className="font-bold text-cyan-300 text-lg tabular-nums">
                            {formatVXLM(user.xlm)}
                          </span>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        ) : sortedUsers.length === 0 ? (
          <EmptyState
            title={t('leaderboard.emptyState.title')}
            message={t('leaderboard.emptyState.message')}
            className="max-w-xl mx-auto"
          />
        ) : null}
      </div>
    </div>
  );
};

export default Leaderboard;