// DebugIQ — LanguagesSection Component — Upgraded with glow icons, 3D hover, and Most Popular badge
'use client';

import { useCallback } from 'react';
import { ScrollReveal } from './ScrollReveal';
import { LANGUAGES_DATA } from '@/lib/mockData';

interface LanguagesSectionProps {
  onLoadExample?: (code: string) => void;
}

export function LanguagesSection({ onLoadExample }: LanguagesSectionProps) {
  const handleTryExample = useCallback((code: string) => {
    const element = document.querySelector('#try-it');
    if (element) element.scrollIntoView({ behavior: 'smooth' });
    onLoadExample?.(code);
  }, [onLoadExample]);

  return (
    <section id="languages" className="relative py-24 px-6 overflow-hidden">
      {/* Background */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: `
            linear-gradient(rgba(249,115,22,0.025) 1px, transparent 1px),
            linear-gradient(90deg, rgba(249,115,22,0.025) 1px, transparent 1px)
          `,
          backgroundSize: '48px 48px',
        }}
        aria-hidden="true"
      />

      <ScrollReveal>
        <div className="max-w-[1200px] mx-auto relative">
          {/* Section heading */}
          <div className="text-center mb-16">
            <span
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full mb-5 font-mono text-[0.75rem] font-semibold tracking-widest uppercase"
              style={{ background: 'rgba(249,115,22,0.1)', border: '1px solid rgba(249,115,22,0.25)', color: '#FB923C' }}
            >
              🌐 Supported Languages
            </span>
            <h2
              className="font-sans font-extrabold tracking-[-0.03em] text-text-primary mb-4"
              style={{ fontSize: 'clamp(1.8rem, 3.5vw, 2.6rem)' }}
            >
              One Tool.{' '}
              <span className="gradient-text">Three Languages.</span>
              {' '}Zero Confusion.
            </h2>
            <p className="font-mono text-text-muted text-[0.875rem]">
              More languages coming soon — vote for the next one.
            </p>
          </div>

          {/* Language cards grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {LANGUAGES_DATA.map((lang, index) => {
              const isMostPopular = index === 0; // Python is first

              return (
                <ScrollReveal key={lang.name} delay={index * 100}>
                  <div
                    className="relative rounded-2xl p-7 transition-all duration-300 group cursor-default"
                    style={{
                      background: 'var(--bg-surface)',
                      border: '1px solid var(--border-subtle)',
                      boxShadow: '0 4px 24px rgba(0,0,0,0.3)',
                    }}
                    onMouseEnter={(e) => {
                      const el = e.currentTarget as HTMLElement;
                      el.style.transform = 'translateY(-4px) rotateX(2deg)';
                      el.style.boxShadow = `0 20px 48px rgba(0,0,0,0.45), 0 0 0 1px ${lang.topBorderColor}40`;
                      el.style.borderColor = `${lang.topBorderColor}50`;
                    }}
                    onMouseLeave={(e) => {
                      const el = e.currentTarget as HTMLElement;
                      el.style.transform = '';
                      el.style.boxShadow = '0 4px 24px rgba(0,0,0,0.3)';
                      el.style.borderColor = 'var(--border-subtle)';
                    }}
                  >
                    {/* Language-specific top border */}
                    <div
                      className="absolute top-0 left-0 right-0 h-[2px] rounded-t-2xl transition-opacity duration-300"
                      style={{ background: lang.topBorderColor, opacity: 0.7 }}
                      aria-hidden="true"
                    />
                    <div
                      className="absolute top-0 left-0 right-0 h-[2px] rounded-t-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                      style={{ background: lang.topBorderColor, filter: 'blur(4px)' }}
                      aria-hidden="true"
                    />

                    {/* Most Popular badge */}
                    {isMostPopular && (
                      <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                        <span
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-sans font-bold text-[0.65rem] tracking-widest uppercase"
                          style={{
                            background: 'linear-gradient(135deg, #F97316, #FBBF24)',
                            color: '#000',
                            boxShadow: '0 4px 12px rgba(249,115,22,0.4)',
                          }}
                        >
                          🔥 Most Popular
                        </span>
                      </div>
                    )}

                    {/* Icon with glow */}
                    <div className="text-center mb-5 mt-2">
                      <div
                        className="inline-flex items-center justify-center w-20 h-20 rounded-2xl text-4xl transition-all duration-300 group-hover:scale-110"
                        style={{
                          background: `${lang.topBorderColor}18`,
                          border: `1px solid ${lang.topBorderColor}30`,
                          boxShadow: `0 0 0 0 ${lang.topBorderColor}`,
                        }}
                        onMouseEnter={(e) => {
                          (e.currentTarget as HTMLElement).style.boxShadow = `0 0 24px ${lang.topBorderColor}50`;
                        }}
                        onMouseLeave={(e) => {
                          (e.currentTarget as HTMLElement).style.boxShadow = '';
                        }}
                      >
                        <span aria-hidden="true">{lang.icon}</span>
                      </div>
                    </div>

                    {/* Name */}
                    <h3 className="text-center font-sans font-bold text-text-primary text-[1.2rem] mb-2">
                      {lang.name}
                    </h3>

                    {/* Description */}
                    <p className="text-center font-mono text-text-secondary text-[0.8rem] leading-relaxed mb-5">
                      {lang.description}
                    </p>

                    {/* Error type badges */}
                    <div className="flex flex-wrap justify-center gap-2 mb-6">
                      {lang.errorTypes.map((errorType) => (
                        <span
                          key={errorType}
                          className="px-2.5 py-1 rounded-lg font-mono text-[0.7rem] transition-all duration-200"
                          style={{
                            background: `${lang.topBorderColor}12`,
                            border: `1px solid ${lang.topBorderColor}30`,
                            color: 'var(--text-secondary)',
                          }}
                        >
                          {errorType}
                        </span>
                      ))}
                    </div>

                    {/* Try Example button */}
                    <button
                      onClick={() => handleTryExample(lang.exampleCode)}
                      className="w-full px-4 py-3 rounded-xl font-sans font-semibold text-[0.875rem] transition-all duration-250 focus-ring"
                      style={{
                        background: 'transparent',
                        border: `1px solid ${lang.topBorderColor}40`,
                        color: lang.topBorderColor,
                      }}
                      onMouseEnter={(e) => {
                        const el = e.currentTarget as HTMLButtonElement;
                        el.style.background = `${lang.topBorderColor}15`;
                        el.style.borderColor = `${lang.topBorderColor}70`;
                        el.style.boxShadow = `0 0 16px ${lang.topBorderColor}20`;
                      }}
                      onMouseLeave={(e) => {
                        const el = e.currentTarget as HTMLButtonElement;
                        el.style.background = 'transparent';
                        el.style.borderColor = `${lang.topBorderColor}40`;
                        el.style.boxShadow = '';
                      }}
                    >
                      Try {lang.name} Example →
                    </button>
                  </div>
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
}

export default LanguagesSection;
