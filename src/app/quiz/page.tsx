import type { Metadata } from 'next';
import QuizWizard from '@/components/QuizWizard';

export const metadata: Metadata = {
  title: 'Find my scholarships',
  description: 'Answer five questions to see which scholarships you qualify for. No login, no personal data stored.',
};

export default function QuizPage() {
  return <QuizWizard />;
}
