'use client';

import { useState } from 'react';
import { ArrowLeft, Plus, Save, Trash2 } from 'lucide-react';

type DocRow = { title: string; description: string; optional: boolean; categories: string[] };
type StepRow = { title: string; description: string; link: string; link_label: string };
type TextRow = { title: string; description: string };
type WarnRow = { title: string; description: string; severity: string };
type RefRow = { title: string; url: string; description: string };
type UpdateRow = { title: string; description: string; date: string; status: string };

interface FormState {
  name: string; slug: string; provider: string; level: string; award: string; award_amount: string;
  description: string; course_levels: string[]; categories: string[]; income_max: string;
  states: string; min_marks: string;
  required_documents: DocRow[]; steps: StepRow[]; warnings: WarnRow[];
  common_mistakes: TextRow[]; who_cannot_apply: TextRow[];
  reference_links: RefRow[]; live_updates: UpdateRow[];
  custom_rules_text: string;
  portal_open_date: string; registration_deadline: string; college_submission_deadline: string;
  receiving_month: string; official_url: string; application_window: string;
  is_active: boolean; featured: boolean;
}

const TEST = {
  name: '', slug: '', provider: '', level: 'Central', award: '', award_amount: '', description: '',
  course_levels: ['UG', 'PG'], categories: [], income_max: '', states: '', min_marks: '',
  required_documents: [], steps: [], warnings: [], common_mistakes: [], who_cannot_apply: [],
  reference_links: [], live_updates: [], custom_rules_text: '',
  portal_open_date: '', registration_deadline: '', college_submission_deadline: '',
  receiving_month: '', official_url: '', application_window: '', is_active: true, featured: false,
};

function fromRecord(item: Record<string, unknown> | null): FormState {
  if (!item) return { ...TEST };
  const arr = (value: unknown) => Array.isArray(value) ? value : [];
  return {
    name: String(item.name ?? ''), slug: String(item.slug ?? ''), provider: String(item.provider ?? ''),
    level: String(item.level ?? 'Central'), award: String(item.award ?? ''),
    award_amount: item.award_amount == null ? '' : String(item.award_amount),
    description: String(item.description ?? ''),
    course_levels: arr(item.course_levels).map(String),
    categories: arr(item.categories).map(String),
    income_max: item.income_max == null ? '' : String(item.income_max),
    states: arr(item.states).map(String).join(', '),
    min_marks: item.min_marks == null ? '' : String(item.min_marks),
    required_documents: arr(item.required_documents).map((d) => {
      const row = d as Record<string, unknown>;
      return { title: String(row.title ?? ''), description: String(row.description ?? ''), optional: Boolean(row.optional), categories: arr(row.categories).map(String) };
    }),
    steps: arr(item.steps).map((d) => {
      const row = d as Record<string, unknown>;
      return { title: String(row.title ?? ''), description: String(row.description ?? ''), link: String(row.link ?? ''), link_label: String(row.link_label ?? '') };
    }),
    warnings: arr(item.warnings).map((d) => {
      const row = d as Record<string, unknown>;
      return { title: String(row.title ?? ''), description: String(row.description ?? ''), severity: String(row.severity ?? 'warning') };
    }),
    common_mistakes: arr(item.common_mistakes).map((d) => {
      const row = d as Record<string, unknown>;
      return { title: String(row.title ?? ''), description: String(row.description ?? '') };
    }),
    who_cannot_apply: arr(item.who_cannot_apply).map((d) => {
      const row = d as Record<string, unknown>;
      return { title: String(row.title ?? ''), description: String(row.description ?? '') };
    }),
    reference_links: arr(item.reference_links).map((d) => {
      const row = d as Record<string, unknown>;
      return { title: String(row.title ?? ''), url: String(row.url ?? ''), description: String(row.description ?? '') };
    }),
    live_updates: arr(item.live_updates).map((d) => {
      const row = d as Record<string, unknown>;
      return { title: String(row.title ?? ''), description: String(row.description ?? ''), date: String(row.date ?? ''), status: String(row.status ?? 'info') };
    }),
    custom_rules_text: JSON.stringify(item.custom_rules ?? {}, null, 2),
    portal_open_date: String(item.portal_open_date ?? ''),
    registration_deadline: String(item.registration_deadline ?? ''),
    college_submission_deadline: String(item.college_submission_deadline ?? ''),
    receiving_month: String(item.receiving_month ?? ''),
    official_url: String(item.official_url ?? ''),
    application_window: String(item.application_window ?? ''),
    is_active: Boolean(item.is_active), featured: Boolean(item.featured),
  };
}

const numberOrNull = (value: string) => {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const n = Number(trimmed);
  return Number.isFinite(n) ? n : null;
};

export default function ScholarshipEditor({ initial, onCancel, onSaved, onError }: {
  initial: Record<string, unknown> | null;
  onCancel: () => void;
  onSaved: (message: string) => void;
  onError: (message: string) => void;
}) {
  const [form, setForm] = useState<FormState>(() => fromRecord(initial));
  const [saving, setSaving] = useState(false);
  const [localError, setLocalError] = useState('');

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }) as FormState);
  }

  function toggle(key: 'course_levels' | 'categories', value: string) {
    setForm((prev) => ({
      ...prev,
      [key]: prev[key].includes(value) ? prev[key].filter((item) => item !== value) : [...prev[key], value],
    }) as FormState);
  }

  function updateRow<T extends object>(key: keyof FormState, index: number, field: string, value: unknown) {
    setForm((prev) => {
      const rows = [...(prev[key] as unknown as Record<string, unknown>[])];
      rows[index] = { ...rows[index], [field]: value };
      return { ...prev, [key]: rows } as unknown as FormState;
    });
  }

  function addRow(key: 'required_documents' | 'steps' | 'warnings' | 'common_mistakes' | 'who_cannot_apply' | 'reference_links' | 'live_updates') {
    const blanks: Record<string, object> = {
      required_documents: { title: '', description: '', optional: false, categories: [] },
      steps: { title: '', description: '', link: '', link_label: '' },
      warnings: { title: '', description: '', severity: 'warning' },
      common_mistakes: { title: '', description: '' },
      who_cannot_apply: { title: '', description: '' },
      reference_links: { title: '', url: '', description: '' },
      live_updates: { title: '', description: '', date: '', status: 'info' },
    };
    setForm((prev) => ({ ...prev, [key]: [...(prev[key] as object[]), blanks[key]] }) as FormState);
  }

  function removeRow(key: keyof FormState, index: number) {
    setForm((prev) => ({ ...prev, [key]: (prev[key] as unknown[]).filter((_, i) => i !== index) }) as FormState);
  }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setLocalError('');
    onError('');

    let customRules: Record<string, string[]> = {};
    try {
      const parsed = JSON.parse(form.custom_rules_text || '{}');
      if (parsed && typeof parsed === 'object') customRules = parsed;
    } catch {
      setLocalError('Custom rules must be valid JSON, e.g. {"gender":["Female"]}');
      return;
    }

    const payload = {
      name: form.name, slug: form.slug, provider: form.provider, level: form.level,
      award: form.award, award_amount: numberOrNull(form.award_amount), description: form.description,
      course_levels: form.course_levels, categories: form.categories,
      income_max: numberOrNull(form.income_max),
      states: form.states.split(',').map((s) => s.trim()).filter(Boolean),
      min_marks: numberOrNull(form.min_marks),
      required_documents: form.required_documents.filter((r) => r.title.trim()),
      steps: form.steps.filter((r) => r.title.trim()),
      warnings: form.warnings.filter((r) => r.title.trim()),
      common_mistakes: form.common_mistakes.filter((r) => r.title.trim()),
      who_cannot_apply: form.who_cannot_apply.filter((r) => r.title.trim()),
      reference_links: form.reference_links.filter((r) => r.title.trim()),
      live_updates: form.live_updates.filter((r) => r.title.trim()),
      custom_rules: customRules,
      portal_open_date: form.portal_open_date || null,
      registration_deadline: form.registration_deadline || null,
      college_submission_deadline: form.college_submission_deadline || null,
      receiving_month: form.receiving_month,
      official_url: form.official_url, application_window: form.application_window,
      is_active: form.is_active, featured: form.featured,
    };

    setSaving(true);
    try {
      const response = await fetch(initial ? `/api/admin/scholarships/${initial.id}` : '/api/admin/scholarships', {
        method: initial ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not save scholarship');
      onSaved(initial ? `"${data.scholarship.name}" was updated.` : `"${data.scholarship.name}" was created.`);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Could not save scholarship';
      setLocalError(message);
      onError(message);
    } finally {
      setSaving(false);
    }
  }

  const levels = ['Class 1-5', 'Class 6-8', 'Class 9-10', 'Class 11-12', 'UG', 'PG'];
  const categories = ['General', 'OBC', 'SC', 'ST', 'EWS', 'Minority'];

  const dynamicSection = (
    key: 'required_documents' | 'steps' | 'warnings' | 'common_mistakes' | 'who_cannot_apply' | 'reference_links' | 'live_updates',
    label: string,
    hint: string,
    fields: { name: string; placeholder: string; type?: string; options?: string[] }[]
  ) => (
    <div className="form-section">
      <div className="section-header-row">
        <div><h3>{label}</h3><p>{hint}</p></div>
        <button type="button" className="btn btn-outline btn-sm" onClick={() => addRow(key)}><Plus size={14} /> Add</button>
      </div>
      {(form[key] as unknown as Record<string, unknown>[]).map((row, index) => (
        <div className="row-editor" key={`${key}-${index}`}>
          <div className="row-head">
            <span>{label} {index + 1}</span>
            <button type="button" className="icon-btn danger" onClick={() => removeRow(key, index)} aria-label={`Remove ${label}`}><Trash2 size={14} /></button>
          </div>
          <div className="grid" style={{ gridTemplateColumns: fields.length === 2 ? '1fr 1.5fr' : undefined }}>
            {fields.map((field) => field.options ? (
              <select key={field.name} value={String(row[field.name] ?? '')} onChange={(e) => updateRow(key, index, field.name, e.target.value)}>
                {field.options.map((option) => <option key={option} value={option}>{option}</option>)}
              </select>
            ) : field.type === 'textarea' ? (
              <textarea key={field.name} rows={2} value={String(row[field.name] ?? '')} onChange={(e) => updateRow(key, index, field.name, e.target.value)} placeholder={field.placeholder} />
            ) : (
              <input key={field.name} value={String(row[field.name] ?? '')} onChange={(e) => updateRow(key, index, field.name, e.target.value)} placeholder={field.placeholder} />
            ))}
            {key === 'required_documents' && (
              <div style={{ gridColumn: '1 / -1', display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
                <label className="checkbox-field"><input type="checkbox" checked={Boolean(row.optional)} onChange={(e) => updateRow(key, index, 'optional', e.target.checked)} /> Optional</label>
                <span style={{ fontSize: 12, color: 'var(--muted)' }}>Limit to categories:</span>
                {categories.map((category) => (
                  <label className="checkbox-field" key={category}>
                    <input
                      type="checkbox"
                      checked={((row.categories as string[]) ?? []).includes(category)}
                      onChange={(e) => {
                        const current = (row.categories as string[]) ?? [];
                        updateRow(key, index, 'categories', e.target.checked ? [...current, category] : current.filter((c) => c !== category));
                      }}
                    /> {category}
                  </label>
                ))}
              </div>
            )}
            {key === 'reference_links' && <input value={String(row.description ?? '')} onChange={(e) => updateRow(key, index, 'description', e.target.value)} placeholder="Short note about this link" style={{ gridColumn: '1 / -1' }} />}
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <form onSubmit={save}>
      <div className="editor-head">
        <div>
          <button type="button" className="link-button" onClick={onCancel}><ArrowLeft size={15} /> Back to dashboard</button>
          <h2 style={{ marginTop: 8 }}>{initial ? 'Edit scholarship' : 'Add a new scholarship'}</h2>
        </div>
        <button className="btn btn-primary" type="submit" disabled={saving}>{saving ? <span className="spinner" /> : <Save size={16} />} {initial ? 'Save changes' : 'Create scheme'}</button>
      </div>

      {localError && <div className="form-error">{localError}</div>}

      <div className="card editor">
        <h3 style={{ marginTop: 0 }}>Basic information</h3>
        <div className="form-grid">
          <div className="field"><label>Scheme name *</label><input value={form.name} onChange={(e) => set('name', e.target.value)} required /></div>
          <div className="field"><label>URL slug</label><input value={form.slug} onChange={(e) => set('slug', e.target.value)} placeholder="generated-from-name" /></div>
          <div className="field"><label>Provider / department</label><input value={form.provider} onChange={(e) => set('provider', e.target.value)} /></div>
          <div className="field"><label>Provider type</label><select value={form.level} onChange={(e) => set('level', e.target.value)}><option>Central</option><option>State</option><option>CSR</option></select></div>
          <div className="field"><label>Award (display text)</label><input value={form.award} onChange={(e) => set('award', e.target.value)} /></div>
          <div className="field"><label>Award amount (INR)</label><input type="number" min="0" value={form.award_amount} onChange={(e) => set('award_amount', e.target.value)} /></div>
          <div className="field full"><label>Description *</label><textarea rows={4} value={form.description} onChange={(e) => set('description', e.target.value)} placeholder="Explain who the scheme is for, what it covers and how it is awarded." required /></div>
        </div>

        <div className="form-section">
          <h3>Eligibility criteria</h3>
          <p>Empty lists mean open to everyone. Course levels now include school classes.</p>
          <div className="form-grid">
            <div className="field full"><label>Course levels</label><div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
              {levels.map((level) => <label className="checkbox-field" key={level}><input type="checkbox" checked={form.course_levels.includes(level)} onChange={() => toggle('course_levels', level)} /> {level}</label>)}
            </div></div>
            <div className="field full"><label>Categories</label><div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
              {categories.map((category) => <label className="checkbox-field" key={category}><input type="checkbox" checked={form.categories.includes(category)} onChange={() => toggle('categories', category)} /> {category}</label>)}
            </div><small>None selected = open to all categories.</small></div>
            <div className="field"><label>Max family income (INR/year)</label><input type="number" min="0" value={form.income_max} onChange={(e) => set('income_max', e.target.value)} placeholder="Blank = no limit" /></div>
            <div className="field"><label>Minimum marks (%)</label><input type="number" min="0" max="100" value={form.min_marks} onChange={(e) => set('min_marks', e.target.value)} placeholder="Blank = no minimum" /></div>
            <div className="field full"><label>States (comma separated)</label><input value={form.states} onChange={(e) => set('states', e.target.value)} placeholder="Blank = pan India" /></div>
            <div className="field full"><label>Custom quiz rules (JSON)</label><textarea rows={3} value={form.custom_rules_text} onChange={(e) => set('custom_rules_text', e.target.value)} placeholder='{"gender":["Female"]}' /><small>Map an admin-added quiz question key to the option values a scholarship accepts.</small></div>
          </div>
        </div>

        <div className="form-section">
          <h3>Timeline</h3>
          <div className="form-grid">
            <div className="field"><label>Portal open date</label><input type="date" value={form.portal_open_date} onChange={(e) => set('portal_open_date', e.target.value)} /></div>
            <div className="field"><label>Registration deadline</label><input type="date" value={form.registration_deadline} onChange={(e) => set('registration_deadline', e.target.value)} /></div>
            <div className="field"><label>College submission deadline</label><input type="date" value={form.college_submission_deadline} onChange={(e) => set('college_submission_deadline', e.target.value)} /></div>
            <div className="field"><label>Payment / receiving month</label><input value={form.receiving_month} onChange={(e) => set('receiving_month', e.target.value)} placeholder="e.g. January - March" /></div>
            <div className="field full"><label>Application window (display text)</label><input value={form.application_window} onChange={(e) => set('application_window', e.target.value)} /></div>
          </div>
        </div>

        {dynamicSection('required_documents', 'Required documents', 'Tick the categories for which each document applies. Unticked categories will never see it.', [
          { name: 'title', placeholder: 'Document name *' },
          { name: 'description', placeholder: 'Short guidance' },
        ])}
        {dynamicSection('steps', 'How to apply', 'Detailed numbered procedure. Add a link and label to any step.', [
          { name: 'title', placeholder: 'Step title *' },
          { name: 'description', placeholder: 'What the student should do (textarea)', type: 'textarea' },
          { name: 'link', placeholder: 'https://... (optional)' },
          { name: 'link_label', placeholder: 'Link label' },
        ])}
        {dynamicSection('warnings', 'Warnings and pre-checks', 'Flag common rejection reasons.', [
          { name: 'title', placeholder: 'Warning title *' },
          { name: 'description', placeholder: 'What can go wrong' },
          { name: 'severity', placeholder: '', options: ['info', 'warning', 'critical'] },
        ])}
        {dynamicSection('common_mistakes', 'Common mistakes to avoid', 'Practical errors students should watch for.', [
          { name: 'title', placeholder: 'Mistake *' }, { name: 'description', placeholder: 'How to avoid it' },
        ])}
        {dynamicSection('who_cannot_apply', 'Who cannot apply', 'Clear exclusions, including category and course limits.', [
          { name: 'title', placeholder: 'Exclusion *' }, { name: 'description', placeholder: 'Explanation' },
        ])}
        {dynamicSection('reference_links', 'Reference links', 'Official notifications, guidelines and help pages.', [
          { name: 'title', placeholder: 'Link title *' }, { name: 'url', placeholder: 'https://...' },
        ])}
        {dynamicSection('live_updates', 'Scheme-specific updates', 'Glitches, deadline changes and corrections for this scheme.', [
          { name: 'title', placeholder: 'Update title *' }, { name: 'description', placeholder: 'Details' },
          { name: 'date', placeholder: '2026-11-15' }, { name: 'status', placeholder: '', options: ['info', 'warning', 'critical', 'resolved'] },
        ])}

        <div className="form-section">
          <h3>Application and publishing</h3>
          <div className="form-grid">
            <div className="field"><label>Official application URL</label><input value={form.official_url} onChange={(e) => set('official_url', e.target.value)} placeholder="https://..." /></div>
            <div className="field"><label className="checkbox-field"><input type="checkbox" checked={form.is_active} onChange={(e) => set('is_active', e.target.checked)} /> Live on public website</label></div>
            <div className="field"><label className="checkbox-field"><input type="checkbox" checked={form.featured} onChange={(e) => set('featured', e.target.checked)} /> Feature on home page</label></div>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 26 }}>
          <button type="button" className="btn btn-outline" onClick={onCancel}>Cancel</button>
          <button className="btn btn-primary" type="submit" disabled={saving}>{saving ? <span className="spinner" /> : <Save size={16} />} {initial ? 'Save changes' : 'Create scheme'}</button>
        </div>
      </div>
    </form>
  );
}
