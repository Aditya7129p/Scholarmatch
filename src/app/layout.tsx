import type { Metadata } from 'next';
import './globals.css';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';

export const metadata: Metadata = {
  title: {
    default: 'ScholarMatch - Find scholarships you qualify for',
    template: '%s | ScholarMatch',
  },
  description:
    'A free, no-login scholarship discovery platform. Answer five questions, see the schemes you qualify for and prepare the right documents.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <SiteHeader />
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
