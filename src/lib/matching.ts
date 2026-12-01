import { formatINR, incomeUpperBound, marksLowerBound } from './constants';
import type { MatchResult, QuizAnswers, QuizQuestion, Scholarship } from './types';

/**
 * Matching runs entirely in the browser. Quiz answers are held in local state
 * and localStorage only; just the public scholarship catalogue is read.
 * Question weights adapt to however many questions the admin has activated.
 */
export function evaluateScholarship(
  scholarship: Scholarship,
  answers: QuizAnswers,
  questions: QuizQuestion[]
): MatchResult {
  const active = questions.filter((question) => question.is_active);
  const points = active.length ? 100 / active.length : 0;
  const reasons: string[] = [];
  const gaps: string[] = [];
  let score = 0;

  const award = (pass: boolean, reason: string, gap: string, questionKey: string) => {
    if (pass) {
      score += points;
      reasons.push(reason);
    } else {
      gaps.push(gap);
    }
    void questionKey;
  };

  for (const question of active) {
    const answer = answers[question.key];

    if (question.key === 'courseLevel') {
      const pass = !scholarship.course_levels.length || Boolean(answer && scholarship.course_levels.includes(String(answer)));
      award(
        pass,
        answer ? `Open to ${String(answer)} students` : 'Open to all course levels',
        `Listed for ${scholarship.course_levels.join(' / ')} students`,
        question.key
      );
      continue;
    }

    if (question.key === 'category') {
      const pass = !scholarship.categories.length || Boolean(answer && scholarship.categories.includes(String(answer)));
      award(
        pass,
        scholarship.categories.length ? `Includes your category (${String(answer)})` : 'Open to all categories',
        `For ${scholarship.categories.join(', ')} categories`,
        question.key
      );
      continue;
    }

    if (question.key === 'income') {
      const max = scholarship.income_max == null ? null : Number(scholarship.income_max);
      const pass = max == null || incomeUpperBound(answers) <= max;
      award(
        pass,
        max == null ? 'No income limit' : `Income limit ${formatINR(max)}`,
        `Income limit ${formatINR(max ?? 0)}`,
        question.key
      );
      continue;
    }

    if (question.key === 'state') {
      const pass =
        !scholarship.states.length ||
        answer === 'All India' ||
        Boolean(answer && scholarship.states.includes(String(answer)));
      award(
        pass,
        scholarship.states.length ? `Available in ${String(answer)}` : 'Available across India',
        `Only for ${scholarship.states.join(', ')}`,
        question.key
      );
      continue;
    }

    if (question.key === 'marks') {
      const min = scholarship.min_marks == null ? null : Number(scholarship.min_marks);
      const pass = min == null || marksLowerBound(answer ? String(answer) : undefined) >= min;
      award(
        pass,
        min == null ? 'No minimum marks requirement' : `Needs ${min}% marks or more`,
        `Needs ${min ?? 0}% marks or more`,
        question.key
      );
      continue;
    }

    // Admin-defined questions: scholarship.custom_rules[key] lists accepted option values.
    const allowed = scholarship.custom_rules?.[question.key];
    const pass = !allowed?.length || Boolean(answer && allowed.includes(String(answer)));
    award(
      pass,
      answer ? `Matches your answer: ${String(answer)}` : 'No restriction',
      `Needs one of: ${(allowed ?? []).join(', ')}`,
      question.key
    );
  }

  const tier: MatchResult['tier'] = score >= 80 ? 'strong' : score >= 60 ? 'good' : 'low';
  return { scholarship, score: Math.round(score), reasons, gaps, tier };
}

export function matchScholarships(
  scholarships: Scholarship[],
  answers: QuizAnswers,
  questions: QuizQuestion[]
): MatchResult[] {
  return scholarships
    .map((scholarship) => evaluateScholarship(scholarship, answers, questions))
    .sort((a, b) => b.score - a.score || a.scholarship.name.localeCompare(b.scholarship.name));
}
