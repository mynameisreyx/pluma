import type { ThemeConfig } from '@/types/database';

interface PreviewProps {
  theme: ThemeConfig;
  className?: string;
}

export function TemplatePreview({ theme, className = '' }: PreviewProps) {
  const primary = theme.primaryColor ?? '#2563eb';
  const bg = theme.backgroundColor ?? '#ffffff';
  const text = theme.textColor ?? '#0f172a';
  const accent = theme.accentColor ?? '#f59e0b';
  const surface = theme.secondaryColor ?? '#f1f5f9';
  const headingFont = theme.headingFont ?? 'Inter, sans-serif';
  const bodyFont = theme.bodyFont ?? 'Inter, sans-serif';
  const radiusMap = { none: '0', small: '3px', medium: '6px', large: '10px', full: '9999px' };
  const radius = radiusMap[theme.rounded ?? 'medium'];

  return (
    <div
      className={`relative overflow-hidden ${className}`}
      style={{ backgroundColor: bg, borderRadius: radius }}
    >
      <div
        className="px-4 py-3 flex items-center justify-between"
        style={{ borderBottom: `1px solid ${shadeColor(text, 85)}` }}
      >
        <div className="flex items-center gap-2">
          <div
            className="w-4 h-4 flex items-center justify-center text-white text-[8px] font-bold"
            style={{ backgroundColor: primary, borderRadius: radius }}
          >
            A
          </div>
          <span className="text-[10px] font-semibold" style={{ color: text, fontFamily: headingFont }}>
            Acme Inc.
          </span>
        </div>
        <div className="flex gap-2.5">
          {[0, 1, 2].map((i) => (
            <span key={i} className="text-[8px]" style={{ color: shadeColor(text, 50), fontFamily: bodyFont }}>
              Nav
            </span>
          ))}
        </div>
      </div>

      <div
        className="px-4 py-6 text-center"
        style={{ backgroundColor: primary, color: '#fff' }}
      >
        <p className="text-[14px] font-bold leading-tight" style={{ fontFamily: headingFont }}>
          Your Headline
        </p>
        <p className="text-[8px] mt-1.5 opacity-80" style={{ fontFamily: bodyFont }}>
          A short tagline goes here
        </p>
      </div>

      <div className="px-4 py-3 grid grid-cols-3 gap-2">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="p-2"
            style={{ backgroundColor: surface, borderRadius: radius }}
          >
            <div className="h-1.5 w-3/4 rounded" style={{ backgroundColor: shadeColor(text, 70) }} />
            <div className="mt-1 h-1 w-full rounded" style={{ backgroundColor: shadeColor(text, 85) }} />
            <div className="mt-0.5 h-1 w-2/3 rounded" style={{ backgroundColor: shadeColor(text, 85) }} />
          </div>
        ))}
      </div>

      <div className="px-4 py-2 flex justify-center">
        <div
          className="px-3 py-1 text-[8px] font-medium text-white"
          style={{ backgroundColor: accent, borderRadius: radius, fontFamily: bodyFont }}
        >
          Button
        </div>
      </div>
    </div>
  );
}

function shadeColor(hex: string, percent: number): string {
  const num = parseInt(hex.replace('#', ''), 16);
  const amt = Math.round(2.55 * percent);
  const R = Math.max(0, Math.min(255, (num >> 16) + amt));
  const G = Math.max(0, Math.min(255, ((num >> 8) & 0xff) + amt));
  const B = Math.max(0, Math.min(255, (num & 0xff) + amt));
  return `#${((R << 16) | (G << 8) | B).toString(16).padStart(6, '0')}`;
}
