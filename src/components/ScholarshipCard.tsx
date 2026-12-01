import Link from 'next/link';
import { ArrowRight, MapPin, AlertTriangle, CalendarDays } from 'lucide-react';
import type { Scholarship } from '@/lib/types';

const levelClass: Record<string, string> = {
  Central: '',
  State: 'badge-state',
  CSR: 'badge-csr',
};

export default function ScholarshipCard({ scholarship }: { scholarship: Scholarship }) {
  const stateLabel = scholarship.states.length === 0 ? 'All India' : scholarship.states.join(', ');

  return (
    <article className="card scheme-card">
      <div className="scheme-top">
        <div>
          <h3 className="scheme-title">{scholarship.name}</h3>
          <p className="scheme-provider">{scholarship.provider}</p>
        </div>
        <span className={`badge ${levelClass[scholarship.level] ?? ''}`}>{scholarship.level}</span>
      </div>

      <div className="scheme-award">{scholarship.award || 'Award details on portal'}</div>
      <p className="scheme-desc">{scholarship.description}</p>

      <div className="scheme-meta">
        <span className="badge badge-muted">{scholarship.course_levels.length ? scholarship.course_levels.join(' / ') : 'All levels'}</span>
        <span className="badge badge-muted"><MapPin size={11} /> {stateLabel}</span>
        {scholarship.registration_deadline && (
          <span className="badge badge-warning"><CalendarDays size={11} /> By {new Date(scholarship.registration_deadline).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span>
        )}
        {scholarship.warnings.length > 0 && (
          <span className="badge badge-warning"><AlertTriangle size={11} /> {scholarship.warnings.length} pre-check{scholarship.warnings.length > 1 ? 's' : ''}</span>
        )}
      </div>

      <div className="scheme-footer">
        <span style={{ fontSize: 12, color: 'var(--muted)' }}>{scholarship.application_window || 'Check official portal'}</span>
        <Link href={`/scholarships/${scholarship.id}`} className="scheme-link">
          View details <ArrowRight size={15} />
        </Link>
      </div>
    </article>
  );
}
