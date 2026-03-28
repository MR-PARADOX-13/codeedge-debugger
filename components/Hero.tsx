// DebugIQ — Hero Component — Premium landing section with aurora background & floating code card
'use client';

import { useCallback } from 'react';
import { CountUp } from './CountUp';
import { HERO_STATS } from '@/lib/constants';

const FLOATING_CODE_LINES = [
  { content: 'def calculate_avg(nums):', color: '#74BCFF' },
  { content: '  total = 0', color: '#94A3B8' },
  { content: '  for n in nums:', color: '#94A3B8' },
  { content: '    total += n', color: '#94A3B8' },
  { content: '  return total / len(nums)', color: '#EF4444', error: true },
  { content: '', color: '#94A3B8' },
  { content: '# ZeroDivisionError!', color: '#EAB308' },
];

export function Hero() {
  const handleAnalyzeClick = useCallback(() => {
    const element = document.querySelector('#try-it');
    if (element) element.scrollIntoView({ behavior: 'smooth' });
  }, []);

  const handleHowItWorksClick = useCallback(() => {
    const element = document.querySelector('#how-it-works');
    if (element) element.scrollIntoView({ behavior: 'smooth' });
  }, []);

  return (
    <section
      id="home"
      className="relative min-h-screen flex flex-col items-center justify-center pt-[64px] px-6 overflow-hidden"
    >
      {/* ── Aurora background layers ── */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        {/* Grid overlay */}
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `
              linear-gradient(rgba(59,158,255,0.04) 1px, transparent 1px),
              linear-gradient(90deg, rgba(59,158,255,0.04) 1px, transparent 1px)
            `,
            backgroundSize: '44px 44px',
          }}
        />

        {/* Aurora orb 1 — blue left */}
        <div
          className="absolute -top-32 -left-32 w-[700px] h-[700px] rounded-full animate-drift-a animate-glow-pulse"
          style={{ background: 'radial-gradient(circle, rgba(59,158,255,0.18), rgba(59,158,255,0.06) 50%, transparent 70%)', willChange: 'transform' }}
        />
        {/* Aurora orb 2 — purple right */}
        <div
          className="absolute top-20 -right-40 w-[600px] h-[600px] rounded-full animate-drift-b"
          style={{ background: 'radial-gradient(circle, rgba(167,139,250,0.15), rgba(167,139,250,0.05) 50%, transparent 70%)', willChange: 'transform' }}
        />
        {/* Aurora orb 3 — orange bottom */}
        <div
          className="absolute bottom-0 left-[30%] w-[500px] h-[500px] rounded-full animate-drift-c"
          style={{ background: 'radial-gradient(circle, rgba(249,115,22,0.1), rgba(249,115,22,0.03) 50%, transparent 70%)', willChange: 'transform' }}
        />
        {/* Aurora orb 4 — cyan small */}
        <div
          className="absolute bottom-[20%] right-[15%] w-[300px] h-[300px] rounded-full animate-drift-d"
          style={{ background: 'radial-gradient(circle, rgba(6,182,212,0.1), transparent 70%)', willChange: 'transform' }}
        />
      </div>

      {/* ── Main content ── */}
      <div className="relative z-10 max-w-[800px] text-center">

        {/* Badge */}
        <div
          className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full mb-8 shimmer-overlay"
          style={{
            border: '1px solid rgba(59,158,255,0.35)',
            background: 'rgba(59,158,255,0.08)',
            backdropFilter: 'blur(8px)',
          }}
        >
          <span className="w-2 h-2 rounded-full bg-primary animate-pulse-dot" aria-hidden="true" />
          <span className="font-sans font-semibold text-xs tracking-[0.1em] uppercase text-primary">
            AI-Powered Debugging for Students
          </span>
          <span className="px-1.5 py-0.5 rounded-md font-mono text-[0.65rem] font-medium" style={{ background: 'rgba(59,158,255,0.2)', color: 'var(--primary-bright)' }}>
            FREE
          </span>
        </div>

        {/* Headline */}
        <h1
          className="font-sans font-extrabold leading-[1.06] tracking-[-0.04em] mb-6"
          style={{ fontSize: 'clamp(2.6rem, 6vw, 4.6rem)' }}
        >
          <span className="block text-text-primary">Stop Googling</span>
          <span className="block text-text-primary">Your Errors.</span>
          <span className="block text-aurora" style={{ backgroundSize: '300% 100%' }}>Understand Them.</span>
        </h1>

        {/* Subheadline */}
        <p className="font-mono text-text-secondary text-[1rem] leading-relaxed mb-10 max-w-[620px] mx-auto">
          Paste buggy code → get a plain-English explanation of why it broke → learn the fix → never make the same mistake again.
        </p>

        {/* CTAs */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-14">
          {/* Primary CTA */}
          <button
            onClick={handleAnalyzeClick}
            className="w-full sm:w-auto px-8 py-4 font-sans font-bold text-base rounded-xl transition-all duration-300 focus-ring group"
            style={{
              background: 'linear-gradient(135deg, #F97316, #FBBF24)',
              color: '#000',
              boxShadow: '0 4px 24px rgba(249,115,22,0.5), 0 0 0 1px rgba(249,115,22,0.3)',
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLButtonElement).style.boxShadow = '0 6px 36px rgba(249,115,22,0.7), 0 0 0 1px rgba(249,115,22,0.5)';
              (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(-2px) scale(1.02)';
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLButtonElement).style.boxShadow = '0 4px 24px rgba(249,115,22,0.5), 0 0 0 1px rgba(249,115,22,0.3)';
              (e.currentTarget as HTMLButtonElement).style.transform = '';
            }}
          >
            <span aria-hidden="true">🐛 </span>
            Analyze My Code
          </button>

          {/* Secondary CTA */}
          <button
            onClick={handleHowItWorksClick}
            className="w-full sm:w-auto px-8 py-4 bg-transparent font-sans font-semibold text-base rounded-xl transition-all duration-300 hover:bg-primary-dim focus-ring"
            style={{
              border: '1px solid rgba(59,158,255,0.35)',
              color: 'var(--primary-bright)',
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(59,158,255,0.7)';
              (e.currentTarget as HTMLButtonElement).style.boxShadow = '0 0 20px rgba(59,158,255,0.15)';
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(59,158,255,0.35)';
              (e.currentTarget as HTMLButtonElement).style.boxShadow = '';
            }}
          >
            <span aria-hidden="true">▶ </span>
            See How It Works
          </button>
        </div>

        {/* Stats Row */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6 mb-14">
          {HERO_STATS.map((stat) => (
            <div
              key={stat.label}
              className="flex flex-col items-center px-6 py-4 rounded-2xl transition-all duration-300 hover:-translate-y-1"
              style={{
                background: 'rgba(59,158,255,0.05)',
                border: '1px solid rgba(59,158,255,0.15)',
                backdropFilter: 'blur(10px)',
                minWidth: '120px',
              }}
            >
              <span className="font-sans font-extrabold text-[2.2rem] leading-none gradient-text">
                <CountUp end={stat.value} />
              </span>
              <span className="font-mono text-[0.75rem] text-text-muted mt-1.5 text-center">{stat.label}</span>
            </div>
          ))}
        </div>

        {/* Floating Code Preview Card */}
        <div
          className="animate-float mx-auto text-left rounded-2xl overflow-hidden max-w-[420px]"
          style={{
            background: 'rgba(8,12,20,0.85)',
            border: '1px solid rgba(59,158,255,0.2)',
            backdropFilter: 'blur(20px)',
            boxShadow: '0 24px 64px rgba(0,0,0,0.5), 0 0 0 1px rgba(59,158,255,0.1), inset 0 1px 0 rgba(255,255,255,0.05)',
          }}
          aria-label="Example of DebugIQ catching a bug"
        >
          {/* Card header bar */}
          <div
            className="flex items-center justify-between px-4 py-2.5"
            style={{ background: 'rgba(255,255,255,0.03)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}
          >
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full" style={{ background: '#FF5F57' }} />
              <span className="w-3 h-3 rounded-full" style={{ background: '#FFBD2E' }} />
              <span className="w-3 h-3 rounded-full" style={{ background: '#28CA42' }} />
            </div>
            <span className="font-mono text-[0.7rem] text-text-muted">buggy_code.py</span>
            <span className="font-mono text-[0.7rem]" style={{ color: 'var(--error)' }}>⚠ 1 error</span>
          </div>

          {/* Code lines */}
          <div className="p-4 font-mono text-[0.8rem] leading-relaxed">
            {FLOATING_CODE_LINES.map((line, i) => (
              <div
                key={i}
                className="flex items-start gap-3 px-2 py-0.5 rounded"
                style={{
                  background: line.error ? 'rgba(239,68,68,0.12)' : 'transparent',
                  borderLeft: line.error ? '2px solid var(--error)' : '2px solid transparent',
                }}
              >
                <span className="select-none text-text-muted text-[0.7rem] w-3 shrink-0 pt-px">{line.content ? i + 1 : ''}</span>
                <span style={{ color: line.color }}>{line.content}</span>
              </div>
            ))}

            {/* AI fix tooltip */}
            <div
              className="mt-3 px-3 py-2.5 rounded-lg"
              style={{
                background: 'rgba(59,158,255,0.1)',
                border: '1px solid rgba(59,158,255,0.25)',
              }}
            >
              <div className="flex items-center gap-2 mb-1">
                <span style={{ color: 'var(--primary)' }}>🤖</span>
                <span className="font-sans font-semibold text-[0.75rem]" style={{ color: 'var(--primary-bright)' }}>DebugIQ explains:</span>
              </div>
              <p className="text-[0.72rem] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                If <code className="text-green-400">nums</code> is empty, <code className="text-red-400">len(nums)</code> returns 0 and division by zero crashes your program.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <div className="absolute bottom-7 left-1/2 -translate-x-1/2 animate-bounce-arrow flex flex-col items-center gap-1" aria-hidden="true">
        <span className="font-mono text-[0.7rem] text-text-muted tracking-widest uppercase">Scroll</span>
        <span className="font-mono text-[1.2rem] text-text-muted">↓</span>
      </div>
    </section>
  );
}

export default Hero;
