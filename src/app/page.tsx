import Link from 'next/link';
import {
  ArrowRight, BadgeCheck, BellRing, CheckCircle2, ClipboardList, FileCheck2,
  Sparkles,
} from 'lucide-react';
import FeaturedSchemes from '@/components/FeaturedSchemes';

const steps = [
  { icon: ClipboardList, title: 'Answer 5 questions', text: 'Course, category, income, state and marks. Takes about a minute.' },
  { icon: Sparkles, title: 'See your matches', text: 'Schemes are ranked by fit, in plain language with no jargon.' },
  { icon: FileCheck2, title: 'Prepare pre-checks', text: 'Get the exact documents, steps and warnings before you apply.' },
  { icon: BadgeCheck, title: 'Apply officially', text: 'We hand you off to the official portal. We never host forms.' },
];

export default function HomePage() {
  return (
    <main>
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <span className="eyebrow"><Sparkles size={15} /> Central, state and CSR scholarships in one place</span>
            <h1>Find the aid you <em>deserve</em>, in under a minute.</h1>
            <p className="hero-lead">
              Central, state and CSR scholarships live in one simple catalogue. Answer five questions and see exactly what you qualify for, which documents you need and when to apply — no sign-up, no guesswork.
            </p>
            <div className="hero-actions">
              <Link href="/quiz" className="btn btn-light">Find my scholarships <ArrowRight size={17} /></Link>
              <Link href="/scholarships" className="btn btn-outline" style={{ borderColor: 'rgba(255,255,255,.3)', color: '#fff', background: 'transparent' }}>
                Browse all schemes
              </Link>
            </div>
            <div className="hero-note"><CheckCircle2 size={15} /> No login needed. Five questions, instant ranked matches.</div>
          </div>

          <div className="hero-card" aria-hidden="true">
            <div className="hero-card-head"><span>Quick eligibility quiz</span><span>Question 3 of 5</span></div>
            <div className="hero-question">What is your family&apos;s annual income?</div>
            <div className="hero-options">
              <div className="hero-option">Below Rs 2.5 lakh <span className="hero-option-dot" /></div>
              <div className="hero-option selected">Rs 2.5 - 4.5 lakh <span className="hero-option-dot" /></div>
              <div className="hero-option">Rs 4.5 - 8 lakh <span className="hero-option-dot" /></div>
              <div className="hero-option">Above Rs 8 lakh <span className="hero-option-dot" /></div>
            </div>
            <div style={{ marginTop: 20, paddingTop: 16, borderTop: '1px solid rgba(255,255,255,.14)', display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#94a3b8' }}>
              <span><CheckCircle2 size={13} style={{ verticalAlign: -2, marginRight: 6 }} /> Instant results</span>
              <span>Next step &rarr;</span>
            </div>
          </div>
        </div>
      </section>

      <section className="stats-band">
        <div className="container stats-grid">
          <div className="stat"><div className="stat-value">30%</div><div className="stat-label">Awareness gap among first-year students</div></div>
          <div className="stat"><div className="stat-value">49%</div><div className="stat-label">Unsure about eligibility and documents</div></div>
          <div className="stat"><div className="stat-value">37%</div><div className="stat-label">Drop off during verification and paperwork</div></div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head center">
            <span className="section-kicker">How it works</span>
            <h2 className="section-title">From confusion to a clear shortlist</h2>
            <p className="section-sub">ScholarMatch replaces long notices and scattered portals with one five-question flow.</p>
          </div>
          <div className="steps-grid">
            {steps.map(({ icon: Icon, title, text }, index) => (
              <div className="step-card" key={title}>
                <div className="step-num">{index + 1}</div>
                <h3>{title}</h3>
                <p>{text}</p>
                <Icon size={20} style={{ marginTop: 16, color: 'var(--accent)' }} />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-sm" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="section-head">
            <span className="section-kicker">Live catalogue</span>
            <h2 className="section-title">Featured scholarships</h2>
            <p className="section-sub">Details, document checklists and warnings are maintained in our database by the admin team.</p>
          </div>
          <FeaturedSchemes />
        </div>
      </section>

      <section className="section section-sm">
        <div className="container">
          <div className="privacy-strip">
            <div className="privacy-icon"><BellRing size={24} /></div>
            <div>
              <h3>Never miss a deadline or a portal glitch</h3>
              <p>
                Every scheme now lists when the portal opens, when registration and college submission close, and when payments usually arrive. Our live updates page flags verification delays, changed dates and technical issues as soon as the team confirms them.
              </p>
              <Link href="/updates" className="scheme-link" style={{ marginTop: 12 }}>See live updates <ArrowRight size={15} /></Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section section-sm">
        <div className="container">
          <div className="cta-band">
            <h2>Ready to find your fit?</h2>
            <p>Five questions. About 60 seconds. Zero personal details shared.</p>
            <Link href="/quiz" className="btn btn-light">Start the free quiz <ArrowRight size={16} /></Link>
          </div>
        </div>
      </section>
    </main>
  );
}
