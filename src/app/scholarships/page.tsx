import type { Metadata } from 'next';
import ScholarshipBrowser from '@/components/ScholarshipBrowser';

export const metadata: Metadata = {
  title: 'Browse scholarships',
  description: 'Browse all central, state and CSR scholarships with documents, application steps and pre-check warnings.',
};

export default function ScholarshipsPage() {
  return <ScholarshipBrowser />;
}
