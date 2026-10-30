import { Link, useParams } from 'react-router-dom';
import { ArrowRight, Calendar } from 'lucide-react';
import type { PublicSite, PublicContentItem } from '@/lib/public-api';
import type { HomepageSection } from '@/types/database';
import { formatDate } from '@/lib/format';

interface HomePageProps {
  site: PublicSite;
  content: PublicContentItem[];
}

export function PublicHomePage({ site, content }: HomePageProps) {
  const { siteId } = useParams<{ siteId: string }>();
  const sections = (site.homepage_sections ?? []).filter((s) => s.enabled).sort((a, b) => a.order - b.order);

  if (sections.length === 0) {
    return (
      <DefaultHome site={site} content={content} siteId={siteId ?? ''} />
    );
  }

  return (
    <div>
      {sections.map((section) => (
        <SectionRenderer
          key={section.id}
          section={section}
          site={site}
          content={content}
          siteId={siteId ?? ''}
        />
      ))}
    </div>
  );
}

function SectionRenderer({
  section,
  site,
  content,
  siteId,
}: {
  section: HomepageSection;
  site: PublicSite;
  content: PublicContentItem[];
  siteId: string;
}) {
  switch (section.type) {
    case 'hero':
      return <HeroSection site={site} section={section} />;
    case 'featured':
      return <FeaturedSection content={content} section={section} siteId={siteId} />;
    case 'services-grid':
      return <ServicesGridSection content={content} section={section} siteId={siteId} />;
    case 'blog-list':
      return <BlogListSection content={content} section={section} siteId={siteId} />;
    case 'testimonials':
      return <TestimonialsSection section={section} />;
    case 'contact':
      return <ContactSection section={section} siteId={siteId} />;
    case 'custom':
      return <CustomSection section={section} />;
    default:
      return null;
  }
}

function HeroSection({ site, section }: { site: PublicSite; section: HomepageSection }) {
  return (
    <section
      className="relative overflow-hidden"
      style={{ backgroundColor: 'var(--pub-primary)', color: '#fff' }}
    >
      <div className="max-w-4xl mx-auto px-6 py-24 text-center">
        <h1
          className="text-4xl sm:text-5xl font-bold leading-tight"
          style={{ letterSpacing: '-0.02em' }}
        >
          {section.title ?? site.name}
        </h1>
        {(site.tagline || site.description) && (
          <p className="mt-4 text-lg opacity-90 max-w-2xl mx-auto">
            {site.tagline ?? site.description}
          </p>
        )}
      </div>
      <div
        className="absolute bottom-0 left-0 right-0 h-16"
        style={{ background: 'var(--pub-bg)', clipPath: 'polygon(0 100%, 100% 100%, 100% 0)' }}
      />
    </section>
  );
}

function FeaturedSection({
  content,
  section,
  siteId,
}: {
  content: PublicContentItem[];
  section: HomepageSection;
  siteId: string;
}) {
  const featured = content.slice(0, 3);
  if (featured.length === 0) return null;

  return (
    <section className="max-w-6xl mx-auto px-6 py-16">
      <h2 className="text-2xl font-bold text-center mb-8" style={{ color: 'var(--pub-text)' }}>
        {section.title ?? 'Featured'}
      </h2>
      <div className="grid sm:grid-cols-3 gap-6">
        {featured.map((item) => (
          <ContentCard key={item.id} item={item} siteId={siteId} />
        ))}
      </div>
    </section>
  );
}

function ServicesGridSection({
  content,
  section,
  siteId,
}: {
  content: PublicContentItem[];
  section: HomepageSection;
  siteId: string;
}) {
  const services = content.filter((c) => c.content_type_slug === 'services');
  if (services.length === 0) return null;

  return (
    <section className="max-w-6xl mx-auto px-6 py-16">
      <h2 className="text-2xl font-bold text-center mb-8" style={{ color: 'var(--pub-text)' }}>
        {section.title ?? 'Our Services'}
      </h2>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {services.map((item) => (
          <ServiceCard key={item.id} item={item} siteId={siteId} />
        ))}
      </div>
    </section>
  );
}

function BlogListSection({
  content,
  section,
  siteId,
}: {
  content: PublicContentItem[];
  section: HomepageSection;
  siteId: string;
}) {
  const posts = content.filter((c) => c.content_type_slug === 'blog-posts').slice(0, 6);
  if (posts.length === 0) return null;

  return (
    <section
      className="py-16"
      style={{ backgroundColor: 'var(--pub-surface)' }}
    >
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold" style={{ color: 'var(--pub-text)' }}>
            {section.title ?? 'Latest Posts'}
          </h2>
          <Link
            to={`/s/${siteId}/blog-posts`}
            className="text-sm font-medium flex items-center gap-1 hover:opacity-80"
            style={{ color: 'var(--pub-primary)' }}
          >
            View all <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts.map((item) => (
            <ContentCard key={item.id} item={item} siteId={siteId} />
          ))}
        </div>
      </div>
    </section>
  );
}

function TestimonialsSection({ section }: { section: HomepageSection }) {
  return (
    <section className="max-w-4xl mx-auto px-6 py-16 text-center">
      <h2 className="text-2xl font-bold mb-8" style={{ color: 'var(--pub-text)' }}>
        {section.title ?? 'Testimonials'}
      </h2>
      <p className="text-sm" style={{ color: 'var(--pub-text-muted)' }}>
        Add testimonials through the section configuration.
      </p>
    </section>
  );
}

function ContactSection({ section, siteId }: { section: HomepageSection; siteId: string }) {
  return (
    <section className="max-w-4xl mx-auto px-6 py-16 text-center">
      <h2 className="text-2xl font-bold mb-4" style={{ color: 'var(--pub-text)' }}>
        {section.title ?? 'Get in Touch'}
      </h2>
      <p className="mb-6" style={{ color: 'var(--pub-text-muted)' }}>
        We'd love to hear from you.
      </p>
      <Link
        to={`/s/${siteId}/pages/contact`}
        className="inline-flex items-center gap-2 px-6 py-3 rounded-lg font-medium text-white"
        style={{ backgroundColor: 'var(--pub-primary)' }}
      >
        Contact us <ArrowRight className="w-4 h-4" />
      </Link>
    </section>
  );
}

function CustomSection({ section }: { section: HomepageSection }) {
  if (!section.config?.html) return null;
  return (
    <section className="max-w-4xl mx-auto px-6 py-16">
      {section.title && (
        <h2 className="text-2xl font-bold mb-6" style={{ color: 'var(--pub-text)' }}>{section.title}</h2>
      )}
      <div
        className="prose max-w-none"
        style={{ color: 'var(--pub-text)' }}
        dangerouslySetInnerHTML={{ __html: section.config.html as string }}
      />
    </section>
  );
}

function DefaultHome({ site, content, siteId }: { site: PublicSite; content: PublicContentItem[]; siteId: string }) {
  return (
    <div>
      <section
        className="relative overflow-hidden"
        style={{ backgroundColor: 'var(--pub-primary)', color: '#fff' }}
      >
        <div className="max-w-4xl mx-auto px-6 py-24 text-center">
          <h1 className="text-4xl sm:text-5xl font-bold leading-tight" style={{ letterSpacing: '-0.02em' }}>
            {site.name}
          </h1>
          {site.tagline && <p className="mt-4 text-lg opacity-90 max-w-2xl mx-auto">{site.tagline}</p>}
        </div>
      </section>

      {content.length > 0 && (
        <section className="max-w-6xl mx-auto px-6 py-16">
          <h2 className="text-2xl font-bold mb-8" style={{ color: 'var(--pub-text)' }}>Latest Content</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {content.slice(0, 6).map((item) => (
              <ContentCard key={item.id} item={item} siteId={siteId} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function ContentCard({ item, siteId }: { item: PublicContentItem; siteId: string }) {
  return (
    <Link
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
        <span
          className="text-xs font-medium uppercase tracking-wide"
          style={{ color: 'var(--pub-primary)' }}
        >
          {item.content_type_name}
        </span>
        <h3 className="text-lg font-semibold mt-1 group-hover:opacity-80 transition-opacity" style={{ color: 'var(--pub-text)' }}>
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
  );
}

function ServiceCard({ item, siteId }: { item: PublicContentItem; siteId: string }) {
  const fieldValues = item.field_values ?? {};
  const description = (fieldValues.excerpt as string) ?? (fieldValues.description as string) ?? item.excerpt ?? '';
  const price = fieldValues.price as string | undefined;

  return (
    <Link
      to={`/s/${siteId}/${item.content_type_slug}/${item.slug}`}
      className="block p-6 rounded-xl border transition-shadow hover:shadow-lg group"
      style={{ borderColor: 'var(--pub-border)', backgroundColor: 'var(--pub-bg)' }}
    >
      <h3 className="text-lg font-semibold group-hover:opacity-80 transition-opacity" style={{ color: 'var(--pub-text)' }}>
        {item.title}
      </h3>
      {description && (
        <p className="text-sm mt-2 line-clamp-3" style={{ color: 'var(--pub-text-muted)' }}>{description}</p>
      )}
      {price && (
        <p className="mt-3 text-lg font-bold" style={{ color: 'var(--pub-primary)' }}>{price}</p>
      )}
    </Link>
  );
}
