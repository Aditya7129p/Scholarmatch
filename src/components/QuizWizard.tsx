'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle, ArrowLeft, ArrowRight, Check, CheckCircle2, RotateCcw, Sparkles,
} from 'lucide-react';
import { CUSTOM_INCOME_VALUE, QUIZ_QUESTIONS, formatINR } from '@/lib/constants';
import { matchScholarships } from '@/lib/matching';
import { fetchActiveScholarships, fetchQuizQuestions } from '@/lib/supabase';
import type { MatchResult, QuizAnswers, QuizQuestion, Scholarship } from '@/lib/types';

const STORAGE_KEY = 'scholarmatch.quiz.answers.v1';

function loadAnswers(): QuizAnswers {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as QuizAnswers) : {};
  } catch {
    return {};
  }
}

export default function QuizWizard() {
  const [questions, setQuestions] = useState<QuizQuestion[]>(QUIZ_QUESTIONS);
  const [scholarships, setScholarships] = useState<Scholarship[]>([]);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<QuizAnswers>({});
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [results, setResults] = useState<MatchResult[]>([]);
  const [showLow, setShowLow] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([fetchQuizQuestions(), fetchActiveScholarships()])
      .then(([quiz, schemes]) => {
        if (!active) return;
        if (quiz.length) setQuestions(quiz);
        setScholarships(schemes);
        const saved = loadAnswers();
        setAnswers(saved);
        if (Object.keys(saved).length) {
          const next = quiz.findIndex((question) => !saved[question.key]);
          setStep(next === -1 ? 0 : next);
        }
      })
      .catch((err: Error) => active && setError(err.message))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, []);

  const question = questions[step];
  const selected = question ? answers[question.key] : undefined;

  const { strong, good, low } = useMemo(() => ({
    strong: results.filter((r) => r.tier === 'strong'),
    good: results.filter((r) => r.tier === 'good'),
    low: results.filter((r) => r.tier === 'low'),
  }), [results]);

  function choose(value: string) {
    setAnswers((prev) => {
      const next = { ...prev, [question.key]: value };
      try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch { /* storage disabled */ }
      return next;
    });
  }

  function setCustomIncome(value: string) {
    setAnswers((prev) => {
      const next = { ...prev, customIncome: value === '' ? undefined : Number(value) };
      try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch { /* storage disabled */ }
      return next;
    });
  }

  function next() {
    if (!selected) return;
    if (question.key === 'income' && selected === CUSTOM_INCOME_VALUE && !answers.customIncome) return;
    if (step < questions.length - 1) {
      setStep((value) => value + 1);
    } else {
      setResults(matchScholarships(scholarships, answers, questions));
      setSubmitted(true);
    }
  }

  function startOver() {
    setAnswers({});
    setStep(0);
    setSubmitted(false);
    setResults([]);
    setShowLow(false);
    try { window.localStorage.removeItem(STORAGE_KEY); } catch { /* storage disabled */ }
  }

  if (loading) {
    return <main className="container section"><div className="loading-box"><span className="spinner dark" /> Preparing your quiz...</div></main>;
  }

  if (error) {
    return <main className="container section"><div className="empty-state card"><h3>Could not load the quiz</h3><p>{error}</p></div></main>;
  }

  if (submitted) {
    return (
      <main className="container quiz-layout">
        <aside className="quiz-aside">
          <span className="section-kicker">Your shortlist</span>
          <h2>{strong.length + good.length} scheme{strong.length + good.length === 1 ? '' : 's'} worth exploring</h2>
          <p>Based on your {questions.length} answers, from {scholarships.length} live schemes in the catalogue.</p>
          <div className="quiz-progress-list">
            {questions.map((item, index) => (
              <div className="quiz-progress-item done" key={item.id}>
                <span className="quiz-progress-dot"><Check size={12} /></span>
                <span>{item.title.length > 28 ? `${item.title.slice(0, 28)}...` : item.title}</span>
                <span style={{ fontSize: 11, color: 'var(--muted)' }}>{String(answers[item.key] ?? '')}</span>
                <span style={{ display: 'none' }}>{index}</span>
              </div>
            ))}
          </div>
          <div className="privacy-strip" style={{ marginTop: 24, padding: 16, display: 'block' }}>
            <p style={{ fontSize: 13 }}>Your answers are saved only in this browser so you can continue later. Clear them any time with Start again.</p>
          </div>
        </aside>

        <section className="quiz-main card">
          <div className="results-head">
            <span className="section-kicker"><Sparkles size={14} /> Your results</span>
            <h1 className="results-title">Ranked by fit for you</h1>
            <p className="results-sub">Always confirm the final rules on the official portal before applying. Deadlines and income limits can change.</p>
          </div>

          {[...strong, ...good].map((result) => <MatchCard key={result.scholarship.id} result={result} />)}

          {strong.length + good.length === 0 && (
            <div className="empty-state">
              <h3>No close matches right now</h3>
              <p>Try reviewing your answers, or browse the full catalogue for schemes with relaxed criteria.</p>
              <Link href="/scholarships" className="btn btn-outline" style={{ marginTop: 16 }}>Browse all schemes</Link>
            </div>
          )}

          {low.length > 0 && (
            <div style={{ marginTop: 24 }}>
              <button className="link-button" onClick={() => setShowLow((value) => !value)}>
                {showLow ? 'Hide' : 'Show'} {low.length} scheme{low.length === 1 ? '' : 's'} with possible gaps
              </button>
              {showLow && <div style={{ marginTop: 14 }}>{low.map((result) => <MatchCard key={result.scholarship.id} result={result} />)}</div>}
            </div>
          )}

          <div className="quiz-controls" style={{ marginTop: 30 }}>
            <button className="btn btn-outline" onClick={startOver}><RotateCcw size={15} /> Start again</button>
            <span className="spacer" />
            <Link href="/scholarships" className="scheme-link">Browse all schemes <ArrowRight size={15} /></Link>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="container quiz-layout">
      <aside className="quiz-aside">
        <span className="section-kicker">Free discovery tool</span>
        <h2>Know your options in a minute</h2>
        <p>{questions.length} simple questions. No account, no phone number. Your answers are saved only on this device.</p>
        <div className="quiz-progress-list">
          {questions.map((item, index) => {
            const done = Boolean(answers[item.key]);
            const current = index === step;
            return (
              <div key={item.id} className={`quiz-progress-item ${done ? 'done' : ''} ${current ? 'current' : ''}`}>
                <span className="quiz-progress-dot">{done ? <Check size={12} /> : index + 1}</span>
                <span>{item.title.length > 28 ? `${item.title.slice(0, 28)}...` : item.title}</span>
              </div>
            );
          })}
        </div>
        <div className="privacy-strip" style={{ marginTop: 24, padding: 16, display: 'block' }}>
          <p style={{ fontSize: 13 }}>Matching happens in your browser. Your answers stay in this browser and are never uploaded.</p>
        </div>
      </aside>

      <section className="quiz-main card">
        <div className="progress-track"><div className="progress-fill" style={{ width: `${((step + 1) / questions.length) * 100}%` }} /></div>
        <span className="quiz-count">Question {step + 1} of {questions.length}</span>
        <h1 className="quiz-question">{question.title}</h1>
        <p className="quiz-sub">{question.subtitle}</p>

        {question.key === 'category' && (
          <div className="category-note">
            <AlertTriangle size={15} />
            <span>Your answer does not change what you can see — it only hides irrelevant documents. For example, General students will not be asked for a caste certificate.</span>
          </div>
        )}

        <div className="option-list" role="radiogroup" aria-label={question.title}>
          {question.options.map((option) => {
            const isSelected = selected === option.value;
            return (
              <button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={isSelected}
                className={`option ${isSelected ? 'selected' : ''}`}
                onClick={() => choose(option.value)}
              >
                <span className="option-radio" />
                <span>
                  <span className="option-text">{option.label}</span>
                  {option.hint && <span className="option-hint">{option.hint}</span>}
                </span>
              </button>
            );
          })}
        </div>

        {question.key === 'income' && selected === CUSTOM_INCOME_VALUE && (
          <div className="custom-income">
            <span>Rs</span>
            <input
              type="number"
              min="0"
              step="1000"
              placeholder="Enter your exact annual family income"
              value={answers.customIncome ?? ''}
              onChange={(event) => setCustomIncome(event.target.value)}
              aria-label="Exact annual family income"
            />
            <span>per year</span>
          </div>
        )}

        <div className="quiz-controls">
          <button
            className="link-button"
            onClick={() => setStep((value) => Math.max(0, value - 1))}
            disabled={step === 0}
            style={{ visibility: step === 0 ? 'hidden' : 'visible' }}
          >
            <ArrowLeft size={15} style={{ verticalAlign: -3, marginRight: 5 }} /> Back
          </button>
          <span className="spacer" />
          <button
            className="btn btn-primary"
            onClick={next}
            disabled={!selected || (question.key === 'income' && selected === CUSTOM_INCOME_VALUE && !answers.customIncome)}
          >
            {step === questions.length - 1 ? 'Show my matches' : 'Next'} <ArrowRight size={16} />
          </button>
        </div>
      </section>
    </main>
  );
}

function MatchCard({ result }: { result: MatchResult }) {
  const { scholarship, score, reasons, gaps, tier } = result;
  const stateLabel = scholarship.states.length === 0 ? 'All India' : scholarship.states.join(', ');

  return (
    <article className="card match-card">
      <div className="match-top">
        <div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
            <span className={`badge ${tier === 'strong' ? '' : 'badge-warning'}`}>
              {tier === 'strong' ? 'Strong match' : tier === 'good' ? 'Good match' : 'Check eligibility'}
            </span>
            <span className="badge badge-muted">{scholarship.level}</span>
            {scholarship.registration_deadline && <span className="badge badge-critical">Deadline: {scholarship.registration_deadline}</span>}
          </div>
          <h3 className="scheme-title">{scholarship.name}</h3>
          <p className="scheme-provider">{scholarship.provider}</p>
        </div>
        <div className="match-score">
          <div className="match-score-value">{score}</div>
          <div className="match-score-label">fit score</div>
        </div>
      </div>

      <div className="scheme-award" style={{ marginTop: 16, fontSize: 17 }}>{scholarship.award}</div>
      <div style={{ fontSize: 13, color: 'var(--muted)' }}>
        {scholarship.course_levels.join(' / ')} &middot; {stateLabel} &middot; {scholarship.application_window}
      </div>

      <div className="match-reasons">
        {reasons.slice(0, 4).map((reason) => <span className="reason" key={reason}><CheckCircle2 size={12} /> {reason}</span>)}
        {gaps.map((gap) => <span className="gap" key={gap}>{gap}</span>)}
      </div>

      {scholarship.warnings.length > 0 && (
        <div style={{ marginTop: 14, fontSize: 13, color: 'var(--warn)', display: 'flex', gap: 8, alignItems: 'center' }}>
          <AlertTriangle size={15} /> Pre-check: {scholarship.warnings[0].title}
        </div>
      )}

      <div className="scheme-footer" style={{ marginTop: 18 }}>
        <span style={{ fontSize: 12, color: 'var(--muted)' }}>
          {scholarship.required_documents.length} documents &middot; {incomeMaxLabel(scholarship.income_max)}
        </span>
        <Link href={`/scholarships/${scholarship.id}`} className="scheme-link">View full checklist <ArrowRight size={15} /></Link>
      </div>
    </article>
  );
}

function incomeMaxLabel(max: number | string | null): string {
  return max == null ? 'No income limit' : `Income up to ${formatINR(max)}`;
}
