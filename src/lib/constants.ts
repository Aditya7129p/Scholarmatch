import type { Category, CourseLevel, QuizQuestion } from './types';

export const CUSTOM_INCOME_VALUE = 'custom';

export const COURSE_LEVELS: { value: CourseLevel; label: string; hint: string }[] = [
  { value: 'Class 1-5', label: 'Class 1 to 5', hint: 'Primary school' },
  { value: 'Class 6-8', label: 'Class 6 to 8', hint: 'Middle school' },
  { value: 'Class 9-10', label: 'Class 9 to 10', hint: 'Secondary school / matriculation' },
  { value: 'Class 11-12', label: 'Class 11 to 12', hint: 'Senior secondary / higher secondary' },
  { value: 'UG', label: 'Undergraduate (UG)', hint: 'BA, BSc, BCom, BTech, MBBS and other bachelor programmes' },
  { value: 'PG', label: 'Postgraduate (PG)', hint: 'MA, MSc, MCom, MTech, MBA and other master programmes' },
];

export const CATEGORIES: { value: Category; label: string }[] = [
  { value: 'General', label: 'General / Unreserved' },
  { value: 'OBC', label: 'OBC' },
  { value: 'SC', label: 'SC' },
  { value: 'ST', label: 'ST' },
  { value: 'EWS', label: 'EWS' },
  { value: 'Minority', label: 'Minority community' },
];

export const INCOME_BUCKETS = [
  { value: 'below-1', label: 'Below Rs 1 lakh', upperBound: 100000 },
  { value: 'below-2.5', label: 'Below Rs 2.5 lakh', upperBound: 250000 },
  { value: '2.5-4.5', label: 'Rs 2.5 - 4.5 lakh', upperBound: 450000 },
  { value: '4.5-8', label: 'Rs 4.5 - 8 lakh', upperBound: 800000 },
  { value: 'above-8', label: 'Above Rs 8 lakh', upperBound: Number.POSITIVE_INFINITY },
  { value: CUSTOM_INCOME_VALUE, label: 'Type it yourself', upperBound: Number.POSITIVE_INFINITY },
] as const;

export const MARKS_BUCKETS = [
  { value: '80-plus', label: '80% or above', lowerBound: 80 },
  { value: '60-80', label: '60% - 80%', lowerBound: 60 },
  { value: '40-60', label: '40% - 60%', lowerBound: 40 },
  { value: 'below-40', label: 'Below 40%', lowerBound: 30 },
] as const;

export const STATES = [
  'All India',
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Delhi',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala',
  'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland',
  'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura',
  'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
  'Jammu and Kashmir', 'Ladakh', 'Chandigarh', 'Puducherry',
  'Andaman and Nicobar', 'Dadra and Nagar Haveli and Daman and Diu', 'Other',
] as const;

/** Fallback used only if the live quiz configuration cannot be loaded. */
export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'core-courseLevel', key: 'courseLevel', title: 'What are you studying?',
    subtitle: 'Your current or intended course level.',
    options: COURSE_LEVELS.map((c) => ({ value: c.value, label: c.label, hint: c.hint })),
    sort_order: 1, is_active: true, is_core: true,
  },
  {
    id: 'core-category', key: 'category', title: 'Which category do you belong to?',
    subtitle: 'Used only to shortlist schemes and show the right document checklist.',
    options: CATEGORIES.map((c) => ({ value: c.value, label: c.label })),
    sort_order: 2, is_active: true, is_core: true,
  },
  {
    id: 'core-income', key: 'income', title: "What is your family's annual income?",
    subtitle: 'Approximate figures are fine. You can also type an exact amount.',
    options: INCOME_BUCKETS.map((c) => ({ value: c.value, label: c.label })),
    sort_order: 3, is_active: true, is_core: true,
  },
  {
    id: 'core-state', key: 'state', title: 'Which state are you domiciled in?',
    subtitle: 'State schemes depend on your domicile, not your college location.',
    options: STATES.map((s) => ({ value: s, label: s })),
    sort_order: 4, is_active: true, is_core: true,
  },
  {
    id: 'core-marks', key: 'marks', title: 'What were your marks in the last qualifying exam?',
    subtitle: 'Class 12 for UG, graduation for PG, previous class for school students.',
    options: MARKS_BUCKETS.map((c) => ({ value: c.value, label: c.label })),
    sort_order: 5, is_active: true, is_core: true,
  },
];

export function incomeUpperBound(answers: { income?: string; customIncome?: number | string }): number {
  if (answers.income === CUSTOM_INCOME_VALUE) {
    const amount = Number(answers.customIncome);
    return Number.isFinite(amount) && amount >= 0 ? amount : Number.POSITIVE_INFINITY;
  }
  return INCOME_BUCKETS.find((b) => b.value === answers.income)?.upperBound ?? Number.POSITIVE_INFINITY;
}

export function marksLowerBound(value: string | undefined): number {
  return MARKS_BUCKETS.find((b) => b.value === value)?.lowerBound ?? 0;
}

export const formatINR = (amount: number | string): string =>
  `Rs ${Number(amount).toLocaleString('en-IN')}`;

export function formatDate(value: string | null | undefined): string {
  if (!value) return 'Check portal';
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  const date = match
    ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
    : new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}
