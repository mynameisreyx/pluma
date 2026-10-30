import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { FullPageSpinner } from '@/components/ui/Spinner';

export function RequireAuth() {
  const { user, authReady, sitesStatus, sites, signOut } = useAuth();
  const location = useLocation();

  if (!authReady || sitesStatus === 'loading') {
    return <FullPageSpinner message="Loading your workspace..." />;
  }

  if (!user) return <Navigate to="/login" replace />;

  if (sitesStatus === 'error') {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="card p-8 max-w-md text-center">
          <h1 className="text-lg font-semibold text-slate-900">We could not load your workspace</h1>
          <p className="text-sm text-slate-600 mt-2">Check your connection and try again.</p>
          <div className="flex justify-center gap-3 mt-6">
            <button className="btn btn-secondary" onClick={() => window.location.reload()}>
              Try again
            </button>
            <button className="btn btn-ghost" onClick={() => void signOut()}>
              Sign out
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (sites.length === 0 && location.pathname !== '/onboarding') {
    return <Navigate to="/onboarding" replace />;
  }

  return <Outlet />;
}
