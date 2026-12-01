'use client';

import { useCallback, useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Eye, EyeOff, Plus, Save, Trash2 } from 'lucide-react';
import type { QuizQuestion } from '@/lib/types';

interface OptionRow { value: string; label: string; hint: string; isCustom: boolean }
interface QuestionForm {
  key: string; title: string; subtitle: string; sort_order: number;
  is_active: boolean; is_core: boolean; options: OptionRow[];
}

function toForm(item: QuizQuestion | 'new'): QuestionForm {
  if (item === 'new') return { key: '', title: '', subtitle: '', sort_order: 99, is_active: true, is_core: false, options: [{ value: '', label: '', hint: '', isCustom: false }] };
  return {
    key: item.key, title: item.title, subtitle: item.subtitle, sort_order: item.sort_order,
    is_active: item.is_active, is_core: item.is_core,
    options: item.options.map((o) => ({ value: o.value, label: o.label, hint: o.hint ?? '', isCustom: Boolean(o.isCustom) })),
  };
}

export default function QuizEditor({ onMessage, onError }: { onMessage: (m: string) => void; onError: (m: string) => void }) {
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [editing, setEditing] = useState<QuizQuestion | 'new' | null>(null);
  const [form, setForm] = useState<QuestionForm>(toForm('new'));
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      const response = await fetch('/api/admin/quiz-questions');
      if (!response.ok) throw new Error('Could not load quiz questions');
      setQuestions((await response.json()).questions);
    } catch (err) { onError(err instanceof Error ? err.message : 'Could not load quiz questions'); }
  }, [onError]);

  useEffect(() => { void load(); }, [load]);

  function start(item: QuizQuestion | 'new') {
    setEditing(item);
    setForm(toForm(item));
  }

  function set<K extends keyof QuestionForm>(key: K, value: QuestionForm[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    try {
      const payload = {
        key: form.key, title: form.title, subtitle: form.subtitle, sort_order: form.sort_order,
        is_active: form.is_active, is_core: form.is_core,
        options: form.options.filter((o) => o.value.trim() && o.label.trim()).map((o) => ({
          value: o.value.trim(), label: o.label.trim(), hint: o.hint.trim(), isCustom: o.isCustom,
        })),
      };
      const isNew = editing === 'new';
      const response = await fetch(isNew ? '/api/admin/quiz-questions' : `/api/admin/quiz-questions/${(editing as QuizQuestion).id}`, {
        method: isNew ? 'POST' : 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not save question');
      onMessage(isNew ? 'Question added.' : 'Question updated.');
      setEditing(null);
      await load();
    } catch (err) { onError(err instanceof Error ? err.message : 'Could not save question'); }
    finally { setSaving(false); }
  }

  async function remove(item: QuizQuestion) {
    if (!window.confirm(`Remove the question "${item.title}"?`)) return;
    try {
      const response = await fetch(`/api/admin/quiz-questions/${item.id}`, { method: 'DELETE' });
      if (!response.ok) throw new Error('Could not delete question');
      onMessage('Question removed.');
      await load();
    } catch (err) { onError(err instanceof Error ? err.message : 'Could not delete question'); }
  }

  async function toggle(item: QuizQuestion) {
    const payload = { ...item, is_active: !item.is_active };
    const response = await fetch(`/api/admin/quiz-questions/${item.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    if (!response.ok) { onError('Could not update question'); return; }
    await load();
  }

  async function move(item: QuizQuestion, direction: -1 | 1) {
    const other = questions.find((q) => q.sort_order === item.sort_order + direction);
    if (!other) return;
    await Promise.all([
      fetch(`/api/admin/quiz-questions/${item.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...item, sort_order: other.sort_order }) }),
      fetch(`/api/admin/quiz-questions/${other.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...other, sort_order: item.sort_order }) }),
    ]);
    await load();
  }

  if (editing) {
    return (
      <form className="card editor" onSubmit={save}>
        <div className="editor-head"><div><button type="button" className="link-button" onClick={() => setEditing(null)}>Back</button><h2 style={{ marginTop: 8 }}>{editing === 'new' ? 'Add quiz question' : 'Edit quiz question'}</h2></div>
          <button className="btn btn-primary" type="submit" disabled={saving}>{saving ? <span className="spinner" /> : <Save size={16} />} Save</button></div>
        <div className="form-grid">
          <div className="field"><label>Unique key *</label><input value={form.key} onChange={(e) => set('key', e.target.value)} placeholder="e.g. gender" required disabled={editing !== 'new'} /></div>
          <div className="field"><label>Sort order</label><input type="number" value={form.sort_order} onChange={(e) => set('sort_order', Number(e.target.value))} /></div>
          <div className="field full"><label>Question title *</label><input value={form.title} onChange={(e) => set('title', e.target.value)} required /></div>
          <div className="field full"><label>Subtitle / hint</label><input value={form.subtitle} onChange={(e) => set('subtitle', e.target.value)} /></div>
          <div className="field"><label className="checkbox-field"><input type="checkbox" checked={form.is_active} onChange={(e) => set('is_active', e.target.checked)} /> Active / visible</label></div>
        </div>
        <div className="form-section">
          <div className="section-header-row"><div><h3>Options</h3><p>Type-yourself options show a free-text input in the quiz.</p></div>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => set('options', [...form.options, { value: '', label: '', hint: '', isCustom: false }])}><Plus size={14} /> Add option</button></div>
          {form.options.map((option, index) => (
            <div className="row-editor" key={index}>
              <div className="row-head"><span>Option {index + 1}</span><button type="button" className="icon-btn danger" onClick={() => set('options', form.options.filter((_, i) => i !== index))}><Trash2 size={14} /></button></div>
              <div className="grid" style={{ gridTemplateColumns: '1fr 1fr 1fr auto' }}>
                <input value={option.value} onChange={(e) => { const next = [...form.options]; next[index] = { ...option, value: e.target.value }; set('options', next); }} placeholder="value *" />
                <input value={option.label} onChange={(e) => { const next = [...form.options]; next[index] = { ...option, label: e.target.value }; set('options', next); }} placeholder="Label *" />
                <input value={option.hint} onChange={(e) => { const next = [...form.options]; next[index] = { ...option, hint: e.target.value }; set('options', next); }} placeholder="Hint (optional)" />
                <label className="checkbox-field"><input type="checkbox" checked={option.isCustom} onChange={(e) => { const next = [...form.options]; next[index] = { ...option, isCustom: e.target.checked }; set('options', next); }} /> Type yourself</label>
              </div>
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 24 }}><button type="button" className="btn btn-outline" onClick={() => setEditing(null)}>Cancel</button><button className="btn btn-primary" type="submit" disabled={saving}>Save question</button></div>
      </form>
    );
  }

  return (
    <div>
      <div className="section-header-row"><div><h2>Quiz questions</h2><p>Students answer these in order. Add a question, then set accepted answers per scholarship using Custom rules.</p></div>
        <button className="btn btn-primary btn-sm" onClick={() => start('new')}><Plus size={15} /> Add question</button></div>
      <div className="card table-wrap">
        <table className="admin-table">
          <thead><tr><th>#</th><th>Question</th><th>Options</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {questions.map((item) => (
              <tr key={item.id}>
                <td>{item.sort_order}</td>
                <td><strong>{item.title}</strong><div style={{ color: 'var(--muted)', fontSize: 12 }}>key: {item.key}{item.is_core ? ' · core' : ''}</div></td>
                <td>{item.options.length}</td>
                <td><span className={`badge ${item.is_active ? 'badge-state' : 'badge-critical'}`}>{item.is_active ? 'Active' : 'Hidden'}</span></td>
                <td><div className="actions">
                  <button className="icon-btn" aria-label="Move up" onClick={() => move(item, -1)}><ArrowUp size={14} /></button>
                  <button className="icon-btn" aria-label="Move down" onClick={() => move(item, 1)}><ArrowDown size={14} /></button>
                  <button className="icon-btn" aria-label="Toggle active" onClick={() => toggle(item)}>{item.is_active ? <EyeOff size={14} /> : <Eye size={14} />}</button>
                  <button className="icon-btn" aria-label="Edit" onClick={() => start(item)}><PencilIcon /></button>
                  <button className="icon-btn danger" aria-label="Delete" onClick={() => remove(item)}><Trash2 size={14} /></button>
                </div></td>
              </tr>
            ))}
          </tbody>
        </table>
        {!questions.length && <div className="empty-state"><h3>No questions</h3><p>Add the first question to build your quiz.</p></div>}
      </div>
    </div>
  );
}

function PencilIcon() {
  return <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" /></svg>;
}
