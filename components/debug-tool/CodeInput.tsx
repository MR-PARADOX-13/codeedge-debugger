// DebugIQ — CodeInput Component — Code editor with line numbers and auto language detection
'use client';

import { useMemo, useCallback } from 'react';
import type { Language } from '@/lib/types';
import { getLanguageDisplayName, getLanguageIcon } from '@/lib/languageDetector';

interface CodeInputProps {
  code: string;
  language: Language;
  isLoading: boolean;
  isShaking: boolean;
  onCodeChange: (code: string) => void;
  onAnalyze: () => void;
  onClear: () => void;
  onFormat: () => void;
  errorCount: number;
}

export function CodeInput({
  code,
  language,
  isLoading,
  isShaking,
  onCodeChange,
  onAnalyze,
  onClear,
  onFormat,
  errorCount,
}: CodeInputProps) {
  // Calculate line numbers
  const lineNumbers = useMemo(() => {
    const lines = code.split('\n').length;
    return Array.from({ length: Math.max(lines, 1) }, (_, i) => i + 1);
  }, [code]);

  // Calculate character count
  const charCount = useMemo(() => code.length, [code]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Handle Tab key for indentation
    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.target as HTMLTextAreaElement;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const newValue = code.substring(0, start) + '  ' + code.substring(end);
      onCodeChange(newValue);
      // Set cursor position after tab
      setTimeout(() => {
        target.selectionStart = target.selectionEnd = start + 2;
      }, 0);
    }
  }, [code, onCodeChange]);

  return (
    <div className="card-rainbow flex flex-col h-full min-h-[400px]">
      {/* Panel header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-border-subtle">
        <span className="font-sans font-semibold text-[0.75rem] tracking-[0.1em] text-text-muted uppercase">
          INPUT
        </span>
        
        {/* Auto-detected language indicator */}
        <div
          className="flex items-center gap-2 px-4 py-1.5 rounded-lg"
          style={{ background: 'var(--bg-code)' }}
        >
          <span className="text-lg" aria-hidden="true">
            {getLanguageIcon(language)}
          </span>
          <span className="font-sans font-semibold text-[0.8rem] text-primary">
            {getLanguageDisplayName(language)}
          </span>
          <span className="font-mono text-[0.7rem] text-text-muted">
            (auto-detected)
          </span>
          {errorCount > 0 && (
            <span
              className="ml-1 px-1.5 py-0.5 rounded-full font-mono text-[0.6rem] text-white"
              style={{ background: 'var(--error)' }}
            >
              {errorCount} {errorCount === 1 ? 'issue' : 'issues'}
            </span>
          )}
        </div>
      </div>
      
      {/* Code editor area */}
      <div
        id="code-editor"
        className="flex-1 flex relative"
        style={{ background: 'var(--bg-code)' }}
      >
        {/* Line numbers */}
        <div
          className="py-4 px-2 text-right select-none pointer-events-none border-r border-border-subtle"
          style={{ width: '44px' }}
          aria-hidden="true"
        >
          {lineNumbers.map((num) => (
            <div
              key={num}
              className="font-mono text-[0.78rem] text-text-muted leading-[1.7]"
            >
              {num}
            </div>
          ))}
        </div>
        
        {/* Textarea */}
        <textarea
          value={code}
          onChange={(e) => onCodeChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="// Paste your code here...
// Language will be auto-detected from syntax

def example():
    print('Hello')"
          className="flex-1 p-4 bg-transparent border-none outline-none resize-none font-mono text-[0.875rem] leading-[1.7] placeholder:text-text-muted focus-ring"
          style={{
            color: '#D4E0F0',
            caretColor: 'var(--primary)',
            tabSize: 2,
          }}
          spellCheck={false}
          autoCorrect="off"
          autoCapitalize="off"
          aria-label="Code input"
        />
        
        {/* Character/line counter */}
        <div className="absolute bottom-3 right-4 font-mono text-[0.72rem] text-text-muted">
          {lineNumbers.length} lines · {charCount} chars
        </div>
      </div>
      
      {/* Action bar */}
      <div className="flex gap-3 px-5 py-4 border-t border-border-subtle">
        {/* Analyze button */}
        <button
          onClick={onAnalyze}
          disabled={isLoading}
          className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-[9px] font-sans font-bold text-[0.95rem] text-black transition-all duration-200 focus-ring ${
            isShaking ? 'animate-shake' : ''
          } ${
            isLoading
              ? 'cursor-not-allowed animate-pulse-glow'
              : 'hover:scale-[1.02] hover:shadow-[0_6px_24px_var(--cta-glow)] active:scale-[0.97]'
          }`}
          style={{
            background: 'var(--cta)',
            boxShadow: '0 4px 16px var(--cta-glow)',
          }}
        >
          {isLoading ? (
            <>
              <span className="animate-spin-slow" aria-hidden="true">&#x21bb;</span>
              Analyzing...
            </>
          ) : (
            <>
              Find All Errors
            </>
          )}
        </button>
        
        {/* Clear button */}
        <button
          onClick={onClear}
          className="px-4 py-3 rounded-[9px] font-sans font-semibold text-[0.875rem] text-text-muted transition-all duration-200 hover:border-error hover:text-error focus-ring"
          style={{
            background: 'transparent',
            border: '1px solid var(--border-mid)',
          }}
        >
          <span aria-hidden="true">&#x1F5D1; </span>
          Clear
        </button>

        {/* Format button */}
        <button
          onClick={onFormat}
          className="px-4 py-3 rounded-[9px] font-sans font-semibold text-[0.875rem] text-text-muted transition-all duration-200 hover:border-primary hover:text-primary focus-ring"
          style={{
            background: 'transparent',
            border: '1px solid var(--border-mid)',
          }}
          title="Cleanup indentation and spacing"
        >
          Format
        </button>
      </div>
    </div>
  );
}

export default CodeInput;
