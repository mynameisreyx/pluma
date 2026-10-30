import { useEffect, useState } from 'react';
import { Puzzle, Plus, Trash2, ToggleLeft, ToggleRight, Package } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/components/ui/Toast';
import { userMessage } from '@/lib/errors';
import { Modal } from '@/components/ui/Modal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import type { Plugin, PluginDefinition } from '@/types/database';

export function PluginsPage() {
  const { activeSite, activeRole } = useAuth();
  const toast = useToast();
  const [plugins, setPlugins] = useState<Plugin[]>([]);
  const [definitions, setDefinitions] = useState<PluginDefinition[]>([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Plugin | null>(null);
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [creating, setCreating] = useState(false);

  const canManage = activeRole === 'admin' || activeRole === 'editor';

  useEffect(() => {
    if (!activeSite) return;
    let cancelled = false;
    setLoading(true);
    (async () => {
      const [pRes, dRes] = await Promise.all([
        supabase.from('plugins').select('*').eq('site_id', activeSite.id).order('installed_at', { ascending: true }),
        supabase.from('plugin_definitions').select('*').eq('site_id', activeSite.id).order('name', { ascending: true }),
      ]);
      if (cancelled) return;
      if (pRes.error) toast.show(userMessage(pRes.error), 'error');
      else setPlugins((pRes.data ?? []) as Plugin[]);
      if (dRes.error) toast.show(userMessage(dRes.error), 'error');
      else setDefinitions((dRes.data ?? []) as PluginDefinition[]);
      setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [activeSite]);

  async function togglePlugin(plugin: Plugin) {
    if (!activeSite) return;
    try {
      const { error } = await supabase
        .from('plugins')
        .update({ is_enabled: !plugin.is_enabled })
        .eq('id', plugin.id)
        .eq('site_id', activeSite.id);
      if (error) throw error;
      setPlugins((prev) => prev.map((p) => (p.id === plugin.id ? { ...p, is_enabled: !p.is_enabled } : p)));
      toast.show(plugin.is_enabled ? 'Plugin disabled' : 'Plugin enabled');
    } catch (err) {
      toast.show(userMessage(err), 'error');
    }
  }

  async function handleCreatePlugin() {
    if (!activeSite || !newName.trim()) return;
    setCreating(true);
    try {
      const defPayload = {
        site_id: activeSite.id,
        name: newName.trim(),
        description: newDesc.trim() || null,
        version: '1.0.0',
        definition: {},
      };
      const { data: def, error: defErr } = await supabase
        .from('plugin_definitions')
        .insert(defPayload)
        .select('*')
        .single();
      if (defErr) throw defErr;
      const defRow = def as PluginDefinition;

      const { data: plug, error: plugErr } = await supabase
        .from('plugins')
        .insert({
          site_id: activeSite.id,
          definition_id: defRow.id,
          name: defRow.name,
          is_enabled: true,
        })
        .select('*')
        .single();
      if (plugErr) throw plugErr;

      setPlugins((prev) => [...prev, plug as Plugin]);
      setDefinitions((prev) => [...prev, defRow]);
      toast.show('Plugin created');
      setCreateOpen(false);
      setNewName('');
      setNewDesc('');
    } catch (err) {
      toast.show(userMessage(err), 'error');
    } finally {
      setCreating(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget || !activeSite) return;
    try {
      const { error } = await supabase
        .from('plugins')
        .delete()
        .eq('id', deleteTarget.id)
        .eq('site_id', activeSite.id);
      if (error) throw error;
      setPlugins((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      toast.show('Plugin uninstalled');
    } catch (err) {
      toast.show(userMessage(err), 'error');
    } finally {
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
          <h1 className="text-2xl font-semibold text-slate-900">Plugins</h1>
          <p className="text-sm text-slate-500 mt-1">{plugins.length} installed, {definitions.length} definitions</p>
        </div>
        {canManage && (
          <button className="btn btn-primary" onClick={() => setCreateOpen(true)}>
            <Plus className="w-4 h-4" />
            New plugin
          </button>
        )}
      </div>

      {plugins.length === 0 ? (
        <div className="card p-12 text-center">
          <Package className="w-10 h-10 text-slate-300 mx-auto" />
          <p className="text-sm text-slate-500 mt-3">No plugins installed yet.</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {plugins.map((plugin) => {
            const def = definitions.find((d) => d.id === plugin.definition_id);
            return (
              <div key={plugin.id} className="card p-5">
                <div className="flex items-start justify-between">
                  <div className="w-10 h-10 rounded-lg bg-teal-50 flex items-center justify-center">
                    <Puzzle className="w-5 h-5 text-teal-600" />
                  </div>
                  {canManage && (
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => togglePlugin(plugin)}
                        className="p-1.5 rounded-lg hover:bg-slate-100 transition-colors"
                        title={plugin.is_enabled ? 'Disable' : 'Enable'}
                      >
                        {plugin.is_enabled
                          ? <ToggleRight className="w-5 h-5 text-green-600" />
                          : <ToggleLeft className="w-5 h-5 text-slate-400" />}
                      </button>
                      <button
                        onClick={() => setDeleteTarget(plugin)}
                        className="p-1.5 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-600 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
                <h3 className="text-base font-semibold text-slate-900 mt-3">{plugin.name}</h3>
                {def?.description && <p className="text-sm text-slate-500 mt-1 line-clamp-2">{def.description}</p>}
                <div className="flex items-center gap-2 mt-3">
                  <span className={`badge ${plugin.is_enabled ? 'badge-success' : 'badge-neutral'}`}>
                    {plugin.is_enabled ? 'Active' : 'Disabled'}
                  </span>
                  {def?.version && <span className="badge badge-neutral">v{def.version}</span>}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Create plugin" size="sm">
        <div className="space-y-4">
          <div>
            <label className="label" htmlFor="pl-name">Plugin name</label>
            <input id="pl-name" className="input" value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="SEO Booster" autoFocus />
          </div>
          <div>
            <label className="label" htmlFor="pl-desc">Description</label>
            <textarea id="pl-desc" className="input min-h-16 resize-y" value={newDesc} onChange={(e) => setNewDesc(e.target.value)} placeholder="What does this plugin do?" />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button className="btn btn-secondary" onClick={() => setCreateOpen(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleCreatePlugin} disabled={creating || !newName.trim()}>
              {creating ? 'Creating...' : 'Create plugin'}
            </button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Uninstall plugin"
        message={`Uninstall "${deleteTarget?.name}"? This can be reinstalled later.`}
        confirmLabel="Uninstall"
        danger
      />
    </div>
  );
}
