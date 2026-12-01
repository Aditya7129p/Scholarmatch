export type CourseLevel =
  | 'Class 1-5'
  | 'Class 6-8'
  | 'Class 9-10'
  | 'Class 11-12'
  | 'UG'
  | 'PG';

export type Category = 'General' | 'OBC' | 'SC' | 'ST' | 'EWS' | 'Minority';
export type Severity = 'info' | 'warning' | 'critical';
export type ScholarshipLevel = 'Central' | 'State' | 'CSR';

export interface RequiredDocument {
  title: string;
  description?: string;
  optional?: boolean;
  /** Categories for which this document is required. Empty = required for everyone. */
  categories?: string[];
}

export interface ApplyStep {
  title: string;
  description?: string;
  link?: string;
  link_label?: string;
}

export interface WarningItem {
  title: string;
  description: string;
  severity: Severity;
}

export interface CommonMistake {
  title: string;
  description: string;
}

export interface WhoCannotApply {
  title: string;
  description: string;
}

export interface ReferenceLink {
  title: string;
  url: string;
  description?: string;
}

export interface LiveUpdate {
  title: string;
  description: string;
  date?: string;
  status?: Severity | 'resolved';
}

export interface QuizOption {
  value: string;
  label: string;
  hint?: string;
  isCustom?: boolean;
}

export interface QuizQuestion {
  id: string;
  key: string;
  title: string;
  subtitle: string;
  options: QuizOption[];
  sort_order: number;
  is_active: boolean;
  is_core: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface Scholarship {
  id: string;
  slug: string;
  name: string;
  provider: string;
  level: ScholarshipLevel;
  award: string;
  award_amount: number | string | null;
  description: string;

  course_levels: string[];
  categories: string[];
  income_max: number | string | null;
  states: string[];
  min_marks: number | string | null;

  required_documents: RequiredDocument[];
  steps: ApplyStep[];
  warnings: WarningItem[];
  common_mistakes: CommonMistake[];
  who_cannot_apply: WhoCannotApply[];
  reference_links: ReferenceLink[];
  live_updates: LiveUpdate[];
  custom_rules: Record<string, string[]>;

  portal_open_date: string | null;
  registration_deadline: string | null;
  college_submission_deadline: string | null;
  receiving_month: string;

  official_url: string;
  application_window: string;
  is_active: boolean;
  featured: boolean;
  created_at: string;
  updated_at: string;
}

export interface QuizAnswers {
  [key: string]: string | number | undefined;
  courseLevel?: CourseLevel;
  category?: Category;
  income?: string;
  state?: string;
  marks?: string;
  customIncome?: number;
}

export interface MatchResult {
  scholarship: Scholarship;
  score: number;
  reasons: string[];
  gaps: string[];
  tier: 'strong' | 'good' | 'low';
}

export interface AdminSession {
  username: string;
  expires: number;
}

export interface SiteUpdate {
  id: string;
  title: string;
  description: string;
  status: 'info' | 'warning' | 'critical' | 'resolved';
  link: string;
  is_active: boolean;
  published_at: string;
  created_at?: string;
  updated_at?: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  is_read: boolean;
  created_at: string;
}
