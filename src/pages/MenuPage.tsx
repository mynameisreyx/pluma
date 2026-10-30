import { useEffect, useState } from 'react';
import { Plus, Trash2, ArrowUp, ArrowDown, Link as LinkIcon } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/components/ui/Toast';
import { userMessage } from '@/lib/errors';
import { Modal } from '@/components/ui/Modal';
import type { MenuItem } from '@/types/database';

export function MenuPage() {
  const { activeSite, activeRole } = useAuth();
  const toast = useToast();
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [addOpen, setAddOpen] = useState(false);
  const [newLabel, setNewLabel] = useState('');
  const [newUrl, setNewUrl] = useState('');
  const [adding, setAdding] = useState(false);

  const canManage = activeRole === 'admin' || activeRole === 'editor';

  useEffect(() => {
    if (!activeSite) return;
    let cancelled = false;
    setLoading(true);
    (async () => {
      const { data, error } = await supabase
        .from('menu_items')
        .select('*')
        .eq('site_id', activeSite.id)
        .order('sort_order', { ascending: true });
      if (cancelled) return;
      if (error) toast.show(userMessage(error), 'error');
      else setItems((data ?? []) as MenuItem[]);
      setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [activeSite]);

  async function handleAdd() {
    if (!activeSite || !newLabel.trim()) return;
    setAdding(true);
    try {
      const payload = {
        site_id: activeSite.id,
        label: newLabel.trim(),
        url: newUrl.trim() || null,
        sort_order: items.length,
        is_external: newUrl.trim().startsWith('http'),
        target: '_self',
      };
      const { data, error } = await supabase.from('menu_items').insert(payload).select('*').single();
      if (error) throw error;
      setItems((prev) => [...prev, data as MenuItem]);
      toast.show('Menu item added');
      setAddOpen(false);
      setNewLabel('');
      setNewUrl('');
    } catch (err) {
      toast.show(userMessage(err), 'error');
    } finally {
      setAdding(false);
    }
  }

  async function handleDelete(id: string) {
    if (!activeSite) return;
    try {
      const { error } = await supabase.from('menu_items').delete().eq('id', id).eq('site_id', activeSite.id);
      if (error) throw error;
      setItems((prev) => prev.filter((i) => i.id !== id));
      toast.show('Menu item removed');
    } catch (err) {
      toast.show(userMessage(err), 'error');
    }
  }

  async function handleMove(index: number, dir: -1 | 1) {
    if (!activeSite) return;
    const target = index + dir;
    if (target < 0 || target >= items.length) return;
    const reordered = [...items];
    [reordered[index], reordered[target]] = [reordered[target], reordered[index]];
    setItems(reordered);
    try {
      await Promise.all(
        reordered.map((item, i) =>
          supabase.from('menu_items').update({ sort_order: i }).eq('id', item.id).eq('site_id', activeSite.id)
        )
      );
    } catch (err) {
      toast.show(userMessage(err), 'error');
    }
  }

  if (loading) {
    return <div className="flex items-center justify-center h-full py-20"><p className="text-sm text-slate-400">Loading...</p></div>;
  }

  return (
    <div className="p-6 lg:p-8 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Navigation Menu</h1>
          <p className="text-sm text-slate-500 mt-1">Manage the links in your site's navigation.</p>
        </div>
        {canManage && (
          <button className="btn btn-primary" onClick={() => setAddOpen(true)}>
            <Plus className="w-4 h-4" />
            Add item
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="card p-12 text-center">
          <LinkIcon className="w-10 h-10 text-slate-300 mx-auto" />
          <p className="text-sm text-slate-500 mt-3">No menu items yet.</p>
        </div>
      ) : (
        <div className="card overflow-hidden">
          {items.map((item, index) => (
            <div key={item.id} className="flex items-center gap-3 px-4 py-3 border-b border-slate-100 last:border-0 hover:bg-slate-50 transition-colors">
              <div className="flex flex-col">
                <button
                  onClick={() => handleMove(index, -1)}
                  disabled={index === 0 || !canManage}
                  className="p-0.5 rounded hover:bg-slate-200 disabled:opacity-20"
                >
                  <ArrowUp className="w-3.5 h-3.5 text-slate-500" />
                </button>
                <button
                  onClick={() => handleMove(index, 1)}
                  disabled={index === items.length - 1 || !canManage}
                  className="p-0.5 rounded hover:bg-slate-200 disabled:opacity-20"
                >
                  <ArrowDown className="w-3.5 h-3.5 text-slate-500" />
                </button>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-slate-800">{item.label}</p>
                {item.url && <p className="text-xs text-slate-400 truncate">{item.url}</p>}
              </div>
              {item.is_external && <span className="badge badge-neutral">External</span>}
              {canManage && (
                <button
                  onClick={() => handleDelete(item.id)}
                  className="p-1.5 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-600 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Add menu item" size="sm">
        <div className="space-y-4">
          <div>
            <label className="label" htmlFor="mi-label">Label</label>
            <input id="mi-label" className="input" value={newLabel} onChange={(e) => setNewLabel(e.target.value)} placeholder="About Us" autoFocus />
          </div>
          <div>
            <label className="label" htmlFor="mi-url">URL (optional)</label>
            <input id="mi-url" className="input" value={newUrl} onChange={(e) => setNewUrl(e.target.value)} placeholder="/about or https://..." />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button className="btn btn-secondary" onClick={() => setAddOpen(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleAdd} disabled={adding || !newLabel.trim()}>
              {adding ? 'Adding...' : 'Add item'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
