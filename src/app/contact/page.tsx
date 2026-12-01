import type { Metadata } from 'next';
import ContactForm from '@/components/ContactForm';

export const metadata: Metadata = {
  title: 'Contact us',
  description: 'Ask a question, report an outdated scholarship detail, or suggest a scheme for ScholarMatch.',
};

export default function ContactPage() {
  return (
    <main className="container section" style={{ paddingTop: 56 }}>
      <div className="section-head">
        <span className="section-kicker">We are here to help</span>
        <h1 className="section-title">Contact us</h1>
        <p className="section-sub">Found an outdated deadline? Want a scheme added? Need help understanding a pre-check? Send us a message.</p>
      </div>
      <ContactForm />
    </main>
  );
}
