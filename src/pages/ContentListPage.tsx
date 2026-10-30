import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Plus, Search, Edit, Trash2, Eye, FileText } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/components/ui/Toast';
import { deleteContentItem, statusBadgeClass } from '@/lib/api';
import { userMessage } from '@/lib/errors';
import { formatDate } from '@/lib/format';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import type { ContentItem, ContentType } from '@/types/database';

export function ContentListPage() {
  const { typeSlug } = useParams<{ typeSlug: string }>();
  const { activeSite } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [items, setItems] = useState<ContentItem[]>([]);
  const [contentType, setContentType] = useState<ContentType | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [deleteTarget, setDeleteTarget] = useState<ContentItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!activeSite || !typeSlug) return;
    let cancelled = false;
    setLoading(true);

    (async () => {
      try {
        const { data: ct } = await supabase
          .from('content_types')
          .select('*')
          .eq('site_id', activeSite.id)
          .eq('slug', typeSlug)
          .maybeSingle();

        if (cancelled) return;
        if (!ct) {
          navigate('/');
          return;
        }

        setContentType(ct as ContentType);

        const { data: contentItems } = await supabase
          .from('content_items')
          .select('*')
          .eq('site_id', activeSite.id)
          .eq('content_type_id', (ct as ContentType).id)
          .order('updated_at', { ascending: false });

        if (cancelled) return;
        setItems((contentItems ?? []) as ContentItem[]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => { cancelled = true; };
  }, [activeSite, typeSlug, navigate]);

  const filtered = items.filter((item) => {
    const matchesSearch = !search || item.title.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  async function handleDelete() {
    if (!deleteTarget || !activeSite) return;
    setDeleting(true);
    try {
      await deleteContentItem(activeSite.id, deleteTarget.id);
      setItems((prev) => prev.filter((i) => i.id !== deleteTarget.id));
      toast.show('Content deleted');
    } catch (err) {
      toast.show(userMessage(err, 'Could not delete this content.'), 'error');
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  }

  if (loading) {
    return <div className="flex items-center justify-center h-full py-20"><p className="text-sm text-slate-400">Loading...</p></div>;
  }

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="flex items-center gap-2 text-sm text-slate-400 mb-1">
            <Link to="/" className="hover:text-slate-600">Dashboard</Link>
            <span>/</span>
            <span>{contentType?.name ?? 'Content'}</span>
          </div>
          <h1 className="text-2xl font-semibold text-slate-900">{contentType?.name ?? 'Content'}</h1>
          {contentType?.description && <p className="text-sm text-slate-500 mt-1">{contentType.description}</p>}
        </div>
        <Link to={`/content/${typeSlug}/new`} className="btn btn-primary">
          <Plus className="w-4 h-4" />
          New {contentType?.name ?? 'Item'}
        </Link>
      </div>

      <div className="flex flex-wrap gap-3 mb-4">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            className="input pl-9"
            placeholder="Search by title..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="input max-w-40"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="all">All statuses</option>
          <option value="draft">Draft</option>
          <option value="published">Published</option>
          <option value="scheduled">Scheduled</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="card p-12 text-center">
          <FileText className="w-10 h-10 text-slate-300 mx-auto" />
          <p className="text-sm text-slate-500 mt-3">
            {items.length === 0 ? 'No content yet.' : 'No results found.'}
          </p>
          {items.length === 0 && (
            <Link to={`/content/${typeSlug}/new`} className="btn btn-primary mt-4">
              <Plus className="w-4 h-4" />
              Create your first {contentType?.name ?? 'item'}
            </Link>
          )}
        </div>
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wide px-4 py-3">Title</th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wide px-4 py-3 hidden sm:table-cell">Status</th>
                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wide px-4 py-3 hidden md:table-cell">Updated</th>
                <th className="text-right text-xs font-semibold text-slate-500 uppercase tracking-wide px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3">
                    <Link
                      to={`/content/${typeSlug}/${item.id}`}
                      className="text-sm font-medium text-slate-800 hover:text-blue-600"
                    >
                      {item.title}
                    </Link>
                    {item.slug && <p className="text-xs text-slate-400">/{item.slug}</p>}
                  </td>
                  <td className="px-4 py-3 hidden sm:table-cell">
                    <span className={`badge ${statusBadgeClass(item.status)} capitalize`}>{item.status}</span>
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell text-sm text-slate-500">
                    {formatDate(item.updated_at)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <Link
                        to={`/content/${typeSlug}/${item.id}`}
                        className="p-2 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-blue-600 transition-colors"
                        title="Edit"
                      >
                        <Edit className="w-4 h-4" />
                      </Link>
                      <button
                        onClick={() => setDeleteTarget(item)}
                        className="p-2 rounded-lg hover:bg-red-50 text-slate-500 hover:text-red-600 transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete content"
        message={`Are you sure you want to delete "${deleteTarget?.title}"? This cannot be undone.`}
        confirmLabel={deleting ? 'Deleting...' : 'Delete'}
        danger
      />
    </div>
  );
}
