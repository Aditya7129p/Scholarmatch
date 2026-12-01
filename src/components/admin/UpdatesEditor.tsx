'use client';

import { useCallback, useEffect, useState } from 'react';
import { Plus, Save, Trash2 } from 'lucide-react';

interface UpdateForm { title: string; description: string; status: string; link: string; is_active: boolean }

const blank: UpdateForm = { title: '', description: '', status: 'info', link: '', is_active: true };

export default function UpdatesEditor({ onMessage, onError }: { onMessage: (m: string) => void; onError: (m: string) => void }) {
  const [items, setItems] = useState<Record<string, unknown>[]>([]);
  const [editing, setEditing] = useState<string | null>(null);
  const [form, setForm] = useState<UpdateForm>(blank);

  const load = useCallback(async () => {
    try {
      const response = await fetch('/api/admin/updates');
      if (!response.ok) throw new Error('Could not load updates');
      setItems((await response.json()).updates);
    } catch (err) { onError(err instanceof Error ? err.message : 'Could not load updates'); }
  }, [onError]);

  useEffect(() => { void load(); }, [load]);

  function start(item?: Record<string, unknown>) {
    setEditing(item ? String(item.id) : 'new');
    setForm(item ? {
      title: String(item.title ?? ''), description: String(item.description ?? ''),
      status: String(item.status ?? 'info'), link: String(item.link ?? ''), is_active: Boolean(item.is_active),
    } : { ...blank });
  }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    try {
      const isNew = editing === 'new';
      const response = await fetch(isNew ? '/api/admin/updates' : `/api/admin/updates/${editing}`, {
        method: isNew ? 'POST' : 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not save update');
      onMessage(isNew ? 'Update published.' : 'Update saved.');
      setEditing(null);
      await load();
    } catch (err) { onError(err instanceof Error ? err.message : 'Could not save update'); }
  }

  async function remove(id: string) {
    if (!window.confirm('Delete this update?')) return;
    try {
      const response = await fetch(`/api/admin/updates/${id}`, { method: 'DELETE' });
      if (!response.ok) throw new Error('Could not delete update');
      onMessage('Update deleted.');
      await load();
    } catch (err) { onError(err instanceof Error ? err.message : 'Could not delete update'); }
  }

  if (editing) {
    return (
      <form className="card editor" onSubmit={save}>
        <div className="editor-head"><div><button type="button" className="link-button" onClick={() => setEditing(null)}>Back</button><h2 style={{ marginTop: 8 }}>{editing === 'new' ? 'Publish an update' : 'Edit update'}</h2></div>
          <button className="btn btn-primary" type="submit"><Save size={16} /> Save</button></div>
        <div className="form-grid">
          <div className="field full"><label>Title *</label><input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required /></div>
          <div className="field full"><label>Details *</label><textarea rows={4} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required /></div>
          <div className="field"><label>Status</label><select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}><option value="info">Info</option><option value="warning">Warning</option><option value="critical">Critical</option><option value="resolved">Resolved</option></select></div>
          <div className="field"><label>Source link</label><input value={form.link} onChange={(e) => setForm({ ...form, link: e.target.value })} placeholder="https://..." /></div>
          <div className="field"><label className="checkbox-field"><input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} /> Visible to students</label></div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 24 }}><button type="button" className="btn btn-outline" onClick={() => setEditing(null)}>Cancel</button><button className="btn btn-primary" type="submit">Save update</button></div>
      </form>
    );
  }

  return (
    <div>
      <div className="section-header-row"><div><h2>Live updates</h2><p>These notices appear on the Live updates page and scheme detail pages.</p></div>
        <button className="btn btn-primary btn-sm" onClick={() => start()}><Plus size={15} /> New update</button></div>
      <div style={{ display: 'grid', gap: 12 }}>
        {items.map((item) => (
          <div className="card" key={String(item.id)} style={{ padding: 20 }}>
            <div className="section-header-row">
              <div><strong>{String(item.title)}</strong><span className={`badge badge-${item.status === 'critical' ? 'critical' : item.status === 'warning' ? 'warning' : 'info'}`} style={{ marginLeft: 8 }}>{String(item.status)}</span>
                <p style={{ margin: '6px 0 0', color: 'var(--muted)' }}>{String(item.description)}</p></div>
              <div className="inline-actions"><button className="btn btn-outline btn-sm" onClick={() => start(item)}>Edit</button>
                <button className="btn btn-danger btn-sm" onClick={() => remove(String(item.id))}><Trash2 size={14} /> Delete</button></div>
            </div>
            <p style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 0 }}>{new Date(String(item.published_at)).toLocaleString('en-IN')} {!item.is_active && '· Hidden'}</p>
          </div>
        ))}
        {!items.length && <div className="card empty-state"><h3>No updates published</h3><p>Use New update to publish a notice.</p></div>}
      </div>
    </div>
  );
}
