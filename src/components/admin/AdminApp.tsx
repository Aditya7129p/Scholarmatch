'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  BookOpen, Check, Database, Eye, EyeOff, LayoutDashboard, ListChecks,
  LogOut, Mail, MessageSquare, Pencil, Plus, ShieldCheck, Trash2, TriangleAlert,
} from 'lucide-react';
import ScholarshipEditor from './ScholarshipEditor';
import QuizEditor from './QuizEditor';
import UpdatesEditor from './UpdatesEditor';

type Tab = 'overview' | 'scholarships' | 'quiz' | 'updates' | 'messages';

export default function AdminApp({ authenticated }: { authenticated: boolean }) {
  return authenticated ? <Dashboard /> : <LoginPanel />;
}

function LoginPanel() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Login failed');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login-wrap">
      <form className="card login-card" onSubmit={submit}>
        <div className="login-icon"><ShieldCheck size={24} /></div>
        <h1>Admin sign in</h1>
        <p>This area is private. Manage scholarships, quiz questions, updates and messages from here.</p>
        {error && <div className="form-error">{error}</div>}
        <div className="field"><label htmlFor="admin-user">Username</label><input id="admin-user" autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} required /></div>
        <div className="field"><label htmlFor="admin-pass">Password</label><div style={{ position: 'relative' }}>
          <input id="admin-pass" type={show ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} style={{ paddingRight: 44 }} required />
          <button type="button" onClick={() => setShow((v) => !v)} aria-label="Toggle password" style={{ position: 'absolute', right: 8, top: 8, background: 'none', border: 0, color: 'var(--muted)', padding: 6 }}>{show ? <EyeOff size={17} /> : <Eye size={17} />}</button>
        </div></div>
        <button className="btn btn-primary" style={{ width: '100%', marginTop: 8 }} disabled={loading}>{loading ? <span className="spinner" /> : 'Sign in'}</button>
      </form>
    </main>
  );
}

function Dashboard() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>('overview');
  const [scholarships, setScholarships] = useState<Record<string, unknown>[]>([]);
  const [stats, setStats] = useState<Record<string, number> | null>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [editing, setEditing] = useState<Record<string, unknown> | 'new' | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [listRes, statsRes] = await Promise.all([fetch('/api/admin/scholarships'), fetch('/api/admin/stats')]);
      if (!listRes.ok || !statsRes.ok) throw new Error('Could not load admin data');
      const list = await listRes.json();
      setScholarships(list.scholarships);
      setStats(await statsRes.json());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load admin data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  async function toggleActive(item: Record<string, unknown>) {
    setError('');
    try {
      const response = await fetch(`/api/admin/scholarships/${item.id}`, {
        method: 'PUT', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...item, is_active: !item.is_active }),
      });
      if (!response.ok) { const data = await response.json(); throw new Error(data.error || 'Update failed'); }
      setMessage(`${item.name} is now ${item.is_active ? 'archived' : 'live'}.`);
      await load();
    } catch (err) { setError(err instanceof Error ? err.message : 'Update failed'); }
  }

  async function remove(item: Record<string, unknown>) {
    if (!window.confirm(`Delete "${item.name}"? This cannot be undone.`)) return;
    try {
      const response = await fetch(`/api/admin/scholarships/${item.id}`, { method: 'DELETE' });
      if (!response.ok) { const data = await response.json(); throw new Error(data.error || 'Delete failed'); }
      setMessage(`${item.name} was deleted.`);
      await load();
    } catch (err) { setError(err instanceof Error ? err.message : 'Delete failed'); }
  }

  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.refresh();
  }

  const nav: { id: Tab; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'scholarships', label: 'Scholarships', icon: ListChecks },
    { id: 'quiz', label: 'Quiz questions', icon: BookOpen },
    { id: 'updates', label: 'Live updates', icon: TriangleAlert },
    { id: 'messages', label: 'Messages', icon: Mail },
  ];

  return (
    <main className="container admin-page">
      <div className="admin-shell">
        <aside className="admin-sidebar">
          <div className="brand" style={{ marginBottom: 6 }}><span className="brand-mark"><Database size={18} /></span><span>Admin<span>Panel</span></span></div>
          <p style={{ color: '#94a3b8', fontSize: 12, marginTop: 0, marginBottom: 22 }}>ScholarMatch control room <span className="admin-badge">ADMIN</span></p>
          <div className="admin-nav">
            {nav.map(({ id, label, icon: Icon }) => (
              <button key={id} className={tab === id ? 'active' : ''} onClick={() => setTab(id)}><Icon size={17} /> {label}</button>
            ))}
            <button onClick={() => { setEditing('new'); setTab('scholarships'); }}><Plus size={17} /> Add new scheme</button>
          </div>
          <div className="logout"><button onClick={logout}><LogOut size={17} /> Sign out</button></div>
        </aside>

        <section className="admin-content">
          {editing ? (
            <ScholarshipEditor
              initial={editing === 'new' ? null : editing}
              onCancel={() => setEditing(null)}
              onSaved={async (text) => { setEditing(null); setMessage(text); await load(); }}
              onError={setError}
            />
          ) : (
            <>
              <div className="admin-head">
                <div><h1>{nav.find((n) => n.id === tab)?.label}</h1><p>
                  {tab === 'overview' ? 'A snapshot of the live scholarship catalogue.' :
                   tab === 'scholarships' ? 'Add, edit, archive or remove schemes and their guidance.' :
                   tab === 'quiz' ? 'Add, edit, reorder and disable quiz questions.' :
                   tab === 'updates' ? 'Publish glitches, deadline changes and verification notices.' :
                   'Read and manage messages sent through the contact form.'}
                </p></div>
                {tab === 'scholarships' && <button className="btn btn-primary btn-sm" onClick={() => setEditing('new')}><Plus size={15} /> New scholarship</button>}
              </div>

              {message && <div className="form-success" onClick={() => setMessage('')}>{message}</div>}
              {error && <div className="form-error" onClick={() => setError('')}>{error}</div>}

              {tab === 'overview' && stats && (
                <>
                  <div className="stat-grid">
                    <div className="card admin-stat"><div className="value">{stats.total}</div><div className="label">Total schemes</div></div>
                    <div className="card admin-stat"><div className="value" style={{ color: 'var(--accent)' }}>{stats.active}</div><div className="label">Live on site</div></div>
                    <div className="card admin-stat"><div className="value">{stats.school}</div><div className="label">School-level schemes</div></div>
                    <div className="card admin-stat"><div className="value">{stats.college}</div><div className="label">College-level schemes</div></div>
                  </div>
                  <div className="card" style={{ padding: 24 }}>
                    <h2 style={{ fontSize: 18, margin: '0 0 16px' }}>Catalogue breakdown</h2>
                    <div className="grid-3">
                      <div><strong style={{ fontSize: 24 }}>{stats.central}</strong><p style={{ color: 'var(--muted)', margin: 0, fontSize: 13 }}>Central government</p></div>
                      <div><strong style={{ fontSize: 24 }}>{stats.state}</strong><p style={{ color: 'var(--muted)', margin: 0, fontSize: 13 }}>State government</p></div>
                      <div><strong style={{ fontSize: 24 }}>{stats.csr}</strong><p style={{ color: 'var(--muted)', margin: 0, fontSize: 13 }}>Corporate CSR</p></div>
                    </div>
                    <button className="btn btn-outline btn-sm" style={{ marginTop: 22 }} onClick={() => setTab('scholarships')}>Manage catalogue <Check size={15} /></button>
                  </div>
                </>
              )}

              {tab === 'scholarships' && (
                <div className="card table-wrap">
                  {loading ? <div className="loading-box"><span className="spinner dark" /> Loading records...</div> : (
                    <table className="admin-table">
                      <thead><tr><th>Scheme</th><th>Level</th><th>Docs / Steps / Warn</th><th>Deadline</th><th>Status</th><th>Actions</th></tr></thead>
                      <tbody>
                        {scholarships.map((item) => (
                          <tr key={String(item.id)}>
                            <td><strong>{String(item.name)}</strong><div style={{ color: 'var(--muted)', fontSize: 12 }}>{String(item.provider)}</div></td>
                            <td><span className="badge badge-muted">{String(item.level)}</span></td>
                            <td style={{ fontSize: 12, color: 'var(--muted)' }}>
                              {((item.required_documents as unknown[]) ?? []).length} / {((item.steps as unknown[]) ?? []).length} / {((item.warnings as unknown[]) ?? []).length}
                            </td>
                            <td style={{ fontSize: 12 }}>{item.registration_deadline ? String(item.registration_deadline) : '—'}</td>
                            <td><span className={`badge ${item.is_active ? 'badge-state' : 'badge-critical'}`}>{item.is_active ? 'Live' : 'Archived'}</span></td>
                            <td><div className="actions">
                              <button className="icon-btn" aria-label="Edit" onClick={() => setEditing(item)}><Pencil size={15} /></button>
                              <button className="icon-btn" aria-label={item.is_active ? 'Archive' : 'Publish'} onClick={() => toggleActive(item)}>{item.is_active ? <EyeOff size={15} /> : <Eye size={15} />}</button>
                              <button className="icon-btn danger" aria-label="Delete" onClick={() => remove(item)}><Trash2 size={15} /></button>
                            </div></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                  {!loading && scholarships.length === 0 && <div className="empty-state"><MessageSquare size={24} /><h3>No scholarships yet</h3><p>Add the first scheme to get started.</p></div>}
                </div>
              )}

              {tab === 'quiz' && <QuizEditor onMessage={setMessage} onError={setError} />}
              {tab === 'updates' && <UpdatesEditor onMessage={setMessage} onError={setError} />}
              {tab === 'messages' && <MessagesPanel onMessage={setMessage} onError={setError} />}
            </>
          )}
        </section>
      </div>
    </main>
  );
}

function MessagesPanel({ onMessage, onError }: { onMessage: (m: string) => void; onError: (m: string) => void }) {
  const [messages, setMessages] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const response = await fetch('/api/admin/messages');
      if (!response.ok) throw new Error('Could not load messages');
      setMessages((await response.json()).messages);
    } catch (err) { onError(err instanceof Error ? err.message : 'Could not load messages'); }
    finally { setLoading(false); }
  }, [onError]);

  useEffect(() => { void load(); }, [load]);

  async function action(id: string, body: { isRead?: boolean }, method = 'PATCH') {
    try {
      const response = await fetch(`/api/admin/messages/${id}`, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      if (!response.ok) throw new Error('Action failed');
      onMessage('Message updated.');
      await load();
    } catch (err) { onError(err instanceof Error ? err.message : 'Action failed'); }
  }

  if (loading) return <div className="loading-box"><span className="spinner dark" /> Loading messages...</div>;
  if (!messages.length) return <div className="card empty-state"><Mail size={28} /><h3>No messages yet</h3><p>Contact form submissions will appear here.</p></div>;

  return (
    <div style={{ display: 'grid', gap: 12 }}>
      {messages.map((item) => (
        <div className="card" style={{ padding: 20, opacity: item.is_read ? 0.72 : 1 }} key={String(item.id)}>
          <div className="section-header-row">
            <div><strong>{String(item.name)}</strong> <span style={{ color: 'var(--muted)', fontSize: 13 }}>&lt;{String(item.email)}&gt;</span><h3 style={{ margin: '6px 0 0', fontSize: 16 }}>{String(item.subject)}</h3></div>
            <div className="inline-actions">
              {!item.is_read && <button className="btn btn-outline btn-sm" onClick={() => action(String(item.id), { isRead: true })}>Mark read</button>}
              <button className="btn btn-danger btn-sm" onClick={() => action(String(item.id), {}, 'DELETE')}><Trash2 size={14} /> Delete</button>
            </div>
          </div>
          <p style={{ whiteSpace: 'pre-wrap', color: 'var(--muted)', fontSize: 14 }}>{String(item.message)}</p>
          <p style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 0 }}>{new Date(String(item.created_at)).toLocaleString('en-IN')}</p>
        </div>
      ))}
    </div>
  );
}
