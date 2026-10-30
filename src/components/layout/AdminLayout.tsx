import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, FileText, Image as ImageIcon, Menu as MenuIcon,
  Users, Settings, Puzzle, ChevronDown, Plus, LogOut, Check, Globe,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/components/ui/Toast';
import { Modal } from '@/components/ui/Modal';
import { createSiteWithAdmin, seedDefaultContentTypes } from '@/lib/api';
import { userMessage } from '@/lib/errors';

export function AdminLayout() {
  const { user, sites, activeSite, activeRole, setActiveSiteId, refreshSites, signOut } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [siteMenuOpen, setSiteMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [newSiteOpen, setNewSiteOpen] = useState(false);
  const [newSiteName, setNewSiteName] = useState('');
  const [newSiteDomain, setNewSiteDomain] = useState('');
  const [creating, setCreating] = useState(false);

  const navItems = [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/content-types', label: 'Content Types', icon: FileText },
    { to: '/media', label: 'Media', icon: ImageIcon },
    { to: '/menu', label: 'Navigation', icon: MenuIcon },
    { to: '/team', label: 'Team', icon: Users },
    { to: '/plugins', label: 'Plugins', icon: Puzzle },
    { to: '/settings', label: 'Settings', icon: Settings },
  ];

  async function handleCreateSite() {
    if (!newSiteName.trim()) return;
    setCreating(true);
    try {
      const siteId = await createSiteWithAdmin({ name: newSiteName.trim(), domain: newSiteDomain.trim() || undefined });
      await seedDefaultContentTypes(siteId);
      await refreshSites(siteId);
      toast.show('Site created successfully');
      setNewSiteOpen(false);
      setNewSiteName('');
      setNewSiteDomain('');
      navigate('/');
    } catch (err) {
      toast.show(userMessage(err, 'Could not create the site. Try again.'), 'error');
    } finally {
      setCreating(false);
    }
  }

  async function handleSignOut() {
    await signOut();
    navigate('/login');
  }

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <aside className="w-64 bg-white border-r border-slate-200 flex flex-col flex-shrink-0">
        <div className="px-4 py-4 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center">
              <Globe className="w-4 h-4 text-white" />
            </div>
            <span className="font-semibold text-slate-900 text-sm">Studio CMS</span>
          </div>
        </div>

        <div className="relative px-3 py-3 border-b border-slate-200">
          <button
            onClick={() => setSiteMenuOpen((v) => !v)}
            className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg hover:bg-slate-100 transition-colors text-left"
          >
            <div className="min-w-0">
              <p className="text-xs text-slate-400 font-medium">Current site</p>
              <p className="text-sm font-semibold text-slate-900 truncate">
                {activeSite?.name ?? 'Select site'}
              </p>
            </div>
            <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${siteMenuOpen ? 'rotate-180' : ''}`} />
          </button>

          {siteMenuOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setSiteMenuOpen(false)} />
              <div className="absolute left-3 right-3 top-full mt-1 z-20 bg-white rounded-xl shadow-lg border border-slate-200 py-1.5 animate-fade-in">
                {sites.map((site) => (
                  <button
                    key={site.id}
                    onClick={() => {
                      setActiveSiteId(site.id);
                      setSiteMenuOpen(false);
                    }}
                    className="w-full flex items-center justify-between px-3 py-2 hover:bg-slate-50 text-left"
                  >
                    <span className="text-sm font-medium text-slate-700 truncate">{site.name}</span>
                    {activeSite?.id === site.id && <Check className="w-4 h-4 text-blue-600 flex-shrink-0" />}
                  </button>
                ))}
                <div className="border-t border-slate-100 mt-1 pt-1">
                  <button
                    onClick={() => {
                      setSiteMenuOpen(false);
                      setNewSiteOpen(true);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 hover:bg-slate-50 text-left text-sm font-medium text-blue-600"
                  >
                    <Plus className="w-4 h-4" />
                    New site
                  </button>
                </div>
              </div>
            </>
          )}
        </div>

        <nav className="flex-1 px-3 py-3 space-y-1 overflow-y-auto">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? 'sidebar-link-active' : ''}`
              }
            >
              <Icon className="w-4 h-4" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="px-3 py-3 border-t border-slate-200">
          <div className="relative">
            <button
              onClick={() => setUserMenuOpen((v) => !v)}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-slate-100 transition-colors text-left"
            >
              <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-sm font-semibold text-slate-600">
                {user?.email?.charAt(0).toUpperCase() ?? '?'}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-slate-700 truncate">{user?.email}</p>
                <p className="text-xs text-slate-400 capitalize">{activeRole ?? 'member'}</p>
              </div>
              <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${userMenuOpen ? 'rotate-180' : ''}`} />
            </button>

            {userMenuOpen && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setUserMenuOpen(false)} />
                <div className="absolute bottom-full left-0 right-0 mb-1 z-20 bg-white rounded-xl shadow-lg border border-slate-200 py-1.5 animate-fade-in">
                  <button
                    onClick={() => {
                      setUserMenuOpen(false);
                      void handleSignOut();
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 hover:bg-slate-50 text-left text-sm font-medium text-slate-700"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign out
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto">
        <Outlet />
      </main>

      <Modal open={newSiteOpen} onClose={() => setNewSiteOpen(false)} title="Create a new site" size="sm">
        <div className="space-y-4">
          <div>
            <label className="label" htmlFor="site-name">Site name</label>
            <input
              id="site-name"
              className="input"
              value={newSiteName}
              onChange={(e) => setNewSiteName(e.target.value)}
              placeholder="Acme Inc."
              autoFocus
            />
          </div>
          <div>
            <label className="label" htmlFor="site-domain">Domain (optional)</label>
            <input
              id="site-domain"
              className="input"
              value={newSiteDomain}
              onChange={(e) => setNewSiteDomain(e.target.value)}
              placeholder="acme.com"
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button className="btn btn-secondary" onClick={() => setNewSiteOpen(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleCreateSite} disabled={creating || !newSiteName.trim()}>
              {creating ? 'Creating...' : 'Create site'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
