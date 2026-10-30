import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  fetchPublicSite,
  fetchPublicMenuItems,
  fetchPublishedContent,
  fetchPublicContentBySlug,
  type PublicSite,
  type PublicMenuItem,
  type PublicContentItem,
} from '@/lib/public-api';
import { PublicSiteLayout } from '@/components/public/PublicSiteLayout';
import { PublicHomePage } from '@/pages/public/PublicHomePage';
import { PublicContentPage, PublicContentListPage } from '@/pages/public/PublicContentPage';
import { FullPageSpinner } from '@/components/ui/Spinner';

export function PublicSiteRoute() {
  const { siteId, typeSlug, slug } = useParams<{ siteId: string; typeSlug?: string; slug?: string }>();
  const navigate = useNavigate();
  const [site, setSite] = useState<PublicSite | null>(null);
  const [menuItems, setMenuItems] = useState<PublicMenuItem[]>([]);
  const [content, setContent] = useState<PublicContentItem[]>([]);
  const [detailItem, setDetailItem] = useState<PublicContentItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!siteId) return;
    let cancelled = false;
    setLoading(true);
    setNotFound(false);
    setDetailItem(null);

    (async () => {
      try {
        const [s, menu, items] = await Promise.all([
          fetchPublicSite(siteId),
          fetchPublicMenuItems(siteId),
          fetchPublishedContent(siteId),
        ]);
        if (cancelled) return;

        if (!s) {
          setNotFound(true);
          setLoading(false);
          return;
        }

        setSite(s);
        setMenuItems(menu);
        setContent(items);

        if (typeSlug && slug) {
          const detail = await fetchPublicContentBySlug(siteId, typeSlug, slug);
          if (cancelled) return;
          if (!detail) {
            setNotFound(true);
            setLoading(false);
            return;
          }
          setDetailItem(detail);
        }

        setLoading(false);
      } catch {
        if (!cancelled) {
          setNotFound(true);
          setLoading(false);
        }
      }
    })();

    return () => { cancelled = true; };
  }, [siteId, typeSlug, slug, navigate]);

  if (loading) return <FullPageSpinner message="Loading site..." />;

  if (notFound || !site) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
        <div className="max-w-md text-center">
          <h1 className="text-2xl font-semibold text-slate-900">Site not found</h1>
          <p className="text-sm text-slate-500 mt-2">The site you're looking for doesn't exist or isn't published.</p>
        </div>
      </div>
    );
  }

  if (typeSlug && slug && detailItem) {
    return (
      <PublicSiteLayout site={site} menuItems={menuItems}>
        <PublicContentPage site={site} item={detailItem} />
      </PublicSiteLayout>
    );
  }

  if (typeSlug && !slug) {
    return (
      <PublicSiteLayout site={site} menuItems={menuItems}>
        <PublicContentListPage site={site} content={content} typeSlug={typeSlug} />
      </PublicSiteLayout>
    );
  }

  return (
    <PublicSiteLayout site={site} menuItems={menuItems}>
      <PublicHomePage site={site} content={content} />
    </PublicSiteLayout>
  );
}
