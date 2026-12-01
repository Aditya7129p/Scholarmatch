import Link from 'next/link';
import { GraduationCap, Mail, MapPin } from 'lucide-react';

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Link href="/" className="brand footer-brand">
              <span className="brand-mark"><GraduationCap size={20} /></span>
              <span>Scholar<span>Match</span></span>
            </Link>
            <p style={{ maxWidth: 340, marginTop: 12, fontSize: 14 }}>
              Central, state and CSR scholarships in one place. Find your fit in under a minute, prepare the right documents and apply on the official portal.
            </p>
          </div>
          <div>
            <strong style={{ color: '#fff', fontSize: 14 }}>Explore</strong>
            <div className="footer-links" style={{ marginTop: 12, flexDirection: 'column', gap: 8 }}>
              <Link href="/quiz">Eligibility quiz</Link>
              <Link href="/scholarships">All scholarships</Link>
              <Link href="/updates">Live updates</Link>
            </div>
          </div>
          <div>
            <strong style={{ color: '#fff', fontSize: 14 }}>Get in touch</strong>
            <div className="footer-links" style={{ marginTop: 12, flexDirection: 'column', gap: 8 }}>
              <Link href="/contact"><Mail size={14} style={{ verticalAlign: -2, marginRight: 6 }} /> Contact us</Link>
              <Link href="/about">About us</Link>
              <span><MapPin size={14} style={{ verticalAlign: -2, marginRight: 6 }} /> India</span>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <span>&copy; {new Date().getFullYear()} ScholarMatch. Built by Aditya Pandey.</span>
          <span>Always apply through the official portal.</span>
        </div>
      </div>
    </footer>
  );
}
