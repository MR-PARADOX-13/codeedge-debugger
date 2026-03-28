// DebugIQ — useDebugAnalysis Hook — Main debugging analysis state management with auto language detection
'use client';

import { useState, useCallback, useEffect, useMemo } from 'react';
import type { Language, AnalysisStatus, ResultTab, ErrorResult } from '@/lib/types';
import { detectLanguage } from '@/lib/languageDetector';
import { analyzeCode } from '@/lib/errorAnalyzer';

const ANALYSIS_DELAY_MS = 1200;

export interface UseDebugAnalysisReturn {
  status: AnalysisStatus;
  language: Language;
  code: string;
  results: ErrorResult[] | null;
  activeTab: ResultTab;
  isShaking: boolean;
  setCode: (code: string) => void;
  setActiveTab: (tab: ResultTab) => void;
  analyze: () => Promise<boolean>;
  clear: () => void;
}

export function useDebugAnalysis(): UseDebugAnalysisReturn {
  const [status, setStatus] = useState<AnalysisStatus>('idle');
  const [code, setCodeState] = useState<string>('');
  const [results, setResults] = useState<ErrorResult[] | null>(null);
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

  const analyze = useCallback(async (): Promise<boolean> => {
    // Validate input
    if (!code.trim()) {
      triggerShake();
      return false;
    }

    setStatus('loading');
    
    // Simulate analysis delay for UX
    await new Promise((resolve) => setTimeout(resolve, ANALYSIS_DELAY_MS));
    
    // Analyze code for all possible errors
    const detectedErrors = analyzeCode(code, language);
    
    setResults(detectedErrors);
    setStatus('results');
    setActiveTab('quickfix');
    
    return true;
  }, [code, language, triggerShake]);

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
  };
}

export default useDebugAnalysis;
