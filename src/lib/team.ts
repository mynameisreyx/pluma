import { supabase } from '@/lib/supabase';

export function userMessageWrap(error: unknown, fallback = 'Something went wrong. Please try again.'): string {
  const e = error as { code?: string; message?: string } | null;
  if (e?.code === '42501') return "You don't have permission to do that.";
  if (e?.message) return e.message;
  return fallback;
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
