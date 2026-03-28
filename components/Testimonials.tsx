// DebugIQ — Testimonials Component — Infinite scrolling student testimonials marquee
'use client';

const TESTIMONIALS = [
  {
    name: 'Priya S.',
    school: 'CS101 @ MIT',
    initials: 'PS',
    color: '#3B9EFF',
    stars: 5,
    quote: 'DebugIQ explained my NullPointerException better than my TA did. Literally saved my assignment.',
  },
  {
    name: 'Marcus J.',
    school: 'Data Structures @ UT',
    initials: 'MJ',
    color: '#A855F7',
    stars: 5,
    quote: 'I copy-pasted my segfault code and got a perfect explanation with a fix. This is the tool I needed freshman year.',
  },
  {
    name: 'Aiko T.',
    school: 'Python Bootcamp',
    initials: 'AT',
    color: '#22C55E',
    stars: 5,
    quote: 'The "Why It Broke" tab is genius. I finally understand recursion errors instead of just fixing them blindly.',
  },
  {
    name: 'Diego R.',
    school: 'Algorithms @ Stanford',
    initials: 'DR',
    color: '#F97316',
    stars: 5,
    quote: 'Used it for 3 weeks during finals. Went from Ds to Bs in my programming course. Not even joking.',
  },
  {
    name: 'Fatima A.',
    school: 'Intro to CS @ UCLA',
    initials: 'FA',
    color: '#06B6D4',
    stars: 5,
    quote: 'The quiz feature is amazing! It tests if you actually understood the fix, not just copy-pasted it.',
  },
  {
    name: 'Liam K.',
    school: 'Software Eng @ Georgia Tech',
    initials: 'LK',
    color: '#EAB308',
    stars: 5,
    quote: 'DebugIQ caught a memory leak in my C code that I missed for 2 days. Absolute game changer.',
  },
];

function StarRating({ count }: { count: number }) {
  return (
    <div className="flex gap-0.5 mb-3">
      {Array.from({ length: count }).map((_, i) => (
        <span key={i} className="text-yellow-400 text-sm" aria-hidden="true">★</span>
      ))}
    </div>
  );
}

function TestimonialCard({ t }: { t: typeof TESTIMONIALS[number] }) {
  return (
    <div
      className="shrink-0 w-[320px] mx-3 p-5 rounded-2xl"
      style={{
        background: 'var(--bg-surface)',
        border: '1px solid var(--border-subtle)',
        boxShadow: '0 8px 24px rgba(0,0,0,0.3)',
      }}
    >
      <StarRating count={t.stars} />
      <p className="font-mono text-text-secondary text-[0.82rem] leading-relaxed mb-4 italic">
        &ldquo;{t.quote}&rdquo;
      </p>
      <div className="flex items-center gap-3">
        <span
          className="w-9 h-9 rounded-full flex items-center justify-center font-sans font-bold text-[0.7rem] shrink-0"
          style={{ background: `${t.color}25`, color: t.color, border: `1px solid ${t.color}40` }}
        >
          {t.initials}
        </span>
        <div>
          <p className="font-sans font-semibold text-[0.85rem] text-text-primary">{t.name}</p>
          <p className="font-mono text-[0.7rem] text-text-muted">{t.school}</p>
        </div>
      </div>
    </div>
  );
}

export function Testimonials() {
  // Double the array to create seamless loop
  const doubled = [...TESTIMONIALS, ...TESTIMONIALS];

  return (
    <section
      id="testimonials"
      className="relative py-20 overflow-hidden"
      style={{ borderTop: '1px solid var(--border-subtle)' }}
    >
      {/* Fade edges */}
      <div
        className="absolute left-0 top-0 bottom-0 w-24 z-10 pointer-events-none"
        style={{ background: 'linear-gradient(90deg, var(--bg-base), transparent)' }}
        aria-hidden="true"
      />
      <div
        className="absolute right-0 top-0 bottom-0 w-24 z-10 pointer-events-none"
        style={{ background: 'linear-gradient(-90deg, var(--bg-base), transparent)' }}
        aria-hidden="true"
      />

      <div className="max-w-[1200px] mx-auto px-6 text-center mb-10">
        <span
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full mb-5 font-mono text-[0.75rem] font-semibold tracking-widest uppercase"
          style={{ background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.25)', color: '#4ADE80' }}
        >
          ⭐ Student Reviews
        </span>
        <h2
          className="font-sans font-extrabold tracking-[-0.03em] text-text-primary"
          style={{ fontSize: 'clamp(1.6rem, 3vw, 2.4rem)' }}
        >
          Loved by Students <span className="gradient-text">Everywhere</span>
        </h2>
      </div>

      {/* Marquee row 1 */}
      <div className="flex mb-4 select-none" aria-hidden="true">
        <div className="flex animate-marquee">
          {doubled.map((t, i) => (
            <TestimonialCard key={`a-${i}`} t={t} />
          ))}
        </div>
      </div>

      {/* Marquee row 2 (reverse) */}
      <div className="flex select-none" aria-hidden="true">
        <div className="flex animate-marquee-reverse">
          {[...doubled].reverse().map((t, i) => (
            <TestimonialCard key={`b-${i}`} t={t} />
          ))}
        </div>
      </div>

      {/* Accessible text version */}
      <div className="sr-only">
        <h3>Student testimonials</h3>
        {TESTIMONIALS.map((t) => (
          <blockquote key={t.name}>
            <p>{t.quote}</p>
            <footer>{t.name}, {t.school}</footer>
          </blockquote>
        ))}
      </div>
    </section>
  );
}

export default Testimonials;
