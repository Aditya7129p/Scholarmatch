'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, BellRing, Info, TriangleAlert } from 'lucide-react';
import { fetchActiveScholarships, fetchLiveUpdates } from '@/lib/supabase';
import type { Scholarship, SiteUpdate } from '@/lib/types';

export default function LiveUpdatesList() {
  const [updates, setUpdates] = useState<SiteUpdate[]>([]);
  const [scholarships, setScholarships] = useState<Scholarship[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([fetchLiveUpdates(), fetchActiveScholarships()])
      .then(([items, schemes]) => {
        if (!active) return;
        setUpdates(items);
        setScholarships(schemes);
      })
      .catch((err: Error) => active && setError(err.message))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, []);

  if (loading) return <div className="loading-box"><span className="spinner dark" /> Loading updates...</div>;
  if (error) return <div className="empty-state card"><h3>Could not load updates</h3><p>{error}</p></div>;

  const deadlines = scholarships
    .filter((item) => item.registration_deadline)
    .sort((a, b) => String(a.registration_deadline).localeCompare(String(b.registration_deadline)))
    .slice(0, 12);

  return (
    <div className="grid-2">
      <div>
        <h2 style={{ fontSize: 21, marginBottom: 16 }}>Notices and alerts</h2>
        {updates.length === 0 && <div className="card empty-state"><BellRing size={28} /><h3>No notices right now</h3><p>Check back soon.</p></div>}
        {updates.map((item) => {
          const Icon = item.status === 'warning' || item.status === 'critical' ? TriangleAlert : Info;
          return (
            <div className={`card update-card severity-${item.status === 'resolved' ? 'info' : item.status}`} key={item.id}>
              <div className="update-head">
                <Icon size={18} />
                <h3>{item.title}</h3>
                <span className={`badge badge-${item.status === 'critical' ? 'critical' : item.status === 'warning' ? 'warning' : 'info'}`}>{item.status}</span>
                <span className="date">{new Date(item.published_at).toLocaleDateString('en-IN')}</span>
              </div>
              <p>{item.description}</p>
              {item.link && <a href={item.link} target="_blank" rel="noopener noreferrer" className="scheme-link" style={{ marginTop: 10, fontSize: 13 }}>Open source <ArrowUpRight size={14} /></a>}
            </div>
          );
        })}
      </div>

      <div>
        <h2 style={{ fontSize: 21, marginBottom: 16 }}>Upcoming deadlines</h2>
        <div className="card" style={{ padding: 8 }}>
          {deadlines.map((item) => (
            <Link href={`/scholarships/${item.id}`} className="ref-link" key={item.id} style={{ border: 0, borderRadius: 9 }}>
              <CalendarIcon />
              <span>
                <strong>{item.name}</strong>
                <span>Registration by {new Date(item.registration_deadline!).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })} &middot; {item.level}</span>
              </span>
            </Link>
          ))}
          {deadlines.length === 0 && <div className="empty-state"><p>No deadlines published yet.</p></div>}
        </div>
        <Link href="/scholarships" className="btn btn-outline" style={{ marginTop: 16, width: '100%' }}>Browse all schemes</Link>
      </div>
    </div>
  );
}

function CalendarIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ color: 'var(--brand)', flexShrink: 0, marginTop: 2 }}>
      <rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" />
    </svg>
  );
}
