import { useParams, Link } from 'react-router-dom';
import { Calendar, ArrowLeft, FileText } from 'lucide-react';
import type { PublicSite, PublicContentItem } from '@/lib/public-api';
import { formatDate } from '@/lib/format';

interface ContentPageProps {
  site: PublicSite;
  item: PublicContentItem;
}

export function PublicContentPage({ site, item }: ContentPageProps) {
  const { siteId } = useParams<{ siteId: string }>();
  const theme = site.active_theme ?? {};
  const headingFont = theme.headingFont ?? 'Inter, system-ui, sans-serif';

  const fv = item.field_values ?? {};
  const body = item.body ?? {};
  const contentText = (body.body as string) ?? (fv.body as string) ?? '';
  const excerpt = item.excerpt ?? ((fv.excerpt as string) ?? null);

  const seoTitle = item.seo_title ?? item.title;

  return (
    <div>
      <article className="max-w-3xl mx-auto px-6 py-12">
        <Link
          to={`/s/${siteId}/${item.content_type_slug}`}
          className="inline-flex items-center gap-2 text-sm font-medium mb-8 hover:opacity-80"
          style={{ color: 'var(--pub-primary)' }}
        >
          <ArrowLeft className="w-4 h-4" />
          All {item.content_type_name}
        </Link>

        <span
          className="text-xs font-medium uppercase tracking-wide block mb-3"
          style={{ color: 'var(--pub-primary)' }}
        >
          {item.content_type_name}
        </span>

        <h1
          className="text-3xl sm:text-4xl font-bold leading-tight"
          style={{ fontFamily: headingFont, color: 'var(--pub-text)', letterSpacing: '-0.02em' }}
        >
          {item.title}
        </h1>

        {excerpt && (
          <p className="mt-4 text-lg" style={{ color: 'var(--pub-text-muted)' }}>
            {excerpt}
          </p>
        )}

        {item.published_at && (
          <div className="flex items-center gap-2 mt-4 text-sm" style={{ color: 'var(--pub-text-muted)' }}>
            <Calendar className="w-4 h-4" />
            {formatDate(item.published_at)}
          </div>
        )}

        {item.featured_image_url && (
          <img
            src={item.featured_image_url}
            alt={item.title}
            className="mt-8 w-full rounded-xl object-cover max-h-96"
            style={{ borderRadius: 'var(--pub-radius)' }}
          />
        )}

        {contentText && (
          <div
            className="mt-8 prose max-w-none"
            style={{ color: 'var(--pub-text)' }}
            dangerouslySetInnerHTML={{ __html: contentText }}
          />
        )}

        <ContentFields item={item} />
      </article>
    </div>
  );
}

function ContentFields({ item }: { item: PublicContentItem }) {
  const fv = item.field_values ?? {};
  const body = item.body ?? {};
  const skip = new Set(['title', 'body', 'excerpt', 'category', 'tags']);
  const entries = Object.entries({ ...body, ...fv }).filter(([key]) => !skip.has(key));

  if (entries.length === 0) return null;

  return (
    <div className="mt-8 pt-8 border-t" style={{ borderColor: 'var(--pub-border)' }}>
      <dl className="grid sm:grid-cols-2 gap-x-6 gap-y-4">
        {entries.map(([key, value]) => {
          if (value === null || value === undefined || value === '') return null;
          return (
            <div key={key}>
              <dt
                className="text-xs font-semibold uppercase tracking-wide mb-1"
                style={{ color: 'var(--pub-text-muted)' }}
              >
                {key.replace(/_/g, ' ')}
              </dt>
              <dd className="text-sm" style={{ color: 'var(--pub-text)' }}>
                {typeof value === 'string' && value.startsWith('http') ? (
                  <a href={value} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--pub-primary)' }}>
                    {value}
                  </a>
                ) : (
                  String(value)
                )}
              </dd>
            </div>
          );
        })}
      </dl>
    </div>
  );
}

export function PublicContentListPage({
  site,
  content,
  typeSlug,
}: {
  site: PublicSite;
  content: PublicContentItem[];
  typeSlug: string;
}) {
  const { siteId } = useParams<{ siteId: string }>();
  const theme = site.active_theme ?? {};
  const headingFont = theme.headingFont ?? 'Inter, system-ui, sans-serif';
  const filtered = content.filter((c) => c.content_type_slug === typeSlug);

  const typeName = filtered[0]?.content_type_name ?? typeSlug;

  return (
    <div className="max-w-6xl mx-auto px-6 py-12">
      <Link
        to={`/s/${siteId}`}
        className="inline-flex items-center gap-2 text-sm font-medium mb-8 hover:opacity-80"
        style={{ color: 'var(--pub-primary)' }}
      >
        <ArrowLeft className="w-4 h-4" />
        Home
      </Link>

      <h1 className="text-3xl font-bold mb-8" style={{ fontFamily: headingFont, color: 'var(--pub-text)' }}>
        {typeName}
      </h1>

      {filtered.length === 0 ? (
        <div className="text-center py-16">
          <FileText className="w-12 h-12 mx-auto opacity-30" style={{ color: 'var(--pub-text-muted)' }} />
          <p className="mt-4 text-sm" style={{ color: 'var(--pub-text-muted)' }}>No published content yet.</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((item) => (
            <Link
              key={item.id}
              to={`/s/${siteId}/${item.content_type_slug}/${item.slug}`}
              className="block group rounded-xl overflow-hidden border transition-shadow hover:shadow-lg"
              style={{ borderColor: 'var(--pub-border)', backgroundColor: 'var(--pub-bg)' }}
            >
              {item.featured_image_url && (
                <div className="aspect-video overflow-hidden">
                  <img
                    src={item.featured_image_url}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
              )}
              <div className="p-5">
                <h3 className="text-lg font-semibold group-hover:opacity-80 transition-opacity" style={{ color: 'var(--pub-text)' }}>
                  {item.title}
                </h3>
                {item.excerpt && (
                  <p className="text-sm mt-2 line-clamp-2" style={{ color: 'var(--pub-text-muted)' }}>
                    {item.excerpt}
                  </p>
                )}
                {item.published_at && (
                  <div className="flex items-center gap-1.5 mt-3 text-xs" style={{ color: 'var(--pub-text-muted)' }}>
                    <Calendar className="w-3 h-3" />
                    {formatDate(item.published_at)}
                  </div>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
