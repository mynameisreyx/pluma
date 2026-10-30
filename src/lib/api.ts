import { supabase } from '@/lib/supabase';
import type { ContentItem, ContentStatus, Site } from '@/types/database';

export async function createSiteWithAdmin(params: {
  name: string;
  domain?: string;
  tagline?: string;
  description?: string;
}): Promise<string> {
  const { data, error } = await supabase.rpc('create_site_with_admin', {
    p_name: params.name,
    p_domain: params.domain || null,
    p_tagline: params.tagline || null,
    p_description: params.description || null,
  });
  if (error) throw error;
  return data as string;
}

export async function seedDefaultContentTypes(siteId: string): Promise<void> {
  const { error } = await supabase.rpc('seed_default_content_types', { p_site_id: siteId });
  if (error) throw error;
}

export interface DashboardStats {
  totalContent: number;
  publishedContent: number;
  draftContent: number;
  totalContentTypes: number;
  totalMedia: number;
  totalMembers: number;
}

export async function fetchDashboardStats(siteId: string): Promise<DashboardStats> {
  const [content, contentTypes, media, members] = await Promise.all([
    supabase.from('content_items').select('status').eq('site_id', siteId),
    supabase.from('content_types').select('id').eq('site_id', siteId),
    supabase.from('media_files').select('id').eq('site_id', siteId),
    supabase.from('site_members').select('id').eq('site_id', siteId),
  ]);

  const statuses = (content.data ?? []) as Pick<ContentItem, 'status'>[];
  return {
    totalContent: statuses.length,
    publishedContent: statuses.filter((s) => s.status === 'published').length,
    draftContent: statuses.filter((s) => s.status === 'draft').length,
    totalContentTypes: contentTypes.data?.length ?? 0,
    totalMedia: media.data?.length ?? 0,
    totalMembers: members.data?.length ?? 0,
  };
}

export async function updateSite(
  site: Site,
  patch: Partial<Pick<Site, 'name' | 'domain' | 'tagline' | 'description' | 'logo_url' | 'active_theme' | 'is_active'>>
): Promise<void> {
  const { error } = await supabase.from('sites').update(patch).eq('id', site.id);
  if (error) throw error;
}

export async function deleteContentItem(siteId: string, itemId: string): Promise<void> {
  const { error } = await supabase.from('content_items').delete().eq('id', itemId).eq('site_id', siteId);
  if (error) throw error;
}

export function statusBadgeClass(status: ContentStatus): string {
  switch (status) {
    case 'published':
      return 'badge-success';
    case 'draft':
      return 'badge-neutral';
    case 'scheduled':
      return 'badge-warning';
    case 'archived':
      return 'badge-error';
  }
}

export async function publishContentItem(siteId: string, itemId: string): Promise<void> {
  const { error } = await supabase
    .from('content_items')
    .update({ status: 'published', published_at: new Date().toISOString() })
    .eq('id', itemId)
    .eq('site_id', siteId);
  if (error) throw error;
}

export async function unpublishContentItem(siteId: string, itemId: string): Promise<void> {
  const { error } = await supabase
    .from('content_items')
    .update({ status: 'draft', published_at: null })
    .eq('id', itemId)
    .eq('site_id', siteId);
  if (error) throw error;
}

export async function setMemberRole(siteId: string, userId: string, role: string): Promise<void> {
  const { error } = await supabase.rpc('set_member_role', {
    p_site_id: siteId,
    p_user_id: userId,
    p_role: role,
  });
  if (error) throw error;
}

export async function removeMember(siteId: string, memberId: string): Promise<void> {
  const { error } = await supabase.from('site_members').delete().eq('id', memberId).eq('site_id', siteId);
  if (error) throw error;
}
