// DebugIQ — ResultsPanel Component — Results display with tabs and states
'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Language, AnalysisStatus, ResultTab, ErrorResult } from '@/lib/types';
import { RESULT_TABS } from '@/lib/constants';
import { MOCK_WHY_CONTENT, LEARN_MORE_RESOURCES } from '@/lib/mockData';
import { ErrorCard } from './ErrorCard';
import { QuizModal } from './QuizModal';
import { TryAgainPanel } from './TryAgainPanel';

interface ResultsPanelProps {
  status: AnalysisStatus;
  language: Language;
  results: ErrorResult[] | null;
  activeTab: ResultTab;
  onTabChange: (tab: ResultTab) => void;
  onCopyFix: (fix: string) => void;
  originalCode: string;
}

export function ResultsPanel({
  status,
  language,
  results,
  activeTab,
  onTabChange,
  onCopyFix,
  originalCode,
}: ResultsPanelProps) {
  const [isQuizOpen, setIsQuizOpen] = useState(false);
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

  const errorCount = results?.length ?? 0;
  const whyContent = MOCK_WHY_CONTENT[language];
  const firstQuiz = results?.[0]?.quiz;

  return (
    <div ref={panelRef} className="card-rainbow flex flex-col h-full min-h-[400px]" aria-live="polite">
      <AnimatePresence mode="wait">
        {/* Empty state */}
        {status === 'idle' && (
          <motion.div
            key="empty"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex-1 flex items-center justify-center p-5"
          >
            <div
              className="text-center p-12 rounded-xl w-full"
              style={{ border: '2px dashed var(--border-subtle)' }}
            >
              <span className="block text-[3rem] opacity-25 mb-4" aria-hidden="true">🔍</span>
              <p className="font-sans font-semibold text-text-secondary text-base mb-2">
                Your analysis will appear here
              </p>
              <p className="font-mono text-text-muted text-[0.8rem]">
                Paste code → click Analyze
              </p>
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
                background: errorCount > 0 ? 'var(--error-dim)' : 'rgba(52,211,153,0.1)',
                border: errorCount > 0 ? '1px solid var(--error-border)' : '1px solid rgba(52,211,153,0.3)',
              }}
            >
              <span className={`font-sans font-bold text-[0.9rem] ${errorCount > 0 ? 'text-error' : 'text-success'}`}>
                {errorCount > 0 ? (
                  <>
                    <span aria-hidden="true">&#x26A0; </span>
                    {errorCount} potential issue{errorCount !== 1 ? 's' : ''} found
                  </>
                ) : (
                  <>
                    <span aria-hidden="true">&#x2714; </span>
                    No issues detected - code looks good!
                  </>
                )}
              </span>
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
              {activeTab === 'quickfix' && (
                <div id="panel-quickfix" role="tabpanel">
                  {results.length === 0 ? (
                    <div
                      className="text-center p-8 rounded-xl"
                      style={{ border: '1px solid rgba(52,211,153,0.3)', background: 'rgba(52,211,153,0.05)' }}
                    >
                      <span className="block text-[2.5rem] mb-4" aria-hidden="true">&#x2705;</span>
                      <p className="font-sans font-semibold text-success text-base mb-2">
                        No issues detected!
                      </p>
                      <p className="font-mono text-text-muted text-[0.8rem]">
                        Your code passed our analysis. Keep up the good work!
                      </p>
                    </div>
                  ) : (
                    results.map((error) => (
                      <ErrorCard key={error.id} error={error} onCopyFix={onCopyFix} />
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
                    errors={results}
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
                    onClick={() => setIsQuizOpen(true)}
                    className="w-full mt-2 px-5 py-2.5 rounded-lg font-sans font-semibold text-[0.875rem] text-primary transition-all duration-200 hover:bg-primary-dim focus-ring"
                    style={{ border: '1px solid var(--primary)' }}
                  >
                    <span aria-hidden="true">🎯 </span>
                    Test Your Understanding →
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Quiz Modal */}
      {firstQuiz && (
        <QuizModal
          quiz={firstQuiz}
          isOpen={isQuizOpen}
          onClose={() => setIsQuizOpen(false)}
          onCorrect={() => {
            // Could track streak here
          }}
        />
      )}
    </div>
  );
}

export default ResultsPanel;
