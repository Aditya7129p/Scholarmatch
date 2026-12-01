'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle, ArrowLeft, ArrowRight, ArrowUpRight, Ban, BookOpen, CalendarDays,
  CheckCircle2, ExternalLink, FileText, Info, Landmark, ListChecks, MapPin, RefreshCw,
} from 'lucide-react';
import { formatDate } from '@/lib/constants';
import { fetchActiveScholarshipById } from '@/lib/supabase';
import type { Scholarship, Severity } from '@/lib/types';

const severityIcon: Record<Severity, typeof AlertTriangle> = {
  critical: AlertTriangle,
  warning: AlertTriangle,
  info: Info,
};

const checklistKey = (id: string) => `scholarmatch.checklist.${id}`;

export default function ScholarshipDetail({ id }: { id: string }) {
  const [scholarship, setScholarship] = useState<Scholarship | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [checked, setChecked] = useState<Record<number, boolean>>({});
  const [category, setCategory] = useState('General');

  useEffect(() => {
    let active = true;
    fetchActiveScholarshipById(id)
      .then((data) => {
        if (!active) return;
        setScholarship(data);
        try {
          const stored = window.localStorage.getItem(checklistKey(id));
          if (stored) setChecked(JSON.parse(stored) as Record<number, boolean>);
        } catch { /* storage disabled */ }
        try {
          const quiz = window.localStorage.getItem('scholarmatch.quiz.answers.v1');
          if (quiz) {
            const parsed = JSON.parse(quiz) as { category?: string };
            if (parsed.category) setCategory(parsed.category);
          }
        } catch { /* storage disabled */ }
      })
      .catch((err: Error) => { if (active) setError(err.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);

  function toggle(index: number, value: boolean) {
    setChecked((prev) => {
      const next = { ...prev, [index]: value };
      try { window.localStorage.setItem(checklistKey(id), JSON.stringify(next)); } catch { /* storage disabled */ }
      return next;
    });
  }

  if (loading) {
    return <main className="container section"><div className="loading-box"><span className="spinner dark" /> Loading scheme details...</div></main>;
  }

  if (error || !scholarship) {
    return (
      <main className="container section">
        <div className="empty-state card">
          <h3>Scheme not found</h3>
          <p>{error || 'This scholarship is not available or has been archived.'}</p>
          <Link href="/scholarships" className="btn btn-outline" style={{ marginTop: 16 }}>Back to all schemes</Link>
        </div>
      </main>
    );
  }

  const visibleDocs = scholarship.required_documents.filter((document) => {
    const requiredFor = document.categories ?? [];
    return requiredFor.length === 0 || requiredFor.includes(category);
  });

  const done = visibleDocs.filter((_, index) => checked[index]).length;

  return (
    <main className="container detail-grid">
      <article className="card detail-main">
        <Link href="/scholarships" className="scheme-link"><ArrowLeft size={15} /> All scholarships</Link>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 20 }}>
          <span className="badge">{scholarship.level}</span>
          {scholarship.featured && <span className="badge badge-state">Featured</span>}
        </div>
        <h1 className="detail-title">{scholarship.name}</h1>
        <p className="detail-provider">By {scholarship.provider}</p>
        <div className="detail-award">{scholarship.award}</div>
        <p style={{ marginTop: 14 }}>{scholarship.description}</p>

        <section className="detail-block">
          <h2><CalendarDays size={20} style={{ color: 'var(--brand)' }} /> Important dates</h2>
          <div className="timeline-grid">
            <div className="timeline-item"><div className="label">Portal opens</div><div className="value">{formatDate(scholarship.portal_open_date)}</div></div>
            <div className="timeline-item important"><div className="label">Registration deadline</div><div className="value">{formatDate(scholarship.registration_deadline)}</div></div>
            <div className="timeline-item"><div className="label">College submission</div><div className="value">{formatDate(scholarship.college_submission_deadline)}</div></div>
            <div className="timeline-item"><div className="label">Payment expected</div><div className="value">{scholarship.receiving_month || 'As per state calendar'}</div></div>
          </div>
        </section>

        {scholarship.warnings.length > 0 && (
          <section className="detail-block">
            <h2><AlertTriangle size={20} style={{ color: 'var(--danger)' }} /> Before you apply</h2>
            {scholarship.warnings.map((warning, index) => {
              const Icon = severityIcon[warning.severity] ?? Info;
              return (
                <div className={`warning-item severity-${warning.severity}`} key={`${warning.title}-${index}`}>
                  <h4><Icon size={16} /> {warning.title}</h4>
                  <p>{warning.description}</p>
                </div>
              );
            })}
          </section>
        )}

        <section className="detail-block">
          <h2><FileText size={20} style={{ color: 'var(--brand)' }} /> Documents you need</h2>
          <div className="category-note">
            <BookOpen size={15} />
            <span>Document list shown for:</span>
            <select value={category} onChange={(event) => setCategory(event.target.value)} aria-label="Your category">
              {['General', 'OBC', 'SC', 'ST', 'EWS', 'Minority'].map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
            <span>Caste or community certificates are hidden automatically when they do not apply to you.</span>
          </div>
          <p style={{ marginTop: 0, marginBottom: 16, fontSize: 14 }}>
            Your ticks are saved in this browser, so you can return later. {done} of {visibleDocs.length} ready.
          </p>
          {visibleDocs.length === 0 ? (
            <p>No document list has been published yet. Check the official portal.</p>
          ) : (
            <ul className="check-list">
              {visibleDocs.map((document, index) => (
                <li key={`${document.title}-${index}`} data-doc-index={index}>
                  <label className={`check-item ${checked[index] ? 'checked' : ''}`}>
                    <input type="checkbox" checked={Boolean(checked[index])} onChange={(event) => toggle(index, event.target.checked)} />
                    <span>
                      <span className="check-title">{document.title}</span>
                      {document.optional && <span className="badge badge-muted" style={{ marginLeft: 8 }}>Optional</span>}
                      {document.description && <span className="check-desc">{document.description}</span>}
                    </span>
                  </label>
                </li>
              ))}
            </ul>
          )}
          <button className="link-button" style={{ marginTop: 12 }} onClick={() => {
            setChecked({});
            try { window.localStorage.removeItem(checklistKey(id)); } catch { /* storage disabled */ }
          }}>
            <RefreshCw size={14} style={{ verticalAlign: -2, marginRight: 5 }} /> Reset checklist
          </button>
        </section>

        <section className="detail-block">
          <h2><ListChecks size={20} style={{ color: 'var(--brand)' }} /> How to apply</h2>
          {scholarship.steps.length === 0 ? (
            <p>Step-by-step guidance is being prepared. Visit the official portal for the current process.</p>
          ) : (
            <ol className="step-list">
              {scholarship.steps.map((step, index) => (
                <li className="step-item" key={`${step.title}-${index}`}>
                  <strong>{step.title}</strong>
                  {step.description && <span>{step.description}</span>}
                  {step.link && (
                    <a href={step.link} target="_blank" rel="noopener noreferrer" className="scheme-link" style={{ display: 'inline-flex', marginTop: 6, fontSize: 13 }}>
                      {step.link_label || 'Open link'} <ExternalLink size={13} />
                    </a>
                  )}
                </li>
              ))}
            </ol>
          )}
        </section>

        {scholarship.common_mistakes.length > 0 && (
          <section className="detail-block">
            <h2><AlertTriangle size={20} style={{ color: 'var(--warn)' }} /> Common mistakes to avoid</h2>
            <ul className="check-list">
              {scholarship.common_mistakes.map((item, index) => (
                <li className="check-item" key={`${item.title}-${index}`} style={{ cursor: 'default', background: 'var(--warn-soft)', borderColor: '#fde68a' }}>
                  <AlertTriangle size={16} style={{ color: 'var(--warn)', flexShrink: 0, marginTop: 2 }} />
                  <span><span className="check-title">{item.title}</span><span className="check-desc">{item.description}</span></span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {scholarship.who_cannot_apply.length > 0 && (
          <section className="detail-block">
            <h2><Ban size={20} style={{ color: 'var(--danger)' }} /> Who cannot apply</h2>
            <ul className="check-list">
              {scholarship.who_cannot_apply.map((item, index) => (
                <li className="check-item" key={`${item.title}-${index}`} style={{ cursor: 'default' }}>
                  <Ban size={16} style={{ color: 'var(--danger)', flexShrink: 0, marginTop: 2 }} />
                  <span><span className="check-title">{item.title}</span><span className="check-desc">{item.description}</span></span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {scholarship.reference_links.length > 0 && (
          <section className="detail-block">
            <h2><BookOpen size={20} style={{ color: 'var(--brand)' }} /> Reference links</h2>
            <div className="ref-list">
              {scholarship.reference_links.map((item, index) => (
                <a className="ref-link" key={`${item.title}-${index}`} href={item.url} target="_blank" rel="noopener noreferrer">
                  <ExternalLink size={17} />
                  <span><strong>{item.title}</strong>{item.description && <span>{item.description}</span>}</span>
                </a>
              ))}
            </div>
          </section>
        )}

        <section className="detail-block">
          <h2><CheckCircle2 size={20} style={{ color: 'var(--accent)' }} /> Apply safely</h2>
          <p>
            ScholarMatch never collects your documents or identity details. Open the official portal linked below, complete the application there, and keep your acknowledgement number safe.
          </p>
        </section>
      </article>

      <aside className="detail-side">
        <div className="card side-card">
          <h3><Landmark size={17} style={{ verticalAlign: -3, marginRight: 8 }} /> Scheme at a glance</h3>
          <div className="side-row"><span>Award</span><span>{scholarship.award}</span></div>
          <div className="side-row"><span>Course</span><span>{scholarship.course_levels.join(' / ') || 'All levels'}</span></div>
          <div className="side-row"><span>Income limit</span><span>{scholarship.income_max ? `Rs ${Number(scholarship.income_max).toLocaleString('en-IN')}` : 'No limit'}</span></div>
          <div className="side-row"><span>Minimum marks</span><span>{scholarship.min_marks ? `${scholarship.min_marks}%` : 'No minimum'}</span></div>
          <div className="side-row"><span>State</span><span>{scholarship.states.length ? scholarship.states.join(', ') : 'All India'}</span></div>
          <div className="side-row"><span>Category</span><span>{scholarship.categories.length ? scholarship.categories.join(', ') : 'All'}</span></div>
          <div className="side-row"><span><MapPin size={13} style={{ verticalAlign: -2 }} /> Window</span><span>{scholarship.application_window || 'Check portal'}</span></div>
          {scholarship.official_url && (
            <a href={scholarship.official_url} target="_blank" rel="noopener noreferrer" className="btn btn-primary" style={{ width: '100%', marginTop: 18 }}>
              Apply on official portal <ArrowUpRight size={16} />
            </a>
          )}
          <p style={{ fontSize: 11, marginTop: 10, marginBottom: 0, textAlign: 'center' }}>
            Details last updated {new Date(scholarship.updated_at).toLocaleDateString('en-IN')}
          </p>
        </div>

        {scholarship.live_updates.length > 0 && (
          <div className="card side-card">
            <h3><AlertTriangle size={17} style={{ verticalAlign: -3, marginRight: 8 }} /> Scheme alerts</h3>
            {scholarship.live_updates.map((item, index) => (
              <div className={`warning-item severity-${item.status === 'resolved' ? 'info' : item.status}`} key={`${item.title}-${index}`} style={{ marginBottom: 8 }}>
                <h4>{item.title}</h4>
                <p>{item.description}</p>
              </div>
            ))}
            <Link href="/updates" className="scheme-link" style={{ marginTop: 8, fontSize: 13 }}>All live updates <ArrowRight size={14} /></Link>
          </div>
        )}

        <div className="card side-card">
          <h3><ListChecks size={17} style={{ verticalAlign: -3, marginRight: 8 }} /> Need a better match?</h3>
          <p style={{ fontSize: 13, marginTop: 0 }}>Answer the quiz to see schemes sorted specifically for you.</p>
          <Link href="/quiz" className="btn btn-outline btn-sm" style={{ width: '100%' }}><CheckCircle2 size={15} /> Take the free quiz</Link>
        </div>
      </aside>
    </main>
  );
}
