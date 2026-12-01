'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import ScholarshipCard from './ScholarshipCard';
import { fetchActiveScholarships } from '@/lib/supabase';
import type { Scholarship } from '@/lib/types';

export default function FeaturedSchemes() {
  const [scholarships, setScholarships] = useState<Scholarship[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    fetchActiveScholarships()
      .then((data) => {
        if (!active) return;
        const featured = data.filter((item) => item.featured).slice(0, 3);
        setScholarships(featured.length ? featured : data.slice(0, 3));
      })
      .catch((err: Error) => active && setError(err.message))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, []);

  if (loading) {
    return <div className="loading-box"><span className="spinner dark" /> Loading scholarships from the live catalogue...</div>;
  }

  if (error) {
    return <div className="empty-state card"><h3>Could not load schemes</h3><p>{error}</p></div>;
  }

  return (
    <>
      <div className="grid-3">
        {scholarships.map((scholarship) => (
          <ScholarshipCard key={scholarship.id} scholarship={scholarship} />
        ))}
      </div>
      <div style={{ textAlign: 'center', marginTop: 32 }}>
        <Link href="/scholarships" className="btn btn-outline">
          Browse all scholarships <ArrowRight size={16} />
        </Link>
      </div>
    </>
  );
}
