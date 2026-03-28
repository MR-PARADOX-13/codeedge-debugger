'use client';

import { useState, useMemo, useCallback } from 'react';
import type { ErrorResult } from '@/lib/types';

interface QuizTabProps {
  results: ErrorResult[] | null;
  originalCode: string;
  onCopyFix: (fix: string) => void;
}

function buildCorrectedCode(original: string, results: ErrorResult[]): string {
  let corrected = original;
  for (const error of results) {
    const rawBefore = error.fix.before.split(/\s+#.*$|\s+\/\/.*$/m)[0].trim();
    const rawAfter = error.fix.after.trim();
    if (rawBefore && corrected.includes(rawBefore)) {
      corrected = corrected.replace(rawBefore, rawAfter);
    }
  }
  return corrected;
}

export function QuizTab({ results, originalCode, onCopyFix }: QuizTabProps) {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [codeCopied, setCodeCopied] = useState(false);

  const quizzes = useMemo(() => {
    if (!results) return [];
    return results.filter(r => r.quiz).map(r => ({
      quiz: r.quiz!,
      fix: r.fix,
      title: r.title,
    }));
  }, [results]);

  const correctedCode = useMemo(() => {
    if (!results || results.length === 0) return '';
    return buildCorrectedCode(originalCode, results);
  }, [originalCode, results]);

  const handleSelectOption = (index: number) => {
    if (selectedOption !== null) return;
    setSelectedOption(index);
    if (index === quizzes[currentQuestion].quiz.correctIndex) {
      setScore(prev => prev + 1);
    }
  };

  const handleNext = () => {
    if (currentQuestion < quizzes.length - 1) {
      setCurrentQuestion(prev => prev + 1);
      setSelectedOption(null);
    } else {
      setIsFinished(true);
    }
  };

  const handleRetake = () => {
    setCurrentQuestion(0);
    setSelectedOption(null);
    setScore(0);
    setIsFinished(false);
    setCodeCopied(false);
  };

  const handleCopyFullCode = useCallback(() => {
    navigator.clipboard.writeText(correctedCode).then(() => {
      setCodeCopied(true);
      setTimeout(() => setCodeCopied(false), 2000);
    });
  }, [correctedCode]);

  if (!results || results.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-center h-full rounded-xl" style={{ border: '1px dashed var(--border-subtle)' }}>
        <span className="text-[3rem] mb-4 opacity-40" aria-hidden="true">🏆</span>
        <h3 className="font-sans font-semibold text-text-primary text-base mb-2">Test Your Understanding</h3>
        <p className="font-mono text-text-muted text-[0.82rem] max-w-xs">
          Analyze some buggy code first — we will build a personalized quiz from the exact errors found.
        </p>
      </div>
    );
  }

  if (quizzes.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-center h-full">
        <span className="text-[2.5rem] mb-3" aria-hidden="true">✅</span>
        <p className="font-mono text-text-muted text-[0.85rem]">No errors, no quiz. Your code looks great!</p>
      </div>
    );
  }

  const currentItem = quizzes[currentQuestion];
  const question = currentItem.quiz;
  const percentage = Math.round((score / quizzes.length) * 100);
  const scoreColor = percentage >= 80 ? 'var(--success)' : percentage >= 50 ? 'var(--cta)' : 'var(--error)';
  const scoreLetter = percentage >= 80 ? 'A' : percentage >= 60 ? 'B' : percentage >= 40 ? 'C' : 'D';

  if (isFinished) {
    return (
      <div className="p-5 overflow-y-auto h-full">
        <div
          className="rounded-2xl p-6 mb-6 text-center"
          style={{ background: `linear-gradient(135deg, ${scoreColor}22, ${scoreColor}10)`, border: `1px solid ${scoreColor}55` }}
        >
          <div className="text-[3.5rem] mb-2">{percentage >= 80 ? '🏆' : percentage >= 50 ? '⭐' : '🔄'}</div>
          <h3 className="font-sans font-extrabold text-2xl text-text-primary mb-3">Quiz Complete!</h3>
          <div className="flex items-center justify-center gap-6">
            <div className="text-center">
              <p className="font-mono text-text-muted text-xs uppercase tracking-wider mb-1">Score</p>
              <p className="font-sans font-extrabold text-4xl" style={{ color: scoreColor }}>{score}/{quizzes.length}</p>
            </div>
            <div className="text-center">
              <p className="font-mono text-text-muted text-xs uppercase tracking-wider mb-1">Grade</p>
              <p className="font-sans font-extrabold text-4xl" style={{ color: scoreColor }}>{scoreLetter}</p>
            </div>
            <div className="text-center">
              <p className="font-mono text-text-muted text-xs uppercase tracking-wider mb-1">Accuracy</p>
              <p className="font-sans font-extrabold text-4xl" style={{ color: scoreColor }}>{percentage}%</p>
            </div>
          </div>
        </div>

        <div className="rounded-xl mb-6" style={{ background: 'var(--bg-raised)', border: '1px solid var(--border-subtle)' }}>
          <div className="flex items-center justify-between px-4 py-3 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full" style={{ background: 'var(--success)' }} />
              <h4 className="font-sans font-bold text-text-primary text-sm">Full Corrected Program</h4>
            </div>
            <button
              onClick={handleCopyFullCode}
              className="px-3 py-1.5 rounded-md font-mono text-[0.72rem] transition-colors"
              style={{
                background: codeCopied ? 'rgba(52,211,153,0.2)' : 'rgba(255,255,255,0.05)',
                color: codeCopied ? 'var(--success)' : 'var(--text-muted)',
                border: '1px solid var(--border-mid)',
              }}
            >
              {codeCopied ? '✓ Copied!' : '⎘ Copy All'}
            </button>
          </div>
          <pre className="p-4 overflow-x-auto font-mono text-[0.8rem] leading-relaxed" style={{ color: '#D4E0F0' }}>
            <code>{correctedCode}</code>
          </pre>
        </div>

        <div className="mb-6 space-y-3">
          <h4 className="font-sans font-bold text-text-muted text-xs uppercase tracking-wider mb-2">Changes Made:</h4>
          {quizzes.map((item, i) => (
            <div key={i} className="rounded-xl overflow-hidden" style={{ border: '1px solid rgba(52,211,153,0.2)' }}>
              <div className="flex items-center gap-2 px-3 py-2" style={{ background: 'rgba(52,211,153,0.08)' }}>
                <span className="font-mono text-[0.65rem] text-success font-bold">FIX {i + 1}</span>
                <span className="font-sans text-[0.8rem] text-text-secondary">{item.title}</span>
              </div>
              <div className="grid grid-cols-2" style={{ borderTop: '1px solid rgba(52,211,153,0.15)' }}>
                <div className="p-3 border-r" style={{ borderColor: 'rgba(52,211,153,0.15)' }}>
                  <p className="font-mono text-[0.62rem] mb-1 uppercase tracking-wider" style={{ color: 'var(--error)' }}>Before</p>
                  <pre className="font-mono text-[0.75rem] text-red-400 whitespace-pre-wrap leading-relaxed"><code>{item.fix.before.split('#')[0].split('//')[0].trim()}</code></pre>
                </div>
                <div className="p-3">
                  <p className="font-mono text-[0.62rem] mb-1 uppercase tracking-wider" style={{ color: 'var(--success)' }}>After</p>
                  <pre className="font-mono text-[0.75rem] text-green-400 whitespace-pre-wrap leading-relaxed"><code>{item.fix.after.trim()}</code></pre>
                </div>
              </div>
            </div>
          ))}
        </div>

        <button
          onClick={handleRetake}
          className="w-full py-3 rounded-xl font-sans font-bold text-sm transition-transform hover:scale-[1.02] focus-ring"
          style={{ background: 'var(--success)', color: '#000' }}
        >
          Retake Quiz ↺
        </button>
      </div>
    );
  }

  return (
    <div className="p-4 w-full h-full flex flex-col overflow-y-auto">
      <div
        className="flex items-center justify-between px-4 py-2.5 rounded-xl mb-4 shrink-0"
        style={{ background: 'var(--bg-raised)', border: '1px solid var(--border-subtle)' }}
      >
        <span className="font-mono text-[0.78rem] text-text-muted">
          Question <strong className="text-text-primary">{currentQuestion + 1}</strong> of {quizzes.length}
        </span>
        <div className="flex items-center gap-2">
          <span className="font-mono text-[0.78rem] text-text-muted">Score:</span>
          <span
            className="font-sans font-extrabold text-xl px-3 py-0.5 rounded-lg"
            style={{
              background: score > 0 ? 'rgba(52,211,153,0.15)' : 'rgba(255,255,255,0.05)',
              color: score > 0 ? 'var(--success)' : 'var(--text-muted)',
              border: `1px solid ${score > 0 ? 'rgba(52,211,153,0.3)' : 'var(--border-subtle)'}`,
              minWidth: '2.5rem',
              textAlign: 'center',
            }}
          >
            {score}
          </span>
        </div>
      </div>

      <div className="w-full h-1.5 rounded-full mb-5 shrink-0" style={{ background: 'rgba(255,255,255,0.07)' }}>
        <div
          className="h-1.5 rounded-full transition-all duration-500"
          style={{ width: `${(currentQuestion / quizzes.length) * 100}%`, background: 'var(--primary)' }}
        />
      </div>

      <h3 className="font-sans font-bold text-base text-text-primary mb-5 leading-relaxed shrink-0">
        {question.question}
      </h3>

      <div className="space-y-2.5 shrink-0">
        {question.options.map((option, idx) => {
          const isCorrect = idx === question.correctIndex;
          const showCorrect = selectedOption !== null && isCorrect;
          const showWrong = selectedOption !== null && selectedOption === idx && !isCorrect;
          let bg = 'rgba(255,255,255,0.03)';
          let border = 'rgba(255,255,255,0.1)';
          let color = 'var(--text-secondary)';
          if (showCorrect) { bg = 'rgba(52,211,153,0.15)'; border = 'var(--success)'; color = 'var(--text-primary)'; }
          else if (showWrong) { bg = 'rgba(239,68,68,0.15)'; border = 'var(--error)'; color = 'var(--text-primary)'; }
          else if (selectedOption !== null) { color = 'var(--text-muted)'; }

          return (
            <button
              key={idx}
              onClick={() => handleSelectOption(idx)}
              disabled={selectedOption !== null}
              className="w-full text-left p-3.5 rounded-xl transition-all duration-200 flex items-center gap-3 hover:bg-white/5 focus-ring"
              style={{ background: bg, border: `1px solid ${border}`, color }}
            >
              <div
                className="w-6 h-6 rounded-full flex items-center justify-center shrink-0 font-mono text-[0.68rem]"
                style={{
                  borderWidth: '1px', borderStyle: 'solid', borderColor: border,
                  background: showCorrect ? 'var(--success)' : showWrong ? 'var(--error)' : 'transparent',
                  color: (showCorrect || showWrong) ? '#000' : 'inherit',
                }}
              >
                {String.fromCharCode(65 + idx)}
              </div>
              <span className="font-sans text-[0.88rem] leading-snug">{option}</span>
            </button>
          );
        })}
      </div>

      {selectedOption !== null && (
        <div className="mt-4 shrink-0">
          <div className="p-3.5 rounded-xl mb-4" style={{ background: 'rgba(59,158,255,0.1)', border: '1px solid rgba(59,158,255,0.2)' }}>
            <p className="font-mono text-[0.78rem] text-text-primary leading-relaxed">
              <strong className="text-primary mr-1.5 uppercase tracking-wide text-[0.68rem]">Explanation:</strong>
              {question.explanation}
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleNext}
              className="flex-1 py-3 rounded-xl font-sans font-bold text-[0.85rem] bg-primary text-black transition-transform hover:scale-[1.02] focus-ring"
            >
              {currentQuestion < quizzes.length - 1 ? 'Next Question →' : 'See Results & Corrected Code'}
            </button>
            <button
              onClick={() => onCopyFix(currentItem.fix.after)}
              className="px-4 py-3 rounded-xl font-sans font-semibold text-[0.82rem] transition-colors hover:bg-white/5 focus-ring"
              style={{ border: '1px solid var(--border-mid)', color: 'var(--text-secondary)' }}
            >
              Copy Fix
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
