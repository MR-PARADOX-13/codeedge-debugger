// DebugIQ — TryAgainPanel Component — Interactive fix-it-yourself mode with progressive hints
'use client';

import { useState, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { ErrorResult, HintLevel } from '@/lib/types';

interface TryAgainPanelProps {
  errors: ErrorResult[] | null;
  originalCode: string;
  onSuccess: () => void;
}

// Generate progressive hints from error data
function generateHints(error: ErrorResult): string[] {
  const hints: string[] = [];
  
  // Level 1: Very general hint
  hints.push(`Look at line ${error.line}. There's a ${error.severity} issue related to ${error.type.toLowerCase()}.`);
  
  // Level 2: More specific
  hints.push(`The problem: ${error.title}. Think about what might be missing or incorrect.`);
  
  // Level 3: Almost the answer
  hints.push(`Hint: ${error.rememberThis}`);
  
  // Level 4: Full explanation
  hints.push(error.whyItHappened);
  
  return hints;
}

export function TryAgainPanel({ errors, originalCode, onSuccess }: TryAgainPanelProps) {
  const [userCode, setUserCode] = useState(originalCode);
  const [currentErrorIndex, setCurrentErrorIndex] = useState(0);
  const [hintLevel, setHintLevel] = useState<HintLevel>(0);
  const [solvedErrors, setSolvedErrors] = useState<Set<string>>(new Set());
  const [showSuccess, setShowSuccess] = useState(false);
  const [attempts, setAttempts] = useState(0);

  // Handle null or empty errors
  const safeErrors = errors ?? [];
  
  const currentError = safeErrors[currentErrorIndex];
  const hints = useMemo(() => currentError ? generateHints(currentError) : [], [currentError]);
  const allSolved = solvedErrors.size === safeErrors.length;

  // Check if user's fix addresses the current error
  const checkFix = useCallback(() => {
    if (!currentError) return;
    
    setAttempts(prev => prev + 1);
    
    // Simple check: does the user's code match the expected fix pattern?
    const expectedFix = currentError.fix.after;
    const userLines = userCode.split('\n');
    const errorLine = currentError.line - 1;
    
    // Check if the specific line matches or if key patterns are fixed
    let isFixed = false;
    
    // Check if the fix is applied
    if (userLines[errorLine]) {
      const userLine = userLines[errorLine].trim();
      const fixLine = expectedFix.trim();
      
      // Check for common fixes
      if (currentError.type.includes('SyntaxError')) {
        // For missing colons
        if (fixLine.endsWith(':') && userLine.endsWith(':')) isFixed = true;
        // For missing semicolons
        if (fixLine.endsWith(';') && userLine.endsWith(';')) isFixed = true;
        // For missing parentheses
        if (fixLine.includes('(') && fixLine.includes(')') && userLine.includes('(') && userLine.includes(')')) isFixed = true;
      }
      
      // Direct match check
      if (userLine === fixLine || userLine.includes(fixLine.replace(/^.*?(\w)/, '$1'))) {
        isFixed = true;
      }
    }
    
    // Also check if the original error pattern is no longer present
    const originalBefore = currentError.fix.before.trim();
    if (!userCode.includes(originalBefore)) {
      isFixed = true;
    }

    if (isFixed) {
      // Mark as solved
      const newSolved = new Set(solvedErrors);
      newSolved.add(currentError.id);
      setSolvedErrors(newSolved);
      
      // Move to next unsolved error or show success
      if (newSolved.size === safeErrors.length) {
        setShowSuccess(true);
        setTimeout(onSuccess, 1500);
      } else {
        // Find next unsolved error
        const nextIndex = safeErrors.findIndex((e, i) => i > currentErrorIndex && !newSolved.has(e.id));
        if (nextIndex !== -1) {
          setCurrentErrorIndex(nextIndex);
          setHintLevel(0);
        } else {
          // Wrap around to find first unsolved
          const firstUnsolved = safeErrors.findIndex(e => !newSolved.has(e.id));
          if (firstUnsolved !== -1) {
            setCurrentErrorIndex(firstUnsolved);
            setHintLevel(0);
          }
        }
      }
    }
    
    return isFixed;
  }, [currentError, userCode, solvedErrors, safeErrors, currentErrorIndex, onSuccess]);

  const revealNextHint = useCallback(() => {
    if (hintLevel < 3) {
      setHintLevel((prev) => (prev + 1) as HintLevel);
    }
  }, [hintLevel]);

  const showSolution = useCallback(() => {
    if (!currentError) return;
    
    // Apply the fix to the code
    const lines = userCode.split('\n');
    const errorLine = currentError.line - 1;
    if (lines[errorLine] !== undefined) {
      lines[errorLine] = currentError.fix.after;
      setUserCode(lines.join('\n'));
    }
    
    // Mark as solved (with penalty)
    const newSolved = new Set(solvedErrors);
    newSolved.add(currentError.id);
    setSolvedErrors(newSolved);
    
    if (newSolved.size === safeErrors.length) {
      setShowSuccess(true);
      setTimeout(onSuccess, 1500);
    }
  }, [currentError, userCode, solvedErrors, safeErrors, onSuccess]);

  if (safeErrors.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-center">
        <span className="text-[3rem] mb-4" aria-hidden="true">&#x2705;</span>
        <p className="font-sans font-semibold text-success text-lg mb-2">
          No errors to fix!
        </p>
        <p className="font-mono text-text-muted text-sm">
          Your code looks good. Try submitting code with errors to practice.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Success overlay */}
      <AnimatePresence>
        {showSuccess && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-20 flex items-center justify-center rounded-xl"
            style={{ background: 'rgba(8,12,20,0.95)' }}
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-center"
            >
              <span className="block text-[4rem] mb-4" aria-hidden="true">&#x1F389;</span>
              <h3 className="font-sans font-bold text-success text-2xl mb-2">
                All Errors Fixed!
              </h3>
              <p className="font-mono text-text-secondary">
                You solved {safeErrors.length} {safeErrors.length === 1 ? 'issue' : 'issues'} in {attempts} {attempts === 1 ? 'attempt' : 'attempts'}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Progress bar */}
      <div className="px-4 pt-4 pb-2">
        <div className="flex items-center justify-between mb-2">
          <span className="font-mono text-text-muted text-xs">
            Progress: {solvedErrors.size}/{safeErrors.length} fixed
          </span>
          <span className="font-mono text-text-muted text-xs">
            Attempts: {attempts}
          </span>
        </div>
        <div className="h-2 rounded-full overflow-hidden" style={{ background: 'var(--bg-raised)' }}>
          <motion.div
            className="h-full rounded-full"
            style={{ background: 'var(--success)' }}
            initial={{ width: 0 }}
            animate={{ width: `${(solvedErrors.size / safeErrors.length) * 100}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
      </div>

      {/* Error navigation */}
      <div className="flex items-center gap-2 px-4 py-2 overflow-x-auto">
        {safeErrors.map((error, index) => {
          const isSolved = solvedErrors.has(error.id);
          const isCurrent = index === currentErrorIndex;
          return (
            <button
              key={error.id}
              onClick={() => {
                setCurrentErrorIndex(index);
                setHintLevel(0);
              }}
              className={`shrink-0 px-3 py-1.5 rounded-lg font-mono text-xs transition-all ${
                isCurrent ? 'ring-2 ring-primary' : ''
              }`}
              style={{
                background: isSolved ? 'var(--success-dim)' : isCurrent ? 'var(--primary-dim)' : 'var(--bg-raised)',
                color: isSolved ? 'var(--success)' : isCurrent ? 'var(--primary)' : 'var(--text-muted)',
                border: `1px solid ${isSolved ? 'rgba(52,211,153,0.3)' : isCurrent ? 'var(--primary)' : 'var(--border-subtle)'}`,
              }}
            >
              {isSolved ? '✓' : ''} Line {error.line}
            </button>
          );
        })}
      </div>

      {/* Current error display */}
      {currentError && !solvedErrors.has(currentError.id) && (
        <div
          className="mx-4 mt-2 p-4 rounded-xl"
          style={{
            background: 'var(--error-dim)',
            border: '1px solid var(--error-border)',
          }}
        >
          <div className="flex items-start gap-3">
            <span
              className="shrink-0 w-8 h-8 flex items-center justify-center rounded-lg text-sm"
              style={{ background: 'var(--error)', color: 'white' }}
            >
              {currentErrorIndex + 1}
            </span>
            <div className="flex-1">
              <h4 className="font-sans font-semibold text-error text-sm mb-1">
                {currentError.type}
              </h4>
              <p className="font-mono text-text-secondary text-xs">
                Line {currentError.line} - Can you spot and fix the issue?
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Progressive hints */}
      {currentError && !solvedErrors.has(currentError.id) && (
        <div className="px-4 py-3">
          <div className="flex items-center justify-between mb-3">
            <span className="font-sans font-semibold text-text-muted text-xs uppercase tracking-wide">
              Hints ({hintLevel}/3)
            </span>
            <div className="flex gap-1">
              {[0, 1, 2, 3].map((level) => (
                <div
                  key={level}
                  className="w-2 h-2 rounded-full transition-colors"
                  style={{
                    background: level <= hintLevel ? 'var(--primary)' : 'var(--border-mid)',
                  }}
                />
              ))}
            </div>
          </div>
          
          <AnimatePresence mode="wait">
            {hintLevel > 0 && (
              <motion.div
                key={hintLevel}
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="space-y-2"
              >
                {hints.slice(0, hintLevel).map((hint, i) => (
                  <div
                    key={i}
                    className="p-3 rounded-lg font-mono text-xs leading-relaxed"
                    style={{
                      background: 'var(--bg-raised)',
                      borderLeft: `3px solid ${i === hintLevel - 1 ? 'var(--primary)' : 'var(--border-mid)'}`,
                      color: i === hintLevel - 1 ? 'var(--text-secondary)' : 'var(--text-muted)',
                    }}
                  >
                    <span className="text-primary font-semibold">Hint {i + 1}:</span> {hint}
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
          
          <div className="flex gap-2 mt-3">
            <button
              onClick={revealNextHint}
              disabled={hintLevel >= 3}
              className="flex-1 px-3 py-2 rounded-lg font-sans font-semibold text-xs transition-all hover:bg-primary-dim disabled:opacity-50 disabled:cursor-not-allowed"
              style={{
                border: '1px solid var(--primary)',
                color: 'var(--primary)',
              }}
            >
              {hintLevel >= 3 ? 'No more hints' : `Get Hint ${hintLevel + 1}`}
            </button>
            <button
              onClick={showSolution}
              className="px-3 py-2 rounded-lg font-sans font-semibold text-xs transition-all hover:bg-error-dim"
              style={{
                border: '1px solid var(--error)',
                color: 'var(--error)',
              }}
            >
              Show Solution
            </button>
          </div>
        </div>
      )}

      {/* Code editor */}
      <div className="flex-1 mx-4 mb-4 rounded-xl overflow-hidden" style={{ background: 'var(--bg-code)' }}>
        <div className="flex items-center justify-between px-4 py-2 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
          <span className="font-mono text-text-muted text-xs">Your Fix</span>
          <span className="font-mono text-text-muted text-xs">
            Edit line {currentError?.line || '-'}
          </span>
        </div>
        <textarea
          value={userCode}
          onChange={(e) => setUserCode(e.target.value)}
          className="w-full h-[200px] p-4 bg-transparent border-none outline-none resize-none font-mono text-sm leading-relaxed"
          style={{
            color: '#D4E0F0',
            caretColor: 'var(--primary)',
          }}
          spellCheck={false}
        />
      </div>

      {/* Check fix button */}
      <div className="px-4 pb-4">
        <button
          onClick={checkFix}
          className="w-full px-4 py-3 rounded-xl font-sans font-bold text-sm text-black transition-all hover:scale-[1.02] active:scale-[0.98]"
          style={{
            background: 'var(--cta)',
            boxShadow: '0 4px 16px var(--cta-glow)',
          }}
        >
          Check My Fix
        </button>
      </div>
    </div>
  );
}

export default TryAgainPanel;
