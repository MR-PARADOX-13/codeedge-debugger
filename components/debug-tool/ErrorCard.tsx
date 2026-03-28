// DebugIQ — ErrorCard Component — Collapsible error card with fix details
'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { ErrorResult } from '@/lib/types';
import { SEVERITY_COLORS } from '@/lib/constants';

interface ErrorCardProps {
  error: ErrorResult;
  onCopyFix: (fix: string) => void;
  onApplyFix: (errorId: string) => void;
}

export function ErrorCard({ error, onCopyFix, onApplyFix }: ErrorCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const accentColor = SEVERITY_COLORS[error.severity];

  return (
    <div
      className="rounded-[10px] mb-3 overflow-hidden"
      style={{
        borderLeft: `3px solid ${accentColor}`,
        background: 'var(--bg-raised)',
      }}
    >
      {/* Header - always visible */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center gap-2 px-4 py-3.5 text-left transition-colors hover:bg-[rgba(255,255,255,0.02)] focus-ring"
        aria-expanded={isExpanded}
      >
        {/* Error type badge with Cross */}
        <div className="flex items-center gap-1.5">
          <span className="font-bold text-sm" style={{ color: accentColor }}>✗</span>
          <span
            className="px-2 py-0.5 rounded-md font-mono text-[0.72rem] shrink-0"
            style={{
              background: `${accentColor}1a`,
              color: accentColor,
            }}
          >
            {error.type}
          </span>
        </div>
        
        {/* Line number chip */}
        <span
          className="px-2 py-0.5 rounded-md font-mono text-[0.72rem] text-text-muted shrink-0"
          style={{ background: 'var(--bg-code)' }}
        >
          Line {error.line}
        </span>
        
        {/* Title */}
        <span className="flex-1 font-sans font-semibold text-text-primary text-[0.9rem] truncate">
          {error.title}
        </span>
        
        {/* Chevron */}
        <span
          className="text-text-muted transition-transform duration-200"
          style={{ transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)' }}
          aria-hidden="true"
        >
          ▾
        </span>
      </button>
      
      {/* Expandable body */}
      <AnimatePresence initial={false}>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: 'easeInOut' }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4">
              {/* WHY THIS HAPPENED block */}
              <div
                className="rounded-lg p-3.5 mb-3.5"
                style={{
                  background: 'rgba(59,158,255,0.05)',
                  border: '1px solid rgba(59,158,255,0.15)',
                }}
              >
                <span className="block font-sans font-semibold text-primary text-[0.7rem] tracking-[0.1em] uppercase mb-2">
                  WHY THIS HAPPENED
                </span>
                <p className="font-mono text-text-secondary text-[0.875rem] leading-[1.8]">
                  {error.whyItHappened}
                </p>
              </div>
              
              {/* Code diff */}
              <div className="rounded-lg overflow-hidden mb-3" style={{ background: 'var(--bg-code)' }}>
                {/* Before (red) */}
                <div
                  className="px-3 py-2 font-mono text-[0.82rem]"
                  style={{
                    background: 'rgba(255,107,107,0.12)',
                    color: '#FF9999',
                  }}
                >
                  <span className="opacity-70 mr-2">−</span>
                  {error.fix.before}
                </div>
                {/* After (green) */}
                <div
                  className="px-3 py-2 font-mono text-[0.82rem] whitespace-pre-wrap"
                  style={{
                    background: 'rgba(52,211,153,0.10)',
                    color: '#6EE7B7',
                  }}
                >
                  <span className="opacity-70 mr-2">+</span>
                  {error.fix.after}
                </div>
              </div>
              
              {/* Action buttons */}
              <div className="flex justify-end gap-2 mb-3">
                <button
                  onClick={() => onCopyFix(error.fix.after)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-md font-mono text-[0.75rem] text-text-muted transition-all duration-200 hover:text-primary hover:bg-primary-dim focus-ring"
                  style={{ border: '1px solid var(--border-mid)' }}
                >
                  <span aria-hidden="true">📋</span>
                  Copy Fix
                </button>
                <button
                  onClick={() => onApplyFix(error.id)}
                  className="flex items-center gap-1.5 px-4 py-1.5 rounded-md font-mono text-[0.75rem] text-black font-bold transition-all duration-200 hover:scale-105 active:scale-95 focus-ring"
                  style={{ background: 'var(--cta)' }}
                >
                  <span aria-hidden="true">🛠️</span>
                  FIX IT
                </button>
              </div>
              
              {/* REMEMBER THIS rule */}
              <div
                className="pl-3.5 py-2.5 pr-3.5 rounded-r-lg"
                style={{
                  borderLeft: '3px solid var(--cta)',
                  background: 'var(--cta-dim)',
                }}
              >
                <p className="font-mono italic text-text-secondary text-[0.82rem]">
                  {error.rememberThis}
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default ErrorCard;
