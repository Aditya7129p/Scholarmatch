'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { CalendarDays, Search, Sparkles } from 'lucide-react';
import ScholarshipCard from './ScholarshipCard';
import { fetchActiveScholarships } from '@/lib/supabase';
import type { Scholarship } from '@/lib/types';

const FILTERS = ['All', 'Central', 'State', 'CSR'] as const;
const LEVEL_TYPES = ['All levels', 'School students', 'College students'] as const;

export default function ScholarshipBrowser() {
  const [scholarships, setScholarships] = useState<Scholarship[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [level, setLevel] = useState<(typeof FILTERS)[number]>('All');
  const [studentType, setStudentType] = useState<(typeof LEVEL_TYPES)[number]>('All levels');

  useEffect(() => {
    let active = true;
    fetchActiveScholarships()
      .then((data) => active && setScholarships(data))
      .catch((err: Error) => active && setError(err.message))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, []);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return scholarships.filter((item) => {
      const matchesLevel = level === 'All' || item.level === level;
      const isCollege = item.course_levels.some((value) => ['UG', 'PG'].includes(value));
      const matchesStudent =
        studentType === 'All levels' ||
        (studentType === 'College students' ? isCollege : !isCollege);
      const matchesQuery =
        !needle ||
        [item.name, item.provider, item.description, item.award, ...item.states]
          .join(' ')
          .toLowerCase()
          .includes(needle);
      return matchesLevel && matchesStudent && matchesQuery;
    });
  }, [scholarships, query, level, studentType]);

  return (
    <main className="container section" style={{ paddingTop: 56 }}>
      <div className="section-head">
        <span className="section-kicker">Scholarship catalogue</span>
        <h1 className="section-title">All schemes in one place</h1>
        <p className="section-sub">Every detail is maintained in our database — documents, steps, deadlines and warnings included. Filter by provider or by school / college level.</p>
      </div>

      <div className="toolbar">
        <div className="search-box">
          <Search size={17} />
          <input
            type="search"
            placeholder="Search by scheme, provider or state..."
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label="Search scholarships"
          />
        </div>
        <select className="select-box" value={level} onChange={(event) => setLevel(event.target.value as typeof level)} aria-label="Filter by provider type">
          {FILTERS.map((item) => <option key={item} value={item}>{item === 'All' ? 'All providers' : item}</option>)}
        </select>
        <select className="select-box" value={studentType} onChange={(event) => setStudentType(event.target.value as typeof studentType)} aria-label="Filter by student level">
          {LEVEL_TYPES.map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
        <Link href="/quiz" className="btn btn-primary"><Sparkles size={16} /> Not sure? Take the quiz</Link>
      </div>

      <div className="chip-row" style={{ marginTop: -10 }}>
        {FILTERS.map((item) => (
          <button key={item} className={`chip ${level === item ? 'active' : ''}`} onClick={() => setLevel(item)}>
            {item === 'All' ? 'All schemes' : item}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="loading-box"><span className="spinner dark" /> Loading live catalogue...</div>
      ) : error ? (
        <div className="empty-state card"><h3>Could not load schemes</h3><p>{error}</p></div>
      ) : filtered.length === 0 ? (
        <div className="empty-state card"><h3>No schemes found</h3><p>Try a different search term or filter.</p></div>
      ) : (
        <>
          <p style={{ color: 'var(--muted)', fontSize: 14, marginBottom: 18 }}>{filtered.length} scheme{filtered.length === 1 ? '' : 's'} found</p>
          <div className="grid-3">
            {filtered.map((scholarship) => <ScholarshipCard key={scholarship.id} scholarship={scholarship} />)}
          </div>
        </>
      )}
    </main>
  );
}
