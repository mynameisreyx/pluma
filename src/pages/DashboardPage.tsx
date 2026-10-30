import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText, Newspaper, Briefcase, Users, Image as ImageIcon,
  Plus, TrendingUp, Clock, CheckCircle, FileEdit, ExternalLink,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import { fetchDashboardStats, statusBadgeClass, type DashboardStats } from '@/lib/api';
import type { ContentItem, ContentType } from '@/types/database';
import { formatDate } from '@/lib/format';

export function DashboardPage() {
  const { activeSite } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [contentTypes, setContentTypes] = useState<ContentType[]>([]);
  const [recentItems, setRecentItems] = useState<ContentItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!activeSite) return;
    let cancelled = false;
    setLoading(true);

    (async () => {
      try {
        const [s, types, items] = await Promise.all([
          fetchDashboardStats(activeSite.id),
          supabase.from('content_types').select('*').eq('site_id', activeSite.id).order('name'),
          supabase
            .from('content_items')
            .select('*')
            .eq('site_id', activeSite.id)
            .order('updated_at', { ascending: false })
            .limit(5),
        ]);
        if (cancelled) return;
        setStats(s);
        setContentTypes((types.data ?? []) as ContentType[]);
        setRecentItems((items.data ?? []) as ContentItem[]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => { cancelled = true; };
  }, [activeSite]);

  if (loading || !activeSite) {
    return (
      <div className="flex items-center justify-center h-full py-20">
        <p className="text-sm text-slate-400">Loading dashboard...</p>
      </div>
    );
  }

  const statCards = [
    { label: 'Total Content', value: stats?.totalContent ?? 0, icon: FileEdit, color: 'text-blue-600 bg-blue-50' },
    { label: 'Published', value: stats?.publishedContent ?? 0, icon: CheckCircle, color: 'text-green-600 bg-green-50' },
    { label: 'Drafts', value: stats?.draftContent ?? 0, icon: Clock, color: 'text-amber-600 bg-amber-50' },
    { label: 'Content Types', value: stats?.totalContentTypes ?? 0, icon: FileText, color: 'text-teal-600 bg-teal-50' },
    { label: 'Media Files', value: stats?.totalMedia ?? 0, icon: ImageIcon, color: 'text-purple-600 bg-purple-50' },
    { label: 'Team Members', value: stats?.totalMembers ?? 0, icon: Users, color: 'text-rose-600 bg-rose-50' },
  ];

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      <div className="mb-8 flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">{activeSite.name}</h1>
          {activeSite.tagline && <p className="text-sm text-slate-500 mt-1">{activeSite.tagline}</p>}
        </div>
        <a
          href={`/s/${activeSite.id}`}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-secondary"
        >
          <ExternalLink className="w-4 h-4" />
          View site
        </a>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-8">
        {statCards.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="card p-4">
            <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${color}`}>
              <Icon className="w-4 h-4" />
            </div>
            <p className="text-2xl font-semibold text-slate-900 mt-3">{value}</p>
            <p className="text-xs text-slate-500 mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="card p-6 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-slate-900">Content Types</h2>
            <Link to="/content-types" className="text-sm text-blue-600 hover:text-blue-700 font-medium">
              Manage all
            </Link>
          </div>
          {contentTypes.length === 0 ? (
            <p className="text-sm text-slate-400 py-8 text-center">No content types yet.</p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {contentTypes.map((ct) => (
                <Link
                  key={ct.id}
                  to={`/content/${ct.slug}`}
                  className="flex items-center gap-3 p-3 rounded-lg border border-slate-200 hover:border-blue-300 hover:bg-blue-50/50 transition-colors group"
                >
                  <div className="w-9 h-9 rounded-lg bg-slate-100 group-hover:bg-blue-100 flex items-center justify-center transition-colors">
                    <FileText className="w-4 h-4 text-slate-500 group-hover:text-blue-600 transition-colors" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-800 truncate">{ct.name}</p>
                    <p className="text-xs text-slate-400">{ct.field_definitions?.length ?? 0} fields</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-slate-900">Recent Activity</h2>
            <TrendingUp className="w-4 h-4 text-slate-400" />
          </div>
          {recentItems.length === 0 ? (
            <p className="text-sm text-slate-400 py-8 text-center">No content yet.</p>
          ) : (
            <div className="space-y-3">
              {recentItems.map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-800 truncate">{item.title}</p>
                    <p className="text-xs text-slate-400">{formatDate(item.updated_at)}</p>
                  </div>
                  <span className={`badge ${statusBadgeClass(item.status)} flex-shrink-0 capitalize`}>
                    {item.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="mt-6">
        <Link
          to="/content-types"
          className="inline-flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-700"
        >
          <Plus className="w-4 h-4" />
          Create a new content type
        </Link>
      </div>
    </div>
  );
}
