import { type ReactNode } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { ExternalLink } from 'lucide-react';
import type { PublicSite, PublicMenuItem } from '@/lib/public-api';
import type { ThemeConfig } from '@/types/database';

interface LayoutProps {
  site: PublicSite;
  menuItems: PublicMenuItem[];
  children: ReactNode;
}

export function PublicSiteLayout({ site, menuItems, children }: LayoutProps) {
  const theme = site.active_theme ?? {};
  const { siteId } = useParams<{ siteId: string }>();
  const location = useLocation();

  const primary = theme.primaryColor ?? '#2563eb';
  const primaryDark = shadeColor(primary, -20);
  const bg = theme.backgroundColor ?? '#ffffff';
  const textColor = theme.textColor ?? '#0f172a';
  const textMuted = shadeColor(textColor, 50);
  const accent = theme.accentColor ?? '#f59e0b';
  const headingFont = theme.headingFont ?? 'Inter, system-ui, sans-serif';
  const bodyFont = theme.bodyFont ?? 'Inter, system-ui, sans-serif';

  const styleVars: Record<string, string> = {
    '--pub-primary': primary,
    '--pub-primary-dark': primaryDark,
    '--pub-bg': bg,
    '--pub-text': textColor,
    '--pub-text-muted': textMuted,
    '--pub-accent': accent,
    '--pub-border': shadeColor(textColor, 85),
    '--pub-surface': theme.secondaryColor ? shadeColor(theme.secondaryColor, 90) : '#f8fafc',
  };

  const spacingScale = theme.spacing === 'compact' ? '0.5rem' : theme.spacing === 'spacious' ? '2rem' : '1rem';
  const radiusMap = { none: '0', small: '4px', medium: '8px', large: '16px', full: '9999px' };
  const radius = radiusMap[theme.rounded ?? 'medium'];

  const headerStyle = theme.headerStyle ?? 'split';

  const customCss = theme.customCss?.trim();

  return (
    <>
      {customCss && <style>{customCss}</style>}
    <div
      style={{ ...styleVars, fontFamily: bodyFont, color: textColor, backgroundColor: bg, '--pub-radius': radius, '--pub-spacing': spacingScale } as React.CSSProperties}
      className="min-h-screen flex flex-col"
    >
      <header
        className="sticky top-0 z-40 border-b"
        style={{ borderColor: 'var(--pub-border)', backgroundColor: 'var(--pub-bg)' }}
      >
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          {headerStyle === 'centered' ? (
            <div className="flex flex-col items-center w-full gap-4">
              <SiteLogo site={site} headingFont={headingFont} />
              <nav className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
                {menuItems.map((item) => (
                  <NavItem key={item.id} item={item} siteId={siteId ?? ''} active={isActive(location, item)} />
                ))}
              </nav>
            </div>
          ) : (
            <>
              <SiteLogo site={site} headingFont={headingFont} />
              <nav className="flex items-center gap-6">
                {menuItems.map((item) => (
                  <NavItem key={item.id} item={item} siteId={siteId ?? ''} active={isActive(location, item)} />
                ))}
              </nav>
            </>
          )}
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer
        className="border-t mt-16"
        style={{ borderColor: 'var(--pub-border)', backgroundColor: 'var(--pub-surface)' }}
      >
        <div className="max-w-6xl mx-auto px-6 py-8 text-center">
          <p className="text-sm" style={{ color: 'var(--pub-text-muted)' }}>
            {theme.footerText ?? `© ${new Date().getFullYear()} ${site.name}. All rights reserved.`}
          </p>
        </div>
      </footer>
    </div>
    </>
  );
}

function SiteLogo({ site, headingFont }: { site: PublicSite; headingFont: string }) {
  return (
    <Link to={`/s/${site.id}`} className="flex items-center gap-2.5">
      {site.logo_url && (
        <img src={site.logo_url} alt={site.name} className="h-8 w-auto object-contain" />
      )}
      {!site.logo_url && (
        <span
          className="w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold text-sm"
          style={{ backgroundColor: 'var(--pub-primary)' }}
        >
          {site.name.charAt(0)}
        </span>
      )}
      <span className="font-semibold text-lg" style={{ fontFamily: headingFont, color: 'var(--pub-text)' }}>
        {site.name}
      </span>
    </Link>
  );
}

function NavItem({ item, siteId, active }: { item: PublicMenuItem; siteId: string; active: boolean }) {
  const href = item.url
    ? item.is_external
      ? item.url
      : item.url.startsWith('/')
        ? `/s/${siteId}${item.url}`
        : `/s/${siteId}/${item.url}`
    : null;

  const cls = `text-sm font-medium transition-colors ${active ? '' : 'hover:opacity-80'}`;
  const style = active
    ? { color: 'var(--pub-primary)' }
    : { color: 'var(--pub-text-muted)' };

  if (!href) return <span className={cls} style={style}>{item.label}</span>;

  if (item.is_external) {
    return (
      <a href={href} target={item.target} rel="noopener noreferrer" className={cls} style={style}>
        {item.label}
        <ExternalLink className="w-3 h-3 inline ml-1 opacity-50" />
      </a>
    );
  }

  return (
    <Link to={href} className={cls} style={style}>
      {item.label}
    </Link>
  );
}

function isActive(location: { pathname: string }, item: PublicMenuItem): boolean {
  if (!item.url) return false;
  const path = location.pathname;
  return path.endsWith(item.url) || path.endsWith(item.url + '/');
}

function shadeColor(hex: string, percent: number): string {
  const num = parseInt(hex.replace('#', ''), 16);
  const amt = Math.round(2.55 * percent);
  const R = Math.max(0, Math.min(255, (num >> 16) + amt));
  const G = Math.max(0, Math.min(255, ((num >> 8) & 0xff) + amt));
  const B = Math.max(0, Math.min(255, (num & 0xff) + amt));
  return `#${((R << 16) | (G << 8) | B).toString(16).padStart(6, '0')}`;
}
