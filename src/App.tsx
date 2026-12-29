import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Toaster } from 'sonner';
import Navbar from './components/Navbar';
import CommandPalette from './components/CommandPalette';
import PageSkeleton from './components/PageSkeleton';
import RouteProgressBar from './components/RouteProgressBar';
import RouteTransition from './components/RouteTransition';
import Landing from './pages/Landing';
import { loadDashboardPage } from './lib/routePrefetch';
import NotFound from './pages/NotFound';
import RouteFallback from './components/RouteFallback';
import LazyBoundary from './components/LazyBoundary';
import ErrorBoundary from './components/ErrorBoundary';
import { OfflineBanner } from './components/OfflineBanner';
import { ApiUrlBanner, logApiUrlMisconfigOnce } from './components/ApiUrlBanner';
import Footer from './components/Footer';

logApiUrlMisconfigOnce();
import OnboardingChecklist from './components/OnboardingChecklist';
const Dashboard = lazy(loadDashboardPage);
const Leaderboard = lazy(() => import(/* webpackChunkName: "leaderboard" */ './components/Leaderboard'));
const LearnPage = lazy(() => import(/* webpackChunkName: "learn" */ './pages/Learn'));
const Connect = lazy(() => import('./pages/Connect'));
const Profile = lazy(() => import('./pages/Profile'));
const Pools = lazy(() => import('./pages/Pools'));
const Tournament = lazy(() => import(/* webpackChunkName: "tournament" */ './pages/Tournament'));
const Settings = lazy(() => import('./pages/Settings'));
const PublicProfile = lazy(() => import('./pages/PublicProfile'));

function App() {
  const { pathname } = useLocation();
  // Landing renders its own Footer at the bottom of its bespoke layout.
  // All other routes share the global session footer for consistent branding.
  const showGlobalFooter = pathname !== '/';

  return (
    <div className="flex min-h-screen flex-col bg-[#0A0F1A] font-sans text-[#F3F4F6]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:z-[9999] focus:top-4 focus:left-4 focus:rounded-lg focus:bg-cyan-500 focus:px-4 focus:py-2 focus:text-white focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-[#0A0F1A]"
      >
        Skip to main content
      </a>
      <OfflineBanner />
      <ApiUrlBanner />
      <RouteProgressBar />
      <Navbar />
      <CommandPalette />
      <ErrorBoundary>
        <LazyBoundary>
          <Suspense fallback={<RouteFallback />}>
            <RouteTransition>
              <Routes>
                <Route path="/" element={<Landing />} />
                <Route path="/dashboard" element={<Suspense fallback={<PageSkeleton type="dashboard" />}><Dashboard /></Suspense>} />
                {/* /play is deprecated: its high-value panels (price chart, round
                    timeline, chat, end-round modal) now live in /dashboard. */}
                <Route path="/play" element={<Navigate to="/dashboard" replace />} />
                <Route path="/leaderboard" element={<Suspense fallback={<PageSkeleton type="leaderboard" />}><Leaderboard /></Suspense>} />
                <Route path="/learn" element={<Suspense fallback={<PageSkeleton type="learn" />}><LearnPage /></Suspense>} />
                <Route path="/connect" element={<Connect />} />
                <Route path="/pools" element={<Pools />} />
                <Route path="/tournament" element={<Suspense fallback={<PageSkeleton type="tournament" />}><Tournament /></Suspense>} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/u/:handle" element={<PublicProfile />} />
                <Route path="/settings" element={<Suspense fallback={<PageSkeleton type="settings" />}><Settings /></Suspense>} />
                {/* Single catch-all: any unmatched path renders NotFound. */}
                <Route path="*" element={<NotFound />} />
              </Routes>
            </RouteTransition>
          </Suspense>
        </LazyBoundary>
      </ErrorBoundary>
      {showGlobalFooter && <Footer />}
      <Toaster richColors position="top-center" theme="dark" />
      <OnboardingChecklist />
    </div>
  );
}

export default App;
