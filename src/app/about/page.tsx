import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight, BookOpen, Code2, Database, EyeOff, Layers, Mail, MapPin, Target,
} from 'lucide-react';

export const metadata: Metadata = {
  title: 'About us',
  description: 'About ScholarMatch, why it exists, how scholarship data is managed, and the developer behind the project.',
};

const pillars = [
  { icon: Layers, title: 'One unified catalogue', text: 'Central schemes, state schemes and corporate CSR programmes are collected in a single database instead of scattered notices.' },
  { icon: Target, title: 'School and college alike', text: 'From primary school pre-matric scholarships to postgraduate fellowships, with eligibility and documents for each stage.' },
  { icon: EyeOff, title: 'No account required', text: 'The eligibility quiz runs in your browser. We do not ask for a phone number, name or identity document before showing results.' },
  { icon: Database, title: 'Admin-managed data', text: 'Scholarships, required documents, application steps, common mistakes and warnings live in PostgreSQL through Supabase.' },
  { icon: BookOpen, title: 'Category-aware checklists', text: 'The document list changes with your category. General students are never asked for a caste certificate.' },
  { icon: Code2, title: 'Developer-built and maintained', text: 'Designed and built by Aditya Pandey as a practical tool for students who need clear, trustworthy guidance.' },
];

export default function AboutPage() {
  return (
    <main>
      <section className="about-hero">
        <div className="container">
          <span className="section-kicker" style={{ color: '#5eead4' }}>About ScholarMatch</span>
          <h1 className="section-title" style={{ color: '#fff', maxWidth: 720 }}>
            Financial aid exists. Students just cannot find it.
          </h1>
          <p style={{ color: '#cbd5e1', maxWidth: 700, fontSize: 18 }}>
            ScholarMatch helps first-generation and low- or middle-income students discover the scholarships meant for them, understand the rules and prepare a correct application — without sign-up or guesswork.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="grid-3">
            {pillars.map(({ icon: Icon, title, text }) => (
              <div className="card scheme-card" key={title}>
                <div className="step-num"><Icon size={19} /></div>
                <h3 style={{ margin: '0 0 8px', fontSize: 18 }}>{title}</h3>
                <p style={{ color: 'var(--muted)', margin: 0 }}>{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-sm" style={{ paddingTop: 0 }}>
        <div className="container grid-2">
          <div className="card prose-card">
            <span className="section-kicker">Our approach</span>
            <h2>Why discovery is the real bottleneck</h2>
            <p>
              Studies and student forums repeatedly show the same pattern: many first-year students are unaware of the grants open to them, roughly half are unsure who is eligible and what documents are needed, and a large share of applicants drop out during verification. Technical issues such as Aadhaar not being seeded to a bank account cause failed payments, while commercial aggregators ask for personal details before showing any result.
            </p>
            <h2>How the catalogue stays current</h2>
            <p>
              Scholarship records, required documents, application steps, common mistakes, exclusions and warnings live in a PostgreSQL database hosted on Supabase. A private admin panel lets the team add new schemes, edit criteria, publish deadline changes and glitches, and archive outdated entries. Public visitors only see active records.
            </p>
            <Link href="/quiz" className="btn btn-primary" style={{ marginTop: 12 }}>Try the free quiz <ArrowRight size={16} /></Link>
          </div>

          <div className="card developer-card">
            <div className="developer-avatar">AP</div>
            <div>
              <span className="section-kicker">Developer</span>
              <h3>Aditya Pandey</h3>
              <p>Developer of ScholarMatch. Designed, built and maintained the platform, from the browser-based matching engine to the admin-controlled scholarship database.</p>
              <div style={{ display: 'flex', gap: 14, marginTop: 12, flexWrap: 'wrap', color: 'var(--muted)', fontSize: 13 }}>
                <span><MapPin size={14} style={{ verticalAlign: -2 }} /> India</span>
                <Link href="/contact" className="scheme-link"><Mail size={14} /> Contact <ArrowRight size={14} /></Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
