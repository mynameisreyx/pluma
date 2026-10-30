import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { ArrowLeft, Save, Eye, EyeOff, Trash2, Calendar } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/components/ui/Toast';
import { slugify } from '@/lib/format';
import { userMessage } from '@/lib/errors';
import { deleteContentItem } from '@/lib/api';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import type { ContentItem, ContentType, FieldDefinition } from '@/types/database';

export function ContentEditorPage() {
  const { typeSlug, itemId } = useParams<{ typeSlug: string; itemId: string }>();
  const { activeSite } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const isEdit = !!itemId;

  const [contentType, setContentType] = useState<ContentType | null>(null);
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [fieldValues, setFieldValues] = useState<Record<string, unknown>>({});
  const [status, setStatus] = useState<'draft' | 'published' | 'scheduled' | 'archived'>('draft');
  const [excerpt, setExcerpt] = useState('');
  const [seoTitle, setSeoTitle] = useState('');
  const [seoDescription, setSeoDescription] = useState('');
  const [featuredImage, setFeaturedImage] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [autoSlug, setAutoSlug] = useState(!isEdit);

  const primaryField = useMemo(() => {
    if (!contentType) return 'title';
    const titleField = contentType.field_definitions.find((f) => f.name === 'title');
    return titleField?.name ?? 'title';
  }, [contentType]);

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
        if (!ct) { navigate('/'); return; }
        setContentType(ct as ContentType);

        if (itemId) {
          const { data: item } = await supabase
            .from('content_items')
            .select('*')
            .eq('id', itemId)
            .eq('site_id', activeSite.id)
            .maybeSingle();
          if (cancelled) return;
          if (item) {
            const ci = item as ContentItem;
            setTitle(ci.title);
            setSlug(ci.slug);
            setAutoSlug(false);
            setStatus(ci.status);
            setExcerpt(ci.excerpt ?? '');
            setSeoTitle(ci.seo_title ?? '');
            setSeoDescription(ci.seo_description ?? '');
            setFeaturedImage(ci.featured_image_url ?? '');
            setFieldValues({ ...ci.field_values, ...ci.body });
          }
        } else {
          const ct2 = ct as ContentType;
          const defaults: Record<string, unknown> = {};
          ct2.field_definitions.forEach((f) => {
            if (f.defaultValue !== undefined) defaults[f.name] = f.defaultValue;
          });
          setFieldValues(defaults);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => { cancelled = true; };
  }, [activeSite, typeSlug, itemId, navigate]);

  function handleTitleChange(value: string) {
    setTitle(value);
    if (autoSlug) setSlug(slugify(value));
  }

  function handleFieldChange(name: string, value: unknown) {
    setFieldValues((prev) => ({ ...prev, [name]: value }));
  }

  function validate(): string | null {
    if (!title.trim()) return 'Title is required.';
    if (!contentType) return 'Content type not found.';
    for (const field of contentType.field_definitions) {
      if (field.name === 'title') continue;
      if (field.required) {
        const val = fieldValues[field.name];
        if (val === undefined || val === null || val === '' || (Array.isArray(val) && val.length === 0)) {
          return `${field.label} is required.`;
        }
      }
    }
    return null;
  }

  async function handleSave(newStatus?: 'draft' | 'published') {
    if (!activeSite || !contentType) return;
    const validationError = validate();
    if (validationError) {
      toast.show(validationError, 'error');
      return;
    }

    setSaving(true);
    try {
      const finalStatus = newStatus ?? status;
      const finalSlug = slug.trim() || slugify(title);
      const body: Record<string, unknown> = {};
      const fields: Record<string, unknown> = {};
      contentType.field_definitions.forEach((f) => {
        const val = f.name === 'title' ? title.trim() : fieldValues[f.name];
        body[f.name] = val;
        fields[f.name] = val;
      });

      const payload = {
        site_id: activeSite.id,
        content_type_id: contentType.id,
        title: title.trim(),
        slug: finalSlug,
        body,
        field_values: fields,
        excerpt: excerpt.trim() || null,
        status: finalStatus,
        featured_image_url: featuredImage.trim() || null,
        seo_title: seoTitle.trim() || null,
        seo_description: seoDescription.trim() || null,
        published_at: finalStatus === 'published' ? new Date().toISOString() : null,
      };

      if (isEdit && itemId) {
        const { error } = await supabase
          .from('content_items')
          .update({ ...payload, updated_at: new Date().toISOString() })
          .eq('id', itemId)
          .eq('site_id', activeSite.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('content_items').insert({
          ...payload,
          author_id: (await supabase.auth.getUser()).data.user?.id,
        });
        if (error) throw error;
      }

      setStatus(finalStatus);
      toast.show(isEdit ? 'Content updated' : 'Content created');
      navigate(`/content/${typeSlug}`);
    } catch (err) {
      toast.show(userMessage(err, 'Could not save the content.'), 'error');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!itemId || !activeSite) return;
    try {
      await deleteContentItem(activeSite.id, itemId);
      toast.show('Content deleted');
      navigate(`/content/${typeSlug}`);
    } catch (err) {
      toast.show(userMessage(err, 'Could not delete.'), 'error');
    } finally {
      setDeleteOpen(false);
    }
  }

  if (loading || !contentType) {
    return <div className="flex items-center justify-center h-full py-20"><p className="text-sm text-slate-400">Loading editor...</p></div>;
  }

  const contentFields = contentType.field_definitions.filter((f) => f.name !== 'title');

  return (
    <div className="p-6 lg:p-8 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Link
            to={`/content/${typeSlug}`}
            className="p-2 rounded-lg hover:bg-slate-100 text-slate-500 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <h1 className="text-xl font-semibold text-slate-900">
            {isEdit ? 'Edit' : 'New'} {contentType.name}
          </h1>
        </div>
        <div className="flex items-center gap-2">
          {isEdit && (
            <button
              onClick={() => setDeleteOpen(true)}
              className="btn btn-secondary text-red-600 hover:bg-red-50"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
          <button className="btn btn-secondary" onClick={() => handleSave()} disabled={saving}>
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save Draft'}
          </button>
          <button className="btn btn-primary" onClick={() => handleSave('published')} disabled={saving}>
            <Eye className="w-4 h-4" />
            {status === 'published' ? 'Update & Publish' : 'Publish'}
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-5">
          <div className="card p-5">
            <label className="label" htmlFor="ce-title">Title</label>
            <input
              id="ce-title"
              className="input"
              value={title}
              onChange={(e) => handleTitleChange(e.target.value)}
              placeholder="Enter title..."
            />
            <div className="mt-3">
              <label className="label" htmlFor="ce-slug">URL slug</label>
              <div className="flex items-center gap-2">
                <span className="text-sm text-slate-400">/</span>
                <input
                  id="ce-slug"
                  className="input"
                  value={slug}
                  onChange={(e) => { setSlug(e.target.value); setAutoSlug(false); }}
                  placeholder="url-slug"
                />
              </div>
            </div>
          </div>

          {contentFields.map((field) => (
            <div key={field.name} className="card p-5">
              <label className="label" htmlFor={`f-${field.name}`}>
                {field.label}
                {field.required && <span className="text-red-500 ml-0.5">*</span>}
              </label>
              {renderField(field, fieldValues[field.name], (val) => handleFieldChange(field.name, val))}
              {field.helpText && <p className="text-xs text-slate-400 mt-1.5">{field.helpText}</p>}
            </div>
          ))}
        </div>

        <div className="space-y-5">
          <div className="card p-5">
            <label className="label">Status</label>
            <div className="grid grid-cols-2 gap-2">
              {(['draft', 'published', 'scheduled', 'archived'] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => setStatus(s)}
                  className={`px-3 py-2 rounded-lg text-sm font-medium capitalize border transition-colors ${
                    status === s
                      ? 'bg-blue-50 text-blue-700 border-blue-300'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="card p-5">
            <label className="label" htmlFor="ce-excerpt">Excerpt</label>
            <textarea
              id="ce-excerpt"
              className="input min-h-20 resize-y"
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              placeholder="Short summary..."
            />
          </div>

          <div className="card p-5">
            <label className="label" htmlFor="ce-feature">Featured image URL</label>
            <input
              id="ce-feature"
              className="input"
              value={featuredImage}
              onChange={(e) => setFeaturedImage(e.target.value)}
              placeholder="https://..."
            />
            {featuredImage && (
              <img src={featuredImage} alt="Featured" className="mt-3 rounded-lg border border-slate-200 max-h-40 w-full object-cover" />
            )}
          </div>

          <div className="card p-5">
            <h3 className="text-sm font-semibold text-slate-700 mb-3">SEO</h3>
            <label className="label" htmlFor="ce-seo-title">SEO title</label>
            <input
              id="ce-seo-title"
              className="input"
              value={seoTitle}
              onChange={(e) => setSeoTitle(e.target.value)}
              placeholder="Search engine title"
            />
            <label className="label mt-3" htmlFor="ce-seo-desc">SEO description</label>
            <textarea
              id="ce-seo-desc"
              className="input min-h-16 resize-y"
              value={seoDescription}
              onChange={(e) => setSeoDescription(e.target.value)}
              placeholder="Meta description"
            />
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleDelete}
        title="Delete content"
        message={`Delete "${title}"? This cannot be undone.`}
        confirmLabel="Delete"
        danger
      />
    </div>
  );
}

function renderField(
  field: FieldDefinition,
  value: unknown,
  onChange: (val: unknown) => void
) {
  const val = (value ?? '') as string | number | boolean;
  const fieldId = `f-${field.name}`;

  switch (field.type) {
    case 'textarea':
      return (
        <textarea
          id={fieldId}
          className="input min-h-28 resize-y"
          value={(val as string) || ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder={field.placeholder}
        />
      );
    case 'richtext':
      return (
        <textarea
          id={fieldId}
          className="input min-h-40 resize-y font-mono text-xs"
          value={(val as string) || ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder={field.placeholder ?? 'Write your content here...'}
        />
      );
    case 'number':
      return (
        <input
          id={fieldId}
          type="number"
          className="input"
          value={(val as number) ?? ''}
          onChange={(e) => onChange(e.target.value === '' ? '' : Number(e.target.value))}
          placeholder={field.placeholder}
        />
      );
    case 'select':
      return (
        <select
          id={fieldId}
          className="input"
          value={(val as string) || ''}
          onChange={(e) => onChange(e.target.value)}
        >
          <option value="">Select...</option>
          {(field.options ?? []).map((opt) => (
            <option key={opt} value={opt}>{opt}</option>
          ))}
        </select>
      );
    case 'checkbox':
      return (
        <input
          id={fieldId}
          type="checkbox"
          checked={Boolean(val)}
          onChange={(e) => onChange(e.target.checked)}
          className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
        />
      );
    case 'date':
      return (
        <input
          id={fieldId}
          type="date"
          className="input"
          value={(val as string) || ''}
          onChange={(e) => onChange(e.target.value)}
        />
      );
    case 'email':
      return (
        <input
          id={fieldId}
          type="email"
          className="input"
          value={(val as string) || ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder={field.placeholder ?? 'email@example.com'}
        />
      );
    case 'url':
      return (
        <input
          id={fieldId}
          type="url"
          className="input"
          value={(val as string) || ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder={field.placeholder ?? 'https://...'}
        />
      );
    case 'image':
      return (
        <input
          id={fieldId}
          type="url"
          className="input"
          value={(val as string) || ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder={field.placeholder ?? 'Image URL...'}
        />
      );
    default:
      return (
        <input
          id={fieldId}
          className="input"
          value={(val as string) || ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder={field.placeholder}
        />
      );
  }
}
