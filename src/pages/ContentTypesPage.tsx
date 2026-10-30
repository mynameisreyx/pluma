import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Trash2, Edit, FileText, ArrowUp, ArrowDown, X } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/components/ui/Toast';
import { slugify } from '@/lib/format';
import { userMessage } from '@/lib/errors';
import { Modal } from '@/components/ui/Modal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import type { ContentType, FieldDefinition, FieldType } from '@/types/database';

const FIELD_TYPES: FieldType[] = ['text', 'textarea', 'richtext', 'number', 'select', 'image', 'date', 'checkbox', 'url', 'email'];

export function ContentTypesPage() {
  const { activeSite, activeRole } = useAuth();
  const toast = useToast();
  const [types, setTypes] = useState<ContentType[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingType, setEditingType] = useState<ContentType | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ContentType | null>(null);

  const canManage = activeRole === 'admin' || activeRole === 'editor';

  useEffect(() => {
    if (!activeSite) return;
    let cancelled = false;
    setLoading(true);

    (async () => {
      const { data, error } = await supabase
        .from('content_types')
        .select('*')
        .eq('site_id', activeSite.id)
        .order('created_at', { ascending: true });
      if (cancelled) return;
      if (error) {
        toast.show(userMessage(error), 'error');
      } else {
        setTypes((data ?? []) as ContentType[]);
      }
      setLoading(false);
    })();

    return () => { cancelled = true; };
  }, [activeSite]);

  async function refreshTypes() {
    if (!activeSite) return;
    const { data } = await supabase
      .from('content_types')
      .select('*')
      .eq('site_id', activeSite.id)
      .order('created_at', { ascending: true });
    setTypes((data ?? []) as ContentType[]);
  }

  async function handleDelete() {
    if (!deleteTarget || !activeSite) return;
    try {
      const { error } = await supabase
        .from('content_types')
        .delete()
        .eq('id', deleteTarget.id)
        .eq('site_id', activeSite.id);
      if (error) throw error;
      toast.show('Content type deleted');
      await refreshTypes();
    } catch (err) {
      toast.show(userMessage(err, 'Could not delete this content type.'), 'error');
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
          <h1 className="text-2xl font-semibold text-slate-900">Content Types</h1>
          <p className="text-sm text-slate-500 mt-1">Define the structure of your content.</p>
        </div>
        {canManage && (
          <button className="btn btn-primary" onClick={() => setCreateOpen(true)}>
            <Plus className="w-4 h-4" />
            New type
          </button>
        )}
      </div>

      {types.length === 0 ? (
        <div className="card p-12 text-center">
          <FileText className="w-10 h-10 text-slate-300 mx-auto" />
          <p className="text-sm text-slate-500 mt-3">No content types yet.</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {types.map((ct) => (
            <div key={ct.id} className="card p-5">
              <div className="flex items-start justify-between">
                <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center">
                  <FileText className="w-5 h-5 text-blue-600" />
                </div>
                <div className="flex items-center gap-1">
                  {canManage && (
                    <button
                      onClick={() => setEditingType(ct)}
                      className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-blue-600 transition-colors"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                  )}
                  {activeRole === 'admin' && !ct.is_system && (
                    <button
                      onClick={() => setDeleteTarget(ct)}
                      className="p-1.5 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-600 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
              <Link to={`/content/${ct.slug}`}>
                <h3 className="text-base font-semibold text-slate-900 mt-3 hover:text-blue-600 transition-colors">{ct.name}</h3>
              </Link>
              {ct.description && <p className="text-sm text-slate-500 mt-1 line-clamp-2">{ct.description}</p>}
              <div className="flex items-center gap-2 mt-3">
                <span className="badge badge-neutral">{ct.field_definitions.length} fields</span>
                {ct.is_system && <span className="badge badge-success">Built-in</span>}
              </div>
            </div>
          ))}
        </div>
      )}

      <ContentTypeEditorModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        siteId={activeSite?.id ?? ''}
        onSaved={refreshTypes}
      />

      {editingType && (
        <ContentTypeEditorModal
          open={!!editingType}
          onClose={() => setEditingType(null)}
          siteId={activeSite?.id ?? ''}
          existingType={editingType}
          onSaved={refreshTypes}
        />
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete content type"
        message={`Delete "${deleteTarget?.name}"? All content created from this type will also be deleted.`}
        confirmLabel="Delete"
        danger
      />
    </div>
  );
}

interface EditorModalProps {
  open: boolean;
  onClose: () => void;
  siteId: string;
  existingType?: ContentType | null;
  onSaved: () => void;
}

function ContentTypeEditorModal({ open, onClose, siteId, existingType, onSaved }: EditorModalProps) {
  const toast = useToast();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [fields, setFields] = useState<FieldDefinition[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setName(existingType?.name ?? '');
      setDescription(existingType?.description ?? '');
      setFields(existingType?.field_definitions ?? [{ name: 'title', label: 'Title', type: 'text', required: true }]);
    }
  }, [open, existingType]);

  function addField() {
    setFields((prev) => [...prev, { name: '', label: '', type: 'text', required: false }]);
  }

  function updateField(index: number, patch: Partial<FieldDefinition>) {
    setFields((prev) => prev.map((f, i) => (i === index ? { ...f, ...patch } : f)));
  }

  function removeField(index: number) {
    setFields((prev) => prev.filter((_, i) => i !== index));
  }

  function moveField(index: number, dir: -1 | 1) {
    setFields((prev) => {
      const next = [...prev];
      const target = index + dir;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  function parseOptions(text: string): string[] {
    return text.split(',').map((s) => s.trim()).filter(Boolean);
  }

  async function handleSave() {
    if (!name.trim()) {
      toast.show('Name is required', 'error');
      return;
    }
    const cleanFields = fields
      .filter((f) => f.name.trim() && f.label.trim())
      .map((f) => ({
        ...f,
        name: slugify(f.name),
        options: f.type === 'select' ? f.options : undefined,
      }));

    setSaving(true);
    try {
      const payload = {
        site_id: siteId,
        name: name.trim(),
        slug: existingType?.slug ?? slugify(name),
        description: description.trim() || null,
        icon: 'FileText',
        field_definitions: cleanFields,
        is_system: existingType?.is_system ?? false,
      };

      if (existingType) {
        const { error } = await supabase.from('content_types').update(payload).eq('id', existingType.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('content_types').insert(payload);
        if (error) throw error;
      }

      toast.show(existingType ? 'Content type updated' : 'Content type created');
      onSaved();
      onClose();
    } catch (err) {
      toast.show(userMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title={existingType ? 'Edit content type' : 'New content type'} size="xl">
      <div className="space-y-5">
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="label" htmlFor="ct-name">Name</label>
            <input id="ct-name" className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Blog Posts" disabled={existingType?.is_system} />
          </div>
          <div>
            <label className="label" htmlFor="ct-desc">Description</label>
            <input id="ct-desc" className="input" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What is this type for?" />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-sm font-semibold text-slate-700">Fields</label>
            <button onClick={addField} className="btn btn-secondary btn-sm">
              <Plus className="w-3 h-3" />
              Add field
            </button>
          </div>

          <div className="space-y-3">
            {fields.map((field, index) => (
              <div key={index} className="border border-slate-200 rounded-lg p-4 bg-slate-50/50">
                <div className="flex items-start justify-between mb-3">
                  <span className="text-xs font-semibold text-slate-400">Field {index + 1}</span>
                  <div className="flex items-center gap-1">
                    <button onClick={() => moveField(index, -1)} disabled={index === 0} className="p-1 rounded hover:bg-slate-200 disabled:opacity-30">
                      <ArrowUp className="w-3.5 h-3.5 text-slate-500" />
                    </button>
                    <button onClick={() => moveField(index, 1)} disabled={index === fields.length - 1} className="p-1 rounded hover:bg-slate-200 disabled:opacity-30">
                      <ArrowDown className="w-3.5 h-3.5 text-slate-500" />
                    </button>
                    {fields.length > 1 && (
                      <button onClick={() => removeField(index)} className="p-1 rounded hover:bg-red-100">
                        <X className="w-3.5 h-3.5 text-red-500" />
                      </button>
                    )}
                  </div>
                </div>
                <div className="grid sm:grid-cols-3 gap-3">
                  <div>
                    <label className="label text-xs">Field name</label>
                    <input
                      className="input"
                      value={field.name}
                      onChange={(e) => updateField(index, { name: e.target.value })}
                      placeholder="title"
                      disabled={field.name === 'title'}
                    />
                  </div>
                  <div>
                    <label className="label text-xs">Label</label>
                    <input
                      className="input"
                      value={field.label}
                      onChange={(e) => updateField(index, { label: e.target.value })}
                      placeholder="Title"
                    />
                  </div>
                  <div>
                    <label className="label text-xs">Type</label>
                    <select
                      className="input"
                      value={field.type}
                      onChange={(e) => updateField(index, { type: e.target.value as FieldType })}
                    >
                      {FIELD_TYPES.map((t) => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="flex items-center gap-4 mt-3">
                  <label className="flex items-center gap-2 text-sm text-slate-600">
                    <input
                      type="checkbox"
                      checked={field.required ?? false}
                      onChange={(e) => updateField(index, { required: e.target.checked })}
                      className="w-4 h-4 rounded border-slate-300 text-blue-600"
                    />
                    Required
                  </label>
                  {field.type === 'select' && (
                    <div className="flex-1">
                      <input
                        className="input"
                        value={(field.options ?? []).join(', ')}
                        onChange={(e) => updateField(index, { options: parseOptions(e.target.value) })}
                        placeholder="Option 1, Option 2, ..."
                      />
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-2 border-t border-slate-100">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
            {saving ? 'Saving...' : existingType ? 'Save changes' : 'Create type'}
          </button>
        </div>
      </div>
    </Modal>
  );
}
