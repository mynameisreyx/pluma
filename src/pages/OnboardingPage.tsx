import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Globe, ArrowRight, Sparkles } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/components/ui/Toast';
import { createSiteWithAdmin, seedDefaultContentTypes } from '@/lib/api';
import { userMessage } from '@/lib/errors';

export function OnboardingPage() {
  const { refreshSites } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [domain, setDomain] = useState('');
  const [tagline, setTagline] = useState('');
  const [creating, setCreating] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setCreating(true);
    try {
      const siteId = await createSiteWithAdmin({
        name: name.trim(),
        domain: domain.trim() || undefined,
        tagline: tagline.trim() || undefined,
      });
      await seedDefaultContentTypes(siteId);
      await refreshSites(siteId);
      toast.show('Welcome to your new site!');
      navigate('/');
    } catch (err) {
      toast.show(userMessage(err, 'Could not create your site. Please try again.'), 'error');
    } finally {
      setCreating(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <div className="w-full max-w-lg">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center">
            <Globe className="w-5 h-5 text-white" />
          </div>
          <span className="text-lg font-semibold text-slate-900">Studio CMS</span>
        </div>

        <div className="card p-8">
          <div className="flex items-center gap-2 text-blue-600 mb-2">
            <Sparkles className="w-4 h-4" />
            <span className="text-sm font-medium">Let's get started</span>
          </div>
          <h1 className="text-2xl font-semibold text-slate-900">Create your first site</h1>
          <p className="text-sm text-slate-600 mt-1.5">
            Set up your site with default content types — Pages, Blog Posts, Services, and Team Members — ready to go.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="label" htmlFor="onb-name">Site name</label>
              <input
                id="onb-name"
                className="input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Acme Inc."
                autoFocus
              />
            </div>
            <div>
              <label className="label" htmlFor="onb-domain">Domain (optional)</label>
              <input
                id="onb-domain"
                className="input"
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
                placeholder="acme.com"
              />
            </div>
            <div>
              <label className="label" htmlFor="onb-tagline">Tagline (optional)</label>
              <input
                id="onb-tagline"
                className="input"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                placeholder="Building things that matter"
              />
            </div>
            <button type="submit" className="btn btn-primary btn-lg w-full" disabled={creating || !name.trim()}>
              {creating ? 'Setting up your site...' : 'Create site'}
              {!creating && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
