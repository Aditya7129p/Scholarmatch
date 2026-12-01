'use client';

import { useState } from 'react';
import { CheckCircle2, Clock3, Mail, MessageSquareWarning, Send } from 'lucide-react';

export default function ContactForm() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  function update(key: keyof typeof form, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setSending(true);
    setError('');
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not send your message');
      setSent(true);
      setForm({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send your message');
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="contact-grid">
      <form className="card contact-card" onSubmit={submit}>
        {sent && <div className="form-success"><CheckCircle2 size={15} style={{ verticalAlign: -3, marginRight: 6 }} /> Thanks! Your message has been received. The team will get back to you.</div>}
        {error && <div className="form-error">{error}</div>}
        <div className="form-grid">
          <div className="field">
            <label htmlFor="c-name">Your name</label>
            <input id="c-name" value={form.name} onChange={(e) => update('name', e.target.value)} placeholder="Full name" required minLength={2} />
          </div>
          <div className="field">
            <label htmlFor="c-email">Email address</label>
            <input id="c-email" type="email" value={form.email} onChange={(e) => update('email', e.target.value)} placeholder="you@example.com" required />
          </div>
          <div className="field full">
            <label htmlFor="c-subject">Subject</label>
            <input id="c-subject" value={form.subject} onChange={(e) => update('subject', e.target.value)} placeholder="e.g. Wrong deadline for UP Post-Matric" />
          </div>
          <div className="field full">
            <label htmlFor="c-message">Message</label>
            <textarea id="c-message" rows={6} value={form.message} onChange={(e) => update('message', e.target.value)} placeholder="Tell us what you need. If you are reporting a scheme, include the scheme name and the official link." required minLength={10} />
          </div>
        </div>
        <button className="btn btn-primary" type="submit" disabled={sending}>
          {sending ? <span className="spinner" /> : <Send size={16} />} Send message
        </button>
      </form>

      <aside className="card contact-info">
        <h3>What we can help with</h3>
        <div style={{ display: 'grid', gap: 16 }}>
          <div style={{ display: 'flex', gap: 12 }}>
            <MessageSquareWarning size={19} style={{ color: 'var(--brand)', flexShrink: 0 }} />
            <div><strong style={{ fontSize: 14 }}>Correct a scholarship detail</strong><p>Report a wrong deadline, income limit or document requirement.</p></div>
          </div>
          <div style={{ display: 'flex', gap: 12 }}>
            <Clock3 size={19} style={{ color: 'var(--accent)', flexShrink: 0 }} />
            <div><strong style={{ fontSize: 14 }}>Request a new scheme</strong><p>Tell us about a central, state or CSR scheme we should add.</p></div>
          </div>
          <div style={{ display: 'flex', gap: 12 }}>
            <Mail size={19} style={{ color: 'var(--warn)', flexShrink: 0 }} />
            <div><strong style={{ fontSize: 14 }}>General questions</strong><p>Ask about eligibility, documents or the application process.</p></div>
          </div>
        </div>
        <p style={{ marginTop: 22, fontSize: 13, borderTop: '1px solid var(--line)', paddingTop: 16 }}>
          Messages are stored so the team can follow up. ScholarMatch never sells contact details.
        </p>
      </aside>
    </div>
  );
}
