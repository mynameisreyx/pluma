import { useEffect, useRef, useState } from 'react';
import { Image as ImageIcon, Upload, Trash2, Copy, Search } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/components/ui/Toast';
import { userMessage } from '@/lib/errors';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import type { MediaFile } from '@/types/database';
import { formatDate } from '@/lib/format';

export function MediaPage() {
  const { activeSite } = useAuth();
  const toast = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<MediaFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [search, setSearch] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<MediaFile | null>(null);

  useEffect(() => {
    if (!activeSite) return;
    let cancelled = false;
    setLoading(true);
    (async () => {
      const { data, error } = await supabase
        .from('media_files')
        .select('*')
        .eq('site_id', activeSite.id)
        .order('created_at', { ascending: false });
      if (cancelled) return;
      if (error) toast.show(userMessage(error), 'error');
      else setFiles((data ?? []) as MediaFile[]);
      setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [activeSite]);

  const filtered = files.filter((f) => !search || f.filename.toLowerCase().includes(search.toLowerCase()));

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    if (!e.target.files || !activeSite) return;
    const uploadedFiles = Array.from(e.target.files);
    setUploading(true);
    try {
      const userId = (await supabase.auth.getUser()).data.user?.id;
      for (const file of uploadedFiles) {
        const ext = file.name.split('.').pop();
        const path = `${activeSite.id}/${crypto.randomUUID()}.${ext}`;
        const { error: upErr } = await supabase.storage
          .from('media')
          .upload(path, file);
        if (upErr) throw upErr;

        const { data: urlData } = supabase.storage.from('media').getPublicUrl(path);

        const { error: dbErr } = await supabase.from('media_files').insert({
          site_id: activeSite.id,
          filename: file.name,
          storage_path: path,
          mime_type: file.type,
          file_size: file.size,
          uploaded_by: userId,
        });
        if (dbErr) throw dbErr;
      }
      toast.show(`${uploadedFiles.length} file(s) uploaded`);
      const { data } = await supabase
        .from('media_files')
        .select('*')
        .eq('site_id', activeSite.id)
        .order('created_at', { ascending: false });
      setFiles((data ?? []) as MediaFile[]);
    } catch (err) {
      toast.show(userMessage(err, 'Upload failed. Make sure storage is configured.'), 'error');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  }

  async function handleDelete() {
    if (!deleteTarget || !activeSite) return;
    try {
      const { error: storageErr } = await supabase.storage
        .from('media')
        .remove([deleteTarget.storage_path]);
      if (storageErr) console.warn('Storage cleanup failed:', storageErr.message);

      const { error } = await supabase
        .from('media_files')
        .delete()
        .eq('id', deleteTarget.id)
        .eq('site_id', activeSite.id);
      if (error) throw error;

      setFiles((prev) => prev.filter((f) => f.id !== deleteTarget.id));
      toast.show('File deleted');
    } catch (err) {
      toast.show(userMessage(err), 'error');
    } finally {
      setDeleteTarget(null);
    }
  }

  function copyUrl(file: MediaFile) {
    const url = supabase.storage.from('media').getPublicUrl(file.storage_path).data.publicUrl;
    navigator.clipboard.writeText(url);
    toast.show('URL copied to clipboard');
  }

  if (loading) {
    return <div className="flex items-center justify-center h-full py-20"><p className="text-sm text-slate-400">Loading...</p></div>;
  }

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Media Library</h1>
          <p className="text-sm text-slate-500 mt-1">{files.length} file(s) total</p>
        </div>
        <div>
          <input ref={fileInputRef} type="file" multiple onChange={handleUpload} className="hidden" accept="image/*,video/*,audio/*,.pdf,.doc,.docx" />
          <button className="btn btn-primary" onClick={() => fileInputRef.current?.click()} disabled={uploading}>
            <Upload className="w-4 h-4" />
            {uploading ? 'Uploading...' : 'Upload files'}
          </button>
        </div>
      </div>

      <div className="relative max-w-xs mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input
          className="input pl-9"
          placeholder="Search files..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {filtered.length === 0 ? (
        <div className="card p-12 text-center">
          <ImageIcon className="w-10 h-10 text-slate-300 mx-auto" />
          <p className="text-sm text-slate-500 mt-3">No media files yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {filtered.map((file) => (
            <div key={file.id} className="card overflow-hidden group">
              <div className="aspect-square bg-slate-100 flex items-center justify-center overflow-hidden">
                {file.mime_type.startsWith('image/') ? (
                  <img
                    src={supabase.storage.from('media').getPublicUrl(file.storage_path).data.publicUrl}
                    alt={file.alt_text ?? file.filename}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <ImageIcon className="w-8 h-8 text-slate-300" />
                )}
              </div>
              <div className="p-3">
                <p className="text-sm font-medium text-slate-800 truncate">{file.filename}</p>
                <p className="text-xs text-slate-400 mt-0.5">{formatDate(file.created_at)}</p>
                <div className="flex items-center gap-1 mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => copyUrl(file)} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-blue-600" title="Copy URL">
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => setDeleteTarget(file)} className="p-1.5 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-600" title="Delete">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete file"
        message={`Delete "${deleteTarget?.filename}"? This cannot be undone.`}
        confirmLabel="Delete"
        danger
      />
    </div>
  );
}
