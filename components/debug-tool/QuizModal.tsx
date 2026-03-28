// DebugIQ — QuizModal Component — Interactive quiz with confetti reward
'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Quiz } from '@/lib/types';

interface QuizModalProps {
  quiz: Quiz;
  isOpen: boolean;
  onClose: () => void;
  onCorrect: () => void;
}

export function QuizModal({ quiz, isOpen, onClose, onCorrect }: QuizModalProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [hasAnswered, setHasAnswered] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const modalRef = useRef<HTMLDivElement>(null);
  const firstButtonRef = useRef<HTMLButtonElement>(null);

  const isCorrect = selectedIndex === quiz.correctIndex;

  // Reset state when modal opens
  useEffect(() => {
    if (isOpen) {
      setSelectedIndex(null);
      setHasAnswered(false);
      setShowConfetti(false);
    }
  }, [isOpen]);

  // Focus trap
  useEffect(() => {
    if (isOpen && firstButtonRef.current) {
      firstButtonRef.current.focus();
    }
  }, [isOpen]);

  // Handle keyboard events
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const handleAnswer = useCallback((index: number) => {
    if (hasAnswered) return;
    
    setSelectedIndex(index);
    setHasAnswered(true);
    
    if (index === quiz.correctIndex) {
      setShowConfetti(true);
      onCorrect();
      // Hide confetti after animation
      setTimeout(() => setShowConfetti(false), 800);
    }
  }, [hasAnswered, quiz.correctIndex, onCorrect]);

  const getOptionStyle = (index: number) => {
    if (!hasAnswered) {
      return {
        background: 'var(--bg-raised)',
        borderColor: 'var(--border-mid)',
        color: 'var(--text-secondary)',
      };
    }
    
    if (index === quiz.correctIndex) {
      return {
        background: 'var(--success-dim)',
        borderColor: 'var(--success)',
        color: 'var(--success)',
      };
    }
    
    if (index === selectedIndex && !isCorrect) {
      return {
        background: 'var(--error-dim)',
        borderColor: 'var(--error)',
        color: 'var(--error)',
      };
    }
    
    return {
      background: 'var(--bg-raised)',
      borderColor: 'var(--border-mid)',
      color: 'var(--text-muted)',
    };
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[500] flex items-center justify-center p-4"
          style={{
            background: 'rgba(8,12,20,0.88)',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
          }}
          onClick={onClose}
        >
          <motion.div
            ref={modalRef}
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="relative w-full max-w-[480px] rounded-[14px] p-8 card-rainbow"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="quiz-question"
          >
            {/* Rainbow top border override - thicker */}
            <div
              className="absolute top-0 left-0 right-0 h-[3px] rounded-t-[14px]"
              style={{ background: 'var(--brand-gradient)' }}
              aria-hidden="true"
            />
            
            {/* Close button */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 text-text-muted hover:text-text-primary transition-colors p-1 focus-ring rounded"
              aria-label="Close quiz"
            >
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                <path d="M1 1L17 17M1 17L17 1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </button>
            
            {/* Question */}
            <h3
              id="quiz-question"
              className="font-sans font-bold text-text-primary text-base mb-6 pr-8"
            >
              {quiz.question}
            </h3>
            
            {/* Options */}
            <div className="flex flex-col gap-2.5">
              {quiz.options.map((option, index) => {
                const style = getOptionStyle(index);
                return (
                  <button
                    key={index}
                    ref={index === 0 ? firstButtonRef : undefined}
                    onClick={() => handleAnswer(index)}
                    disabled={hasAnswered}
                    className="w-full text-left px-4 py-3 rounded-lg font-mono text-[0.875rem] transition-all duration-[180ms] focus-ring"
                    style={{
                      background: style.background,
                      border: `1px solid ${style.borderColor}`,
                      color: style.color,
                      cursor: hasAnswered ? 'default' : 'pointer',
                    }}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
            
            {/* Result feedback */}
            {hasAnswered && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-5 p-4 rounded-lg"
                style={{
                  background: isCorrect ? 'var(--success-dim)' : 'var(--error-dim)',
                  border: `1px solid ${isCorrect ? 'rgba(52,211,153,0.25)' : 'var(--error-border)'}`,
                }}
              >
                <p
                  className="font-mono text-[0.875rem]"
                  style={{ color: isCorrect ? 'var(--success)' : 'var(--error)' }}
                >
                  {isCorrect ? (
                    <>
                      <span aria-hidden="true">✓ </span>
                      {quiz.explanation}
                    </>
                  ) : (
                    <>
                      <span aria-hidden="true">✗ </span>
                      Not quite — remember, {quiz.explanation.toLowerCase()}
                    </>
                  )}
                </p>
              </motion.div>
            )}
            
            {/* Streak indicator */}
            <div className="mt-6 flex items-center justify-center gap-2">
              <span className="font-mono text-text-muted text-[0.8rem]">
                <span aria-hidden="true">🔥 </span>
                3 concepts understood today
              </span>
            </div>
            
            {/* Confetti */}
            {showConfetti && (
              <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
                {[...Array(6)].map((_, i) => (
                  <div
                    key={i}
                    className="absolute w-3 h-3 animate-confetti"
                    style={{
                      left: '50%',
                      top: '50%',
                      background: ['var(--primary)', 'var(--cta)', 'var(--success)', 'var(--error)', '#A78BFA', '#F472B6'][i],
                      transform: `rotate(${i * 60}deg) translateX(${30 + i * 20}px)`,
                      animationDelay: `${i * 50}ms`,
                    }}
                  />
                ))}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default QuizModal;
