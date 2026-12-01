import type { Metadata } from 'next';
import LiveUpdatesList from '@/components/LiveUpdatesList';

export const metadata: Metadata = {
  title: 'Live updates',
  description: 'Current scholarship deadlines, portal glitches, verification notices and corrections.',
};

export default function UpdatesPage() {
  return (
    <main className="container section" style={{ paddingTop: 56 }}>
      <div className="section-head">
        <span className="section-kicker">Verified notices</span>
        <h1 className="section-title">Live updates</h1>
        <p className="section-sub">Deadline changes, portal glitches, Aadhaar seeding alerts and verification notices — published by the ScholarMatch admin team.</p>
      </div>
      <LiveUpdatesList />
    </main>
  );
}
