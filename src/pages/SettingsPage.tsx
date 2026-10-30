import { useEffect, useState } from 'react';
import { Save, Globe, ToggleLeft, ToggleRight, ExternalLink, Palette, Check } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/components/ui/Toast';
import { userMessage } from '@/lib/errors';
import type { Site, ThemeConfig } from '@/types/database';
import {
  TEMPLATES,
  FONT_OPTIONS,
  HEADER_STYLE_OPTIONS,
  ROUNDED_OPTIONS,
  SPACING_OPTIONS,
  type Template,
} from '@/lib/templates';
import { TemplatePreview } from '@/components/ui/TemplatePreview';

export function SettingsPage() {
  const { activeSite, activeRole, refreshSites } = useAuth();
  const toast = useToast();
  const [name, setName] = useState('');
  const [domain, setDomain] = useState('');
  const [tagline, setTagline] = useState('');
  const [description, setDescription] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [theme, setTheme] = useState<ThemeConfig>({});
  const [saving, setSaving] = useState(false);

  const canManage = activeRole === 'admin' || activeRole === 'editor';

  useEffect(() => {
    if (activeSite) {
      setName(activeSite.name);
      setDomain(activeSite.domain ?? '');
      setTagline(activeSite.tagline ?? '');
      setDescription(activeSite.description ?? '');
      setLogoUrl(activeSite.logo_url ?? '');
      setIsActive(activeSite.is_active);
      setTheme(activeSite.active_theme ?? {});
    }
  }, [activeSite]);

  async function handleSave() {
    if (!activeSite) return;
    setSaving(true);
    try {
      const { error } = await supabase
        .from('sites')
        .update({
          name: name.trim(),
          domain: domain.trim() || null,
          tagline: tagline.trim() || null,
          description: description.trim() || null,
          logo_url: logoUrl.trim() || null,
          is_active: isActive,
          active_theme: theme,
        })
        .eq('id', activeSite.id);
      if (error) throw error;
      await refreshSites(activeSite.id);
      toast.show('Settings saved');
    } catch (err) {
      toast.show(userMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  }

  function applyTemplate(tpl: Template) {
    setTheme({ ...tpl.theme, footerText: theme.footerText ?? '' });
    toast.show(`${tpl.name} template applied — save to confirm`);
  }

  function updateTheme<K extends keyof ThemeConfig>(key: K, value: ThemeConfig[K]) {
    setTheme((prev) => ({ ...prev, [key]: value }));
  }

  if (!activeSite) {
    return <div className="flex items-center justify-center h-full py-20"><p className="text-sm text-slate-400">No site selected.</p></div>;
  }

  return (
    <div className="p-6 lg:p-8 max-w-3xl mx-auto">
      <div className="mb-6 flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Site Settings</h1>
          <p className="text-sm text-slate-500 mt-1">General configuration for {activeSite.name}.</p>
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

      <div className="space-y-5">
        {/* General Settings */}
        <div className="card p-5">
          <div className="flex items-center gap-2 mb-4">
            <Globe className="w-4 h-4 text-slate-400" />
            <h2 className="text-sm font-semibold text-slate-700">General</h2>
          </div>
          <div className="space-y-4">
            <div>
              <label className="label" htmlFor="set-name">Site name</label>
              <input id="set-name" className="input" value={name} onChange={(e) => setName(e.target.value)} disabled={!canManage} />
            </div>
            <div>
              <label className="label" htmlFor="set-domain">Domain</label>
              <input id="set-domain" className="input" value={domain} onChange={(e) => setDomain(e.target.value)} placeholder="example.com" disabled={!canManage} />
            </div>
            <div>
              <label className="label" htmlFor="set-tagline">Tagline</label>
              <input id="set-tagline" className="input" value={tagline} onChange={(e) => setTagline(e.target.value)} placeholder="A short tagline" disabled={!canManage} />
            </div>
            <div>
              <label className="label" htmlFor="set-desc">Description</label>
              <textarea id="set-desc" className="input min-h-20 resize-y" value={description} onChange={(e) => setDescription(e.target.value)} disabled={!canManage} />
            </div>
            <div>
              <label className="label" htmlFor="set-logo">Logo URL</label>
              <input id="set-logo" className="input" value={logoUrl} onChange={(e) => setLogoUrl(e.target.value)} placeholder="https://..." disabled={!canManage} />
              {logoUrl && <img src={logoUrl} alt="Logo" className="mt-3 h-12 rounded-lg border border-slate-200 object-contain p-1" />}
            </div>
          </div>
        </div>

        {/* Template Gallery */}
        <div className="card p-5">
          <div className="flex items-center gap-2 mb-4">
            <Palette className="w-4 h-4 text-slate-400" />
            <h2 className="text-sm font-semibold text-slate-700">Templates</h2>
          </div>
          <p className="text-xs text-slate-500 mb-4">
            Pick a starting point. You can customize it further below.
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {TEMPLATES.map((tpl) => (
              <button
                key={tpl.id}
                onClick={() => canManage && applyTemplate(tpl)}
                disabled={!canManage}
                className="group relative rounded-lg border border-slate-200 hover:border-blue-300 transition-all overflow-hidden disabled:opacity-60"
              >
                <TemplatePreview theme={tpl.theme} className="h-36" />
                <div className="px-3 py-2 bg-white">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold text-slate-800">{tpl.name}</p>
                    {isTemplateActive(tpl, theme) && (
                      <Check className="w-3.5 h-3.5 text-blue-600" />
                    )}
                  </div>
                  <p className="text-[10px] text-slate-400 mt-0.5 line-clamp-1">{tpl.description}</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Custom Styling */}
        <div className="card p-5">
          <div className="flex items-center gap-2 mb-4">
            <Palette className="w-4 h-4 text-slate-400" />
            <h2 className="text-sm font-semibold text-slate-700">Custom Styling</h2>
          </div>

          <div className="mb-4">
            <TemplatePreview theme={theme} className="h-40 border border-slate-200" />
          </div>

          <div className="space-y-4">
            {/* Colors */}
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Colors</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <ColorField label="Primary" value={theme.primaryColor ?? ''} onChange={(v) => updateTheme('primaryColor', v)} disabled={!canManage} />
                <ColorField label="Secondary" value={theme.secondaryColor ?? ''} onChange={(v) => updateTheme('secondaryColor', v)} disabled={!canManage} />
                <ColorField label="Accent" value={theme.accentColor ?? ''} onChange={(v) => updateTheme('accentColor', v)} disabled={!canManage} />
                <ColorField label="Background" value={theme.backgroundColor ?? ''} onChange={(v) => updateTheme('backgroundColor', v)} disabled={!canManage} />
                <ColorField label="Text" value={theme.textColor ?? ''} onChange={(v) => updateTheme('textColor', v)} disabled={!canManage} />
              </div>
            </div>

            {/* Fonts */}
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Typography</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <SelectField label="Heading font" value={theme.headingFont ?? ''} options={FONT_OPTIONS} onChange={(v) => updateTheme('headingFont', v)} disabled={!canManage} />
                <SelectField label="Body font" value={theme.bodyFont ?? ''} options={FONT_OPTIONS} onChange={(v) => updateTheme('bodyFont', v)} disabled={!canManage} />
              </div>
            </div>

            {/* Layout */}
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Layout</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <SelectField label="Header style" value={theme.headerStyle ?? ''} options={HEADER_STYLE_OPTIONS} onChange={(v) => updateTheme('headerStyle', v as ThemeConfig['headerStyle'])} disabled={!canManage} />
                <SelectField label="Border radius" value={theme.rounded ?? ''} options={ROUNDED_OPTIONS} onChange={(v) => updateTheme('rounded', v as ThemeConfig['rounded'])} disabled={!canManage} />
                <SelectField label="Spacing" value={theme.spacing ?? ''} options={SPACING_OPTIONS} onChange={(v) => updateTheme('spacing', v as ThemeConfig['spacing'])} disabled={!canManage} />
              </div>
            </div>

            {/* Footer */}
            <div>
              <label className="label" htmlFor="set-footer">Footer text</label>
              <input
                id="set-footer"
                className="input"
                value={theme.footerText ?? ''}
                onChange={(e) => updateTheme('footerText', e.target.value)}
                placeholder={`© ${new Date().getFullYear()} ${activeSite.name}. All rights reserved.`}
                disabled={!canManage}
              />
            </div>

            {/* Custom CSS */}
            <div>
              <label className="label" htmlFor="set-custom-css">Custom CSS</label>
              <p className="text-xs text-slate-500 mb-2">
                Add your own CSS to override or extend the site styling. Use the CSS variables like
                <code className="mx-1 px-1 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px]">var(--pub-primary)</code>
                to reference your theme colors.
              </p>
              <textarea
                id="set-custom-css"
                className="input font-mono text-xs min-h-32 resize-y"
                value={theme.customCss ?? ''}
                onChange={(e) => updateTheme('customCss', e.target.value)}
                placeholder={'/* Example: */\nheader {\n  backdrop-filter: blur(10px);\n  background-color: rgba(255,255,255,0.8) !important;\n}\n\nh1 {\n  letter-spacing: -0.03em;\n}'}
                disabled={!canManage}
              />
            </div>
          </div>
        </div>

        {/* Site Active Toggle */}
        <div className="card p-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-700">Site active</h2>
              <p className="text-xs text-slate-500 mt-0.5">When active, your site is visible to the public.</p>
            </div>
            <button
              onClick={() => canManage && setIsActive(!isActive)}
              disabled={!canManage}
              className="flex items-center gap-2"
            >
              {isActive ? (
                <ToggleRight className="w-9 h-9 text-green-600" />
              ) : (
                <ToggleLeft className="w-9 h-9 text-slate-400" />
              )}
            </button>
          </div>
        </div>

        {canManage && (
          <div className="flex justify-end">
            <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
              <Save className="w-4 h-4" />
              {saving ? 'Saving...' : 'Save changes'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function isTemplateActive(tpl: Template, currentTheme: ThemeConfig): boolean {
  const t = tpl.theme;
  return (
    (t.primaryColor ?? '') === (currentTheme.primaryColor ?? '') &&
    (t.backgroundColor ?? '') === (currentTheme.backgroundColor ?? '') &&
    (t.headerStyle ?? '') === (currentTheme.headerStyle ?? '') &&
    (t.rounded ?? '') === (currentTheme.rounded ?? '') &&
    (t.headingFont ?? '') === (currentTheme.headingFont ?? '')
  );
}

function ColorField({ label, value, onChange, disabled }: { label: string; value: string; onChange: (v: string) => void; disabled?: boolean }) {
  return (
    <div>
      <label className="label">{label}</label>
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={value || '#000000'}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          className="w-9 h-9 rounded-md border border-slate-200 cursor-pointer disabled:cursor-not-allowed"
        />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          className="input flex-1 text-xs"
          placeholder="#2563eb"
        />
      </div>
    </div>
  );
}

function SelectField({ label, value, options, onChange, disabled }: { label: string; value: string; options: { label: string; value: string }[]; onChange: (v: string) => void; disabled?: boolean }) {
  return (
    <div>
      <label className="label">{label}</label>
      <select
        className="input"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
      >
        <option value="">Default</option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
    </div>
  );
}
