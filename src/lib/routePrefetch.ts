/**
 * Route chunk prefetching.
 *
 * The Dashboard is a lazy route, so a first visit pays for its chunk only after the click.
 * The Landing call to action calls `prefetchDashboard` when it is hovered, touched or
 * focused, so the chunk is usually loaded by the time the route renders.
 *
 * `App.tsx` builds its `lazy()` Dashboard from the same `loadDashboardPage`, so the dynamic
 * import runs once and the chunk is requested once, however many times it is asked for.
 * The import stays dynamic, so the build still emits a separate Dashboard chunk.
 */
type DashboardModule = typeof import('../pages/Dashboard');

let dashboardLoad: Promise<DashboardModule> | null = null;

export function loadDashboardPage(): Promise<DashboardModule> {
  if (dashboardLoad === null) {
    dashboardLoad = import('../pages/Dashboard').catch((error: unknown) => {
      // A failed chunk request is not remembered, so the next attempt can retry.
      dashboardLoad = null;
      throw error;
    });
  }
  return dashboardLoad;
}

/** Starts loading the Dashboard chunk. Best effort: a failure here is not reported. */
export function prefetchDashboard(): void {
  loadDashboardPage().catch(() => {
    // The route's own lazy load reports real failures.
  });
}
