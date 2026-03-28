// DebugIQ — ResultsPanel Component — Results display with tabs and states
'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Language, AnalysisStatus, ResultTab, ErrorResult, AnalysisResult } from '@/lib/types';
import { RESULT_TABS } from '@/lib/constants';
import { MOCK_WHY_CONTENT, LEARN_MORE_RESOURCES } from '@/lib/mockData';
import { ErrorCard } from './ErrorCard';
import { QuizTab } from './QuizTab';
import { TryAgainPanel } from './TryAgainPanel';

interface ResultsPanelProps {
  status: AnalysisStatus;
  language: Language;
  results: AnalysisResult | null;
  activeTab: ResultTab;
  onTabChange: (tab: ResultTab) => void;
  onCopyFix: (fix: string) => void;
  onApplyFix: (errorId: string) => void;
  onApplyAllFixes: () => void;
  originalCode: string;
}

export function ResultsPanel({
  status,
  language,
  results,
  activeTab,
  onTabChange,
  onCopyFix,
  onApplyFix,
  onApplyAllFixes,
  originalCode,
}: ResultsPanelProps) {
  const [tryAgainCompleted, setTryAgainCompleted] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  // Scroll into view when results arrive
  useEffect(() => {
    if (status === 'results' && panelRef.current) {
      panelRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [status]);

  // Reset try again state when results change
  useEffect(() => {
    setTryAgainCompleted(false);
  }, [results]);

  const errorCount = results?.code_errors.length ?? 0;
  const whyContent = MOCK_WHY_CONTENT[language];


  return (
    <div ref={panelRef} className="card-rainbow flex flex-col h-full min-h-[400px]" aria-live="polite">
      <AnimatePresence mode="wait">
        {/* Empty state */}
        {status === 'idle' && (
          <motion.div
            key="empty"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="flex-1 flex flex-col p-6 overflow-y-auto"
          >
            <div className="mb-6">
              <span className="inline-block px-3 py-1 rounded-full bg-primary-dim border border-primary/20 text-primary font-mono text-[0.7rem] uppercase tracking-wider mb-4">
                Quick Start Guide
              </span>
              <h3 className="font-sans font-extrabold text-xl text-text-primary mb-2">
                Ready to debug like a pro?
              </h3>
              <p className="font-mono text-text-muted text-[0.875rem]">
                Follow these 3 simple steps to squash bugs instantly:
              </p>
            </div>

            <div className="space-y-4">
              {[
                { step: '01', title: 'Paste Your Code', body: 'Paste your Python, Java, or C code into the editor on the left.', icon: '📋' },
                { step: '02', title: 'Find All Errors', body: 'Click "Find All Errors" to start our deep analyzer.', icon: '🔍' },
                { step: '03', title: 'Apply One-Click Fixes', body: 'Review the explanations and use "Fix It" to update your code automatically.', icon: '⚡' },
              ].map((item) => (
                <div 
                  key={item.step} 
                  className="flex gap-4 p-4 rounded-xl border border-border-subtle bg-bg-raised/50"
                >
                  <span className="flex items-center justify-center w-10 h-10 rounded-lg bg-bg-raised text-xl" aria-hidden="true">
                    {item.icon}
                  </span>
                  <div>
                    <h4 className="font-sans font-bold text-[0.9rem] text-text-primary">
                      <span className="text-primary mr-2 opacity-50">{item.step}</span>
                      {item.title}
                    </h4>
                    <p className="font-mono text-[0.78rem] text-text-muted mt-1 leading-relaxed">
                      {item.body}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Loading state */}
        {status === 'loading' && (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex-1 flex flex-col items-center justify-center p-5"
          >
            {/* Pulsing dots */}
            <div className="flex gap-2 mb-4">
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className="w-3 h-3 rounded-full bg-primary animate-pulse-dot"
                  style={{ animationDelay: `${i * 200}ms` }}
                  aria-hidden="true"
                />
              ))}
            </div>
            <p className="font-sans font-semibold text-text-muted mb-6">
              Analyzing your code...
            </p>
            
            {/* Skeleton cards */}
            <div className="w-full max-w-sm space-y-3">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-[72px] rounded-[10px] animate-shimmer"
                  style={{
                    background: 'var(--bg-raised)',
                    backgroundImage: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.04), transparent)',
                    backgroundSize: '200% 100%',
                  }}
                />
              ))}
            </div>
          </motion.div>
        )}

        {/* Results state */}
        {status === 'results' && results && (
          <motion.div
            key="results"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col h-full"
          >
            {/* Summary bar */}
            <div
              className="flex items-center justify-between mx-4 mt-4 px-4 py-2.5 rounded-[9px]"
              style={{
                background: errorCount > 0 ? 'var(--error-dim)' : 'rgba(16,185,129,0.1)',
                border: errorCount > 0 ? '1px solid var(--error-border)' : '1px solid rgba(16,185,129,0.3)',
              }}
            >
              <div className="flex items-center gap-3">
                <span className={`font-sans font-bold text-[0.9rem] ${errorCount > 0 ? 'text-error' : 'text-success'}`}>
                  {errorCount > 0 ? (
                    <>
                      <span aria-hidden="true">&#x26A0; </span>
                      {errorCount} potential issue{errorCount !== 1 ? 's' : ''}
                    </>
                  ) : (
                    <>
                      <span aria-hidden="true">&#x2714; </span>
                      Perfect Code!
                    </>
                  )}
                </span>
                
                {errorCount > 1 && (
                  <button
                    onClick={onApplyAllFixes}
                    className="px-2 py-0.5 rounded bg-cta text-black font-sans font-bold text-[0.7rem] uppercase tracking-wide transition-transform hover:scale-105 active:scale-95"
                    title="Apply all safe fixes at once"
                  >
                    Fix All Issues
                  </button>
                )}
              </div>
              
              <span
                className="px-2.5 py-1 rounded-md font-mono text-[0.75rem] text-text-secondary capitalize"
                style={{
                  background: 'var(--bg-raised)',
                  border: '1px solid var(--border-mid)',
                }}
              >
                {language}
              </span>
            </div>

            {/* Tab bar */}
            <div
              className="relative flex border-b border-border-subtle mx-4 mt-4"
              role="tablist"
              aria-label="Result sections"
            >
              {RESULT_TABS.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => onTabChange(tab.id as ResultTab)}
                    className={`relative px-4 py-3 font-sans text-[0.875rem] transition-colors focus-ring ${
                      isActive
                        ? 'font-bold text-text-primary'
                        : 'font-semibold text-text-muted hover:text-text-secondary'
                    }`}
                    role="tab"
                    aria-selected={isActive}
                    aria-controls={`panel-${tab.id}`}
                  >
                    <span aria-hidden="true">{tab.icon} </span>
                    {tab.label}
                    {tab.id === 'quickfix' && errorCount > 0 && (
                      <span
                        className="ml-1.5 px-1.5 py-0.5 rounded-full font-mono text-[0.6rem] text-white align-middle"
                        style={{ background: 'var(--error)' }}
                      >
                        {errorCount}
                      </span>
                    )}
                    {tab.id === 'tryagain' && errorCount > 0 && !tryAgainCompleted && (
                      <span
                        className="ml-1.5 px-1.5 py-0.5 rounded-full font-mono text-[0.6rem] text-black align-middle animate-pulse"
                        style={{ background: 'var(--cta)' }}
                      >
                        FIX IT
                      </span>
                    )}
                    {tab.id === 'tryagain' && tryAgainCompleted && (
                      <span
                        className="ml-1.5 px-1.5 py-0.5 rounded-full font-mono text-[0.6rem] text-white align-middle"
                        style={{ background: 'var(--success)' }}
                      >
                        DONE
                      </span>
                    )}
                    
                    {/* Sliding underline */}
                    {isActive && (
                      <motion.div
                        layoutId="tab-underline"
                        className="absolute bottom-0 left-4 right-4 h-0.5 rounded-full bg-primary"
                        transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Tab content */}
            <div className="flex-1 overflow-y-auto p-4">
              {/* Quick Fix Tab */}
              {activeTab === 'quickfix' && results && (
                <div id="panel-quickfix" role="tabpanel">
                  {/* Status BAR with Red Cross if errors exist */}
                  {(results.code_errors.length > 0 || results.keywordReport.total_keyword_errors > 0) && (
                    <div className="mb-4 flex items-center gap-3 p-3 rounded-lg bg-error/10 border border-error/20">
                      <span className="text-error text-xl font-bold">✗</span>
                      <span className="text-error font-sans font-bold text-sm uppercase tracking-wider">
                        Issues Detected — Requires Attention
                      </span>
                    </div>
                  )}

                  {/* Visual Keyword Report */}
                  <div className="mb-6 p-4 rounded-lg bg-black/40 border border-border-subtle overflow-x-auto font-mono text-[0.75rem]">
                    <div className="text-primary-dim mb-2 uppercase tracking-widest font-bold">KEYWORD SCAN REPORT</div>
                    <div className="text-text-muted mb-2">-------------------</div>
                    <div className="space-y-1">
                      {results.keywordReport.keyword_issues.length === 0 ? (
                        <div className="text-success">✓ All keywords correctly used</div>
                      ) : (
                        results.keywordReport.keyword_issues.map((issue, idx) => (
                          <div key={idx} className="text-error flex gap-2">
                             <span className="font-bold">✗</span>
                             <span>{issue.wrong_word} — {issue.problem_type.toUpperCase()} → should be: {issue.should_be} ({issue.line})</span>
                          </div>
                        ))
                      )}
                    </div>
                    <div className="text-text-muted mt-2 mb-2">-------------------</div>
                  <div className="text-text-secondary">Total keywords scanned: {results.keywordReport.total_keywords_scanned}</div>
                    <div className="text-success">Keywords correct: {results.keywordReport.total_keywords_scanned - results.keywordReport.total_keyword_errors}</div>
                    <div className="text-error">Keywords with errors: {results.keywordReport.total_keyword_errors}</div>
                  </div>

                  {results.code_errors.length === 0 && results.keywordReport.total_keyword_errors === 0 ? (
                    <div
                      className="text-center p-8 rounded-xl"
                      style={{ border: '1px solid rgba(52,211,153,0.3)', background: 'rgba(52,211,153,0.05)' }}
                    >
                      <div className="text-4xl mb-4">✨</div>
                      <h3 className="font-sans font-bold text-success mb-2 text-lg">No issues detected!</h3>
                      <p className="text-text-muted text-sm max-w-[280px] mx-auto leading-relaxed">
                        Your code passed our analysis. Keep up the good work!
                      </p>
                    </div>
                  ) : (
                    results.code_errors.map((error) => (
                      <ErrorCard 
                        key={error.id} 
                        error={error} 
                        onCopyFix={onCopyFix} 
                        onApplyFix={onApplyFix}
                      />
                    ))
                  )}
                </div>
              )}

              {/* Why It Broke Tab */}
              {activeTab === 'why' && (
                <div id="panel-why" role="tabpanel" className="space-y-4">
                  {whyContent.concepts.map((concept, i) => (
                    <div
                      key={i}
                      className="rounded-[10px] p-5"
                      style={{
                        background: 'var(--bg-raised)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    >
                      <h4
                        className="font-sans font-bold text-base mb-3"
                        style={{ color: concept.titleColor }}
                      >
                        {concept.title}
                      </h4>
                      <p className="font-mono text-text-secondary text-[0.875rem] leading-[1.85]">
                        {concept.body}
                      </p>
                    </div>
                  ))}

                  {/* Mental model card */}
                  <div
                    className="rounded-[10px] p-4"
                    style={{
                      border: '1px solid rgba(52,211,153,0.25)',
                      background: 'rgba(52,211,153,0.05)',
                    }}
                  >
                    <span className="block font-sans font-semibold text-success text-[0.72rem] tracking-[0.1em] uppercase mb-2">
                      <span aria-hidden="true">🧠 </span>
                      MENTAL MODEL
                    </span>
                    <p className="font-mono italic text-text-secondary text-[0.875rem]">
                      {whyContent.mentalModel}
                    </p>
                  </div>
                </div>
              )}

              {/* Try Again Tab */}
              {activeTab === 'tryagain' && (
                <div id="panel-tryagain" role="tabpanel" className="relative h-full -m-4">
                  <TryAgainPanel
                    errors={results.code_errors}
                    originalCode={originalCode}
                    onSuccess={() => {
                      setTryAgainCompleted(true);
                    }}
                  />
                </div>
              )}

              {/* Learn More Tab */}
              {activeTab === 'learn' && (
                <div id="panel-learn" role="tabpanel" className="space-y-3">
                  {LEARN_MORE_RESOURCES.map((resource) => (
                    <div
                      key={resource.title}
                      className="flex items-start gap-3.5 p-4 rounded-[10px] transition-all duration-200 cursor-pointer hover:border-primary hover:bg-primary-dim hover:translate-x-1"
                      style={{
                        border: '1px solid var(--border-subtle)',
                        background: 'var(--bg-raised)',
                      }}
                    >
                      <span
                        className="flex items-center justify-center w-[38px] h-[38px] rounded-lg text-xl shrink-0"
                        style={{
                          background: 'rgba(255,255,255,0.04)',
                          boxShadow: `0 0 10px ${resource.iconGlow}`,
                        }}
                        aria-hidden="true"
                      >
                        {resource.icon}
                      </span>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-sans font-semibold text-text-primary text-[0.9rem] mb-1">
                          {resource.title}
                        </h4>
                        <p className="font-mono text-text-muted text-[0.8rem] mb-2">
                          {resource.description}
                        </p>
                        <span
                          className="inline-block px-2 py-0.5 rounded-md font-mono text-[0.7rem]"
                          style={{
                            background: 'rgba(255,255,255,0.05)',
                            color: 'var(--text-muted)',
                          }}
                        >
                          {resource.tag}
                        </span>
                      </div>
                    </div>
                  ))}

                  {/* Quiz trigger button */}
                  <button
                    onClick={() => onTabChange('quiz')}
                    className="w-full mt-2 px-5 py-2.5 rounded-lg font-sans font-semibold text-[0.875rem] text-primary transition-all duration-200 hover:bg-primary-dim focus-ring"
                    style={{ border: '1px solid var(--primary)' }}
                  >
                    <span aria-hidden="true">🎯 </span>
                    Test Your Understanding →
                  </button>
                </div>
              )}

              {/* Quiz Tab */}
              {activeTab === 'quiz' && (
                <div id="panel-quiz" role="tabpanel" className="relative h-full overflow-y-auto -m-4">
                  <QuizTab results={results.code_errors} originalCode={originalCode} onCopyFix={onCopyFix} />
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default ResultsPanel;
