import Link from 'next/link';
import { Compass } from 'lucide-react';

export default function NotFound() {
  return (
    <main className="container section">
      <div className="empty-state card">
        <Compass size={32} style={{ color: 'var(--brand)' }} />
        <h1 className="section-title" style={{ fontSize: 28 }}>This page went off the map</h1>
        <p>The link may be outdated or the scholarship may have been archived.</p>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 20 }}>
          <Link href="/" className="btn btn-outline">Go home</Link>
          <Link href="/scholarships" className="btn btn-primary">Browse scholarships</Link>
        </div>
      </div>
    </main>
  );
}
