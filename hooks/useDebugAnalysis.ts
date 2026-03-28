// DebugIQ — useDebugAnalysis Hook — Main debugging analysis state management with auto language detection
'use client';

import { useState, useCallback, useEffect, useMemo } from 'react';
import type { Language, AnalysisStatus, ResultTab, ErrorResult, AnalysisResult } from '@/lib/types';
import { detectLanguage } from '@/lib/languageDetector';
import { analyzeCode } from '@/lib/errorAnalyzer';

const ANALYSIS_DELAY_MS = 1200;

export interface UseDebugAnalysisReturn {
  status: AnalysisStatus;
  language: Language;
  code: string;
  results: AnalysisResult | null;
  activeTab: ResultTab;
  isShaking: boolean;
  setCode: (code: string) => void;
  setActiveTab: (tab: ResultTab) => void;
  analyze: () => Promise<AnalysisResult | null>;
  clear: () => void;
  applyFix: (errorId: string) => void;
  applyAllFixes: () => void;
  formatCode: () => void;
}

export function useDebugAnalysis(): UseDebugAnalysisReturn {
  const [status, setStatus] = useState<AnalysisStatus>('idle');
  const [code, setCodeState] = useState<string>('');
  const [results, setResults] = useState<AnalysisResult | null>(null);
  const [activeTab, setActiveTab] = useState<ResultTab>('quickfix');
  const [isShaking, setIsShaking] = useState(false);

  // Auto-detect language from code
  const language = useMemo(() => detectLanguage(code), [code]);

  const setCode = useCallback((newCode: string) => {
    setCodeState(newCode);
    // Reset results when code changes significantly
    if (status === 'results') {
      setResults(null);
      setStatus('idle');
    }
  }, [status]);

  const triggerShake = useCallback(() => {
    setIsShaking(true);
    setTimeout(() => setIsShaking(false), 400);
  }, []);

  const analyze = useCallback(async (): Promise<AnalysisResult | null> => {
    if (!code.trim()) {
      triggerShake();
      return null;
    }

    setStatus('loading');
    
    await new Promise((resolve) => setTimeout(resolve, ANALYSIS_DELAY_MS));
    
    const analysisResult = analyzeCode(code, language);
    
    setResults(analysisResult);
    setStatus('results');
    setActiveTab('quickfix');
    
    return analysisResult;
  }, [code, language, triggerShake]);

  const applyFix = useCallback((errorId: string) => {
    if (!results) return;
    
    const error = results.code_errors.find(r => r.id === errorId);
    if (!error) return;

    const lines = code.split('\n');
    // Error line is 1-indexed
    const lineIndex = error.line - 1;
    
    if (lines[lineIndex] === error.fix.before) {
      lines[lineIndex] = error.fix.after;
      const newCode = lines.join('\n');
      setCodeState(newCode);
      
      // Update results to remove the fixed error
      setResults(prev => prev ? {
        ...prev,
        code_errors: prev.code_errors.filter(r => r.id !== errorId)
      } : null);
    }
  }, [code, results]);
  
  const applyAllFixes = useCallback(() => {
    if (!results || results.code_errors.length === 0) return;
    
    let currentLines = code.split('\n');
    let fixedAny = false;
    
    // Sort results by line number descending so that applying fixes to later lines
    // doesn't affect the line indices of earlier fixes (though our fixes are line-for-line currently)
    [...results.code_errors].sort((a, b) => b.line - a.line).forEach(error => {
      const lineIndex = error.line - 1;
      if (currentLines[lineIndex] === error.fix.before) {
        currentLines[lineIndex] = error.fix.after;
        fixedAny = true;
      }
    });

    if (fixedAny) {
      const newCode = currentLines.join('\n');
      setCodeState(newCode);
      setResults(null); 
      setStatus('idle');
    }
  }, [code, results]);

  const formatCode = useCallback(() => {
    if (!code.trim()) return;

    const lines = code.split('\n');
    const formattedLines = lines.map(line => {
      // Basic formatting: trim trailing spaces and ensure consistent indentation (naive implementation)
      return line.trimEnd();
    });

    // Remove empty lines at start and end
    let start = 0;
    while (start < formattedLines.length && formattedLines[start].trim() === '') start++;
    let end = formattedLines.length - 1;
    while (end >= 0 && formattedLines[end].trim() === '') end--;

    if (start > end) {
      setCodeState('');
    } else {
      setCodeState(formattedLines.slice(start, end + 1).join('\n'));
    }
    
    // Reset state after formatting
    setResults(null);
    setStatus('idle');
  }, [code]);

  const clear = useCallback(() => {
    setCodeState('');
    setResults(null);
    setStatus('idle');
    setActiveTab('quickfix');
  }, []);

  return {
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
    applyFix,
    applyAllFixes,
    formatCode,
  };
}

export default useDebugAnalysis;
