import { useEffect, useState } from 'react';
import { UserCog, Trash2, Shield, Crown } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/components/ui/Toast';
import { setMemberRole, removeMember, userMessageWrap } from '@/lib/team';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import type { SiteMember, SiteRole } from '@/types/database';

const ROLES: SiteRole[] = ['admin', 'editor', 'author'];

const roleIcon: Record<SiteRole, typeof Crown> = {
  admin: Crown,
  editor: Shield,
  author: UserCog,
};

const roleColor: Record<SiteRole, string> = {
  admin: 'bg-amber-100 text-amber-700',
  editor: 'bg-blue-100 text-blue-700',
  author: 'bg-slate-100 text-slate-600',
};

export function TeamPage() {
  const { activeSite, activeRole, user } = useAuth();
  const toast = useToast();
  const [members, setMembers] = useState<SiteMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<SiteMember | null>(null);
  const [removing, setRemoving] = useState(false);

  const isAdmin = activeRole === 'admin';

  useEffect(() => {
    if (!activeSite) return;
    let cancelled = false;
    setLoading(true);
    (async () => {
      const { data, error } = await supabase
        .from('site_members')
        .select('*')
        .eq('site_id', activeSite.id)
        .order('joined_at', { ascending: true });
      if (cancelled) return;
      if (error) toast.show('Could not load team members.', 'error');
      else setMembers((data ?? []) as SiteMember[]);
      setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [activeSite]);

  async function handleRoleChange(memberId: string, userId: string, role: SiteRole) {
    if (!activeSite) return;
    try {
      await setMemberRole(activeSite.id, userId, role);
      setMembers((prev) => prev.map((m) => (m.id === memberId ? { ...m, role } : m)));
      toast.show('Role updated');
    } catch (err) {
      toast.show(userMessageWrap(err), 'error');
    }
  }

  async function handleRemove() {
    if (!deleteTarget || !activeSite) return;
    setRemoving(true);
    try {
      await removeMember(activeSite.id, deleteTarget.id);
      setMembers((prev) => prev.filter((m) => m.id !== deleteTarget.id));
      toast.show('Member removed');
    } catch (err) {
      toast.show(userMessageWrap(err), 'error');
    } finally {
      setRemoving(false);
      setDeleteTarget(null);
    }
  }

  if (loading) {
    return <div className="flex items-center justify-center h-full py-20"><p className="text-sm text-slate-400">Loading...</p></div>;
  }

  return (
    <div className="p-6 lg:p-8 max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-slate-900">Team</h1>
        <p className="text-sm text-slate-500 mt-1">{members.length} member(s) on this site.</p>
      </div>

      <div className="card overflow-hidden">
        {members.map((member) => {
          const RoleIcon = roleIcon[member.role];
          const isSelf = member.user_id === user?.id;
          return (
            <div key={member.id} className="flex items-center gap-4 px-4 py-4 border-b border-slate-100 last:border-0 hover:bg-slate-50 transition-colors">
              <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center text-sm font-semibold text-slate-600">
                ?
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-medium text-slate-800">
                    {member.user_id.slice(0, 8)}...
                  </p>
                  {isSelf && <span className="badge badge-neutral">You</span>}
                </div>
                <p className="text-xs text-slate-400">Joined {new Date(member.joined_at).toLocaleDateString()}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className={`badge ${roleColor[member.role]} flex items-center gap-1`}>
                  <RoleIcon className="w-3 h-3" />
                  {member.role}
                </span>
                {isAdmin && !isSelf && (
                  <div className="flex items-center gap-1">
                    <select
                      value={member.role}
                      onChange={(e) => handleRoleChange(member.id, member.user_id, e.target.value as SiteRole)}
                      className="input py-1 px-2 text-xs max-w-28"
                    >
                      {ROLES.map((r) => (
                        <option key={r} value={r}>{r}</option>
                      ))}
                    </select>
                    <button
                      onClick={() => setDeleteTarget(member)}
                      className="p-1.5 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-600 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {!isAdmin && (
        <p className="text-xs text-slate-400 mt-4">Only admins can manage team members.</p>
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleRemove}
        title="Remove member"
        message="Remove this member from the site? They will lose all access."
        confirmLabel={removing ? 'Removing...' : 'Remove'}
        danger
      />
    </div>
  );
}
