import { supabase } from '@/lib/supabase';
import type { HomepageSection, Site, ThemeConfig } from '@/types/database';

export interface PublicSite {
  id: string;
  name: string;
  domain: string | null;
  tagline: string | null;
  description: string | null;
  logo_url: string | null;
  favicon_url: string | null;
  active_theme: ThemeConfig;
  homepage_sections: HomepageSection[];
}

export interface PublicMenuItem {
  id: string;
  site_id: string;
  label: string;
  url: string | null;
  content_item_id: string | null;
  content_type_id: string | null;
  parent_id: string | null;
  sort_order: number;
  is_external: boolean;
  target: string;
}

export interface PublicContentItem {
  id: string;
  site_id: string;
  content_type_id: string;
  title: string;
  slug: string;
  body: Record<string, unknown>;
  field_values: Record<string, unknown>;
  excerpt: string | null;
  featured_image_url: string | null;
  seo_title: string | null;
  seo_description: string | null;
  seo_keywords: string | null;
  og_image_url: string | null;
  published_at: string | null;
  created_at: string;
  content_type_slug: string;
  content_type_name: string;
  content_type_icon: string;
}

export async function fetchPublicSite(siteId: string): Promise<PublicSite | null> {
  const { data, error } = await supabase
    .from('public_sites')
    .select('*')
    .eq('id', siteId)
    .maybeSingle();
  if (error || !data) return null;
  return data as PublicSite;
}

export async function fetchPublicMenuItems(siteId: string): Promise<PublicMenuItem[]> {
  const { data, error } = await supabase
    .from('public_menu_items')
    .select('*')
    .eq('site_id', siteId)
    .order('sort_order', { ascending: true });
  if (error || !data) return [];
  return data as PublicMenuItem[];
}

export async function fetchPublishedContent(siteId: string, contentTypeSlug?: string): Promise<PublicContentItem[]> {
  let query = supabase
    .from('public_content')
    .select('*')
    .eq('site_id', siteId)
    .order('published_at', { ascending: false });
  if (contentTypeSlug) {
    query = query.eq('content_type_slug', contentTypeSlug);
  }
  const { data, error } = await query;
  if (error || !data) return [];
  return data as PublicContentItem[];
}

export async function fetchPublicContentBySlug(siteId: string, typeSlug: string, slug: string): Promise<PublicContentItem | null> {
  const { data, error } = await supabase
    .from('public_content')
    .select('*')
    .eq('site_id', siteId)
    .eq('content_type_slug', typeSlug)
    .eq('slug', slug)
    .maybeSingle();
  if (error || !data) return null;
  return data as PublicContentItem;
}

export async function fetchRecentContent(siteId: string, typeSlug: string, limit = 6): Promise<PublicContentItem[]> {
  const { data, error } = await supabase
    .from('public_content')
    .select('*')
    .eq('site_id', siteId)
    .eq('content_type_slug', typeSlug)
    .order('published_at', { ascending: false })
    .limit(limit);
  if (error || !data) return [];
  return data as PublicContentItem[];
}
