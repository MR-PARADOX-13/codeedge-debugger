// DebugIQ — DebugTool Component — Main debugging interface combining input and results
'use client';

import { useCallback } from 'react';
import { ScrollReveal } from '../ScrollReveal';
import { useToast } from '../ToastProvider';
import { useDebugAnalysis } from '@/hooks/useDebugAnalysis';
import { HOOK_STATS } from '@/lib/constants';
import { CodeInput } from './CodeInput';
import { ResultsPanel } from './ResultsPanel';
import { getLanguageDisplayName } from '@/lib/languageDetector';
import { MOCK_CODE } from '@/lib/mockData';

export function DebugTool() {
  const toast = useToast();
  const {
    status,
    language,
    code,
    results,
    activeTab,
    isShaking,
    setCode,
    setActiveTab,
    analyze,
    clear,
  } = useDebugAnalysis();

  const handleAnalyze = useCallback(async () => {
    if (!code.trim()) {
      toast.addToast('warning', 'Paste some code first!');
      return;
    }
    
    const success = await analyze();
    if (success) {
      const errorCount = results?.length ?? 0;
      if (errorCount === 0) {
        toast.addToast('success', `No issues found in your ${getLanguageDisplayName(language)} code!`);
      } else {
        toast.addToast('info', `Found ${errorCount} potential ${errorCount === 1 ? 'issue' : 'issues'} to review`);
      }
    }
  }, [code, analyze, toast, results?.length, language]);

  const handleClear = useCallback(() => {
    clear();
    toast.addToast('info', 'Cleared');
  }, [clear, toast]);

  const handleCopyFix = useCallback((fix: string) => {
    navigator.clipboard.writeText(fix).then(() => {
      toast.addToast('success', 'Fix copied!');
    }).catch(() => {
      toast.addToast('error', 'Failed to copy');
    });
  }, [toast]);

  const loadExample = useCallback((lang: 'python' | 'java' | 'c') => {
    setCode(MOCK_CODE[lang]);
    toast.addToast('info', `Loaded ${lang.charAt(0).toUpperCase() + lang.slice(1)} example with bugs`);
  }, [setCode, toast]);

  const errorCount = results?.length ?? 0;

  return (
    <section id="try-it" className="py-20 px-6">
      <ScrollReveal>
        <div className="max-w-[1200px] mx-auto">
          {/* Section heading */}
          <div className="text-center mb-8">
            <h2 className="font-sans font-extrabold text-[clamp(1.6rem,3vw,2.2rem)] tracking-[-0.03em] text-text-primary">
              Debug Your Code
            </h2>
            <p className="font-mono text-text-muted text-[0.875rem] mt-2">
              Paste your code &rarr; Language auto-detected &rarr; All possible errors explained
            </p>
            <div
              className="mx-auto mt-4 w-20 h-[3px] rounded-full"
              style={{ background: 'var(--brand-gradient)' }}
              aria-hidden="true"
            />
          </div>

          {/* Psychology hook bar */}
          <div
            className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 px-5 py-3 rounded-[10px] mb-4"
            style={{
              background: 'var(--bg-raised)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            {HOOK_STATS.map((stat, index) => (
              <div key={stat} className="flex items-center gap-4">
                {index > 0 && (
                  <span className="hidden sm:inline text-border-mid">|</span>
                )}
                <span className="font-sans font-semibold text-[0.8rem] text-primary">
                  {stat}
                </span>
              </div>
            ))}
          </div>

          {/* Example code buttons */}
          <div
            className="flex flex-wrap items-center justify-center gap-3 px-5 py-3 rounded-[10px] mb-8"
            style={{
              background: 'rgba(59,158,255,0.05)',
              border: '1px solid rgba(59,158,255,0.2)',
            }}
          >
            <span className="font-mono text-text-muted text-xs">Try an example:</span>
            <button
              onClick={() => loadExample('python')}
              className="px-3 py-1.5 rounded-lg font-mono text-xs transition-all hover:scale-105"
              style={{
                background: 'var(--bg-raised)',
                border: '1px solid var(--border-mid)',
                color: 'var(--text-secondary)',
              }}
            >
              Python
            </button>
            <button
              onClick={() => loadExample('java')}
              className="px-3 py-1.5 rounded-lg font-mono text-xs transition-all hover:scale-105"
              style={{
                background: 'var(--bg-raised)',
                border: '1px solid var(--border-mid)',
                color: 'var(--text-secondary)',
              }}
            >
              Java
            </button>
            <button
              onClick={() => loadExample('c')}
              className="px-3 py-1.5 rounded-lg font-mono text-xs transition-all hover:scale-105"
              style={{
                background: 'var(--bg-raised)',
                border: '1px solid var(--border-mid)',
                color: 'var(--text-secondary)',
              }}
            >
              C
            </button>
          </div>

          {/* Two-column layout */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left: Code Input */}
            <CodeInput
              code={code}
              language={language}
              isLoading={status === 'loading'}
              isShaking={isShaking}
              onCodeChange={setCode}
              onAnalyze={handleAnalyze}
              onClear={handleClear}
              errorCount={errorCount}
            />

            {/* Right: Results */}
            <ResultsPanel
              status={status}
              language={language}
              results={results}
              activeTab={activeTab}
              onTabChange={setActiveTab}
              onCopyFix={handleCopyFix}
              originalCode={code}
            />
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
}

export default DebugTool;
