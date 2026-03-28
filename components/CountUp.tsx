// DebugIQ — CountUp Component — Animated number counter
'use client';

import { useState, useEffect, useRef } from 'react';

interface CountUpProps {
  end: number | string;
  duration?: number;
  className?: string;
}

export function CountUp({ end, duration = 1500, className = '' }: CountUpProps) {
  const [count, setCount] = useState<number | string>(typeof end === 'string' ? end : 0);
  const [hasAnimated, setHasAnimated] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    // If end is a string (like "∞"), just display it
    if (typeof end === 'string') {
      setCount(end);
      return;
    }

    const element = ref.current;
    if (!element || hasAnimated) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !hasAnimated) {
            setHasAnimated(true);
            
            const startTime = performance.now();
            const startValue = 0;
            const endValue = end;

            const animate = (currentTime: number) => {
              const elapsed = currentTime - startTime;
              const progress = Math.min(elapsed / duration, 1);
              
              // Ease out cubic
              const easeOut = 1 - Math.pow(1 - progress, 3);
              const currentValue = Math.floor(startValue + (endValue - startValue) * easeOut);
              
              setCount(currentValue);

              if (progress < 1) {
                requestAnimationFrame(animate);
              }
            };

            requestAnimationFrame(animate);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, [end, duration, hasAnimated]);

  return (
    <span ref={ref} className={className}>
      {count}
    </span>
  );
}

export default CountUp;
