import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { ToastProvider } from '@/components/ui/Toast';
import { AuthPage } from '@/pages/AuthPage';
import { RequireAuth } from '@/components/routing/RequireAuth';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { OnboardingPage } from '@/pages/OnboardingPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { ContentListPage } from '@/pages/ContentListPage';
import { ContentEditorPage } from '@/pages/ContentEditorPage';
import { ContentTypesPage } from '@/pages/ContentTypesPage';
import { MediaPage } from '@/pages/MediaPage';
import { MenuPage } from '@/pages/MenuPage';
import { TeamPage } from '@/pages/TeamPage';
import { SettingsPage } from '@/pages/SettingsPage';
import { PluginsPage } from '@/pages/PluginsPage';
import { PublicSiteRoute } from '@/components/public/PublicSiteRoute';

function AuthedRoutes() {
  const { sites } = useAuth();
  const hasSites = sites.length > 0;

  return (
    <Routes>
      <Route element={<RequireAuth />}>
        {!hasSites && <Route path="/onboarding" element={<OnboardingPage />} />}
        <Route element={<AdminLayout />}>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/onboarding" element={hasSites ? <Navigate to="/" replace /> : <OnboardingPage />} />
          <Route path="/content/:typeSlug" element={<ContentListPage />} />
          <Route path="/content/:typeSlug/new" element={<ContentEditorPage />} />
          <Route path="/content/:typeSlug/:itemId" element={<ContentEditorPage />} />
          <Route path="/content-types" element={<ContentTypesPage />} />
          <Route path="/media" element={<MediaPage />} />
          <Route path="/menu" element={<MenuPage />} />
          <Route path="/team" element={<TeamPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/plugins" element={<PluginsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/s/:siteId" element={<PublicSiteRoute />} />
            <Route path="/s/:siteId/:typeSlug" element={<PublicSiteRoute />} />
            <Route path="/s/:siteId/:typeSlug/:slug" element={<PublicSiteRoute />} />
            <Route path="/login" element={<AuthPage />} />
            <Route path="/*" element={<AuthedRoutes />} />
          </Routes>
        </BrowserRouter>
      </ToastProvider>
    </AuthProvider>
  );
}
