// DebugIQ — HowItWorks Component — 3-step visual flow with scroll reveal
'use client';

import { ScrollReveal } from './ScrollReveal';

const STEPS = [
  {
    number: '01',
    icon: '📋',
    title: 'Paste Your Code',
    description:
      'Drop any Python, Java, or C code into the editor. Our AI auto-detects the language instantly — no setup, no config.',
    color: '#3B9EFF',
    glow: 'rgba(59,158,255,0.35)',
    dim: 'rgba(59,158,255,0.1)',
  },
  {
    number: '02',
    icon: '🔍',
    title: 'AI Analyzes Errors',
    description:
      'DebugIQ scans for every possible issue — syntax errors, logic bugs, runtime exceptions — and ranks them by severity.',
    color: '#A855F7',
    glow: 'rgba(168,85,247,0.35)',
    dim: 'rgba(168,85,247,0.1)',
  },
  {
    number: '03',
    icon: '🧠',
    title: 'Understand & Learn',
    description:
      'Get plain-English explanations, corrected code, and bite-sized lessons so you never make the same mistake again.',
    color: '#F97316',
    glow: 'rgba(249,115,22,0.35)',
    dim: 'rgba(249,115,22,0.1)',
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="relative py-24 px-6 overflow-hidden">
      {/* Background aurora */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(ellipse, rgba(167,139,250,0.06), transparent 70%)', filter: 'blur(40px)' }}
        aria-hidden="true"
      />

      <ScrollReveal>
        <div className="max-w-[1200px] mx-auto">
          {/* Section heading */}
          <div className="text-center mb-16">
            <span
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full mb-5 font-mono text-[0.75rem] font-semibold tracking-widest uppercase"
              style={{ background: 'rgba(167,139,250,0.1)', border: '1px solid rgba(167,139,250,0.25)', color: '#C084FC' }}
            >
              ⚡ Simple Process
            </span>
            <h2
              className="font-sans font-extrabold tracking-[-0.03em] text-text-primary mb-4"
              style={{ fontSize: 'clamp(1.8rem, 3.5vw, 2.6rem)' }}
            >
              From Bug to{' '}
              <span className="gradient-text">Breakthrough</span>
              {' '}in 3 Steps
            </h2>
            <p className="font-mono text-text-muted text-[0.9rem] max-w-[520px] mx-auto">
              No sign-up. No credit card. Just paste and learn.
            </p>
          </div>

          {/* Steps */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            {/* Connecting dashed line (desktop) */}
            <div
              className="hidden md:block absolute top-[52px] left-[calc(16.67%+24px)] right-[calc(16.67%+24px)] h-px"
              style={{
                background: 'linear-gradient(90deg, rgba(59,158,255,0.4), rgba(167,139,250,0.4), rgba(249,115,22,0.4))',
                maskImage: 'repeating-linear-gradient(90deg, black 0, black 6px, transparent 6px, transparent 14px)',
              }}
              aria-hidden="true"
            />

            {STEPS.map((step, index) => (
              <ScrollReveal key={step.number} delay={index * 120}>
                <div
                  className="relative flex flex-col items-center text-center p-8 rounded-2xl transition-all duration-300 hover:-translate-y-2 group"
                  style={{
                    background: 'var(--bg-surface)',
                    border: `1px solid ${step.dim.replace('0.1', '0.2')}`,
                  }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLElement).style.boxShadow = `0 20px 48px ${step.glow.replace('0.35', '0.2')}, 0 0 0 1px ${step.dim}`;
                    (e.currentTarget as HTMLElement).style.borderColor = step.dim.replace('0.1', '0.4');
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLElement).style.boxShadow = '';
                    (e.currentTarget as HTMLElement).style.borderColor = step.dim.replace('0.1', '0.2');
                  }}
                >
                  {/* Step number circle */}
                  <div
                    className="relative w-16 h-16 rounded-full flex items-center justify-center mb-6 text-2xl transition-transform duration-300 group-hover:scale-110"
                    style={{
                      background: `radial-gradient(circle at 30% 30%, ${step.color}30, ${step.dim})`,
                      border: `2px solid ${step.color}50`,
                      boxShadow: `0 0 24px ${step.glow}`,
                    }}
                  >
                    <span aria-hidden="true">{step.icon}</span>
                    {/* Step number badge */}
                    <span
                      className="absolute -top-1 -right-1 w-6 h-6 rounded-full flex items-center justify-center font-mono font-bold text-[0.6rem]"
                      style={{ background: step.color, color: '#000' }}
                    >
                      {step.number.slice(1)}
                    </span>
                  </div>

                  <h3
                    className="font-sans font-bold text-[1.2rem] mb-3 text-text-primary"
                  >
                    {step.title}
                  </h3>
                  <p className="font-mono text-text-secondary text-[0.85rem] leading-relaxed">
                    {step.description}
                  </p>

                  {/* Colored bottom line */}
                  <div
                    className="absolute bottom-0 left-6 right-6 h-[2px] rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                    style={{ background: `linear-gradient(90deg, transparent, ${step.color}, transparent)` }}
                    aria-hidden="true"
                  />
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
}

export default HowItWorks;
