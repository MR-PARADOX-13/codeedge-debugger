// DebugIQ — useScrollSpy Hook — Tracks active section for navigation highlighting
'use client';

import { useState, useEffect, useCallback } from 'react';

const SECTION_IDS = ['home', 'features', 'try-it', 'languages', 'how-it-works'];
const THRESHOLD = 0.35;

export function useScrollSpy(): string {
  const [activeSection, setActiveSection] = useState<string>('home');

  const handleIntersect = useCallback((entries: IntersectionObserverEntry[]) => {
    const visibleEntries = entries.filter((entry) => entry.isIntersecting);
    
    if (visibleEntries.length > 0) {
      // Sort by intersection ratio and pick the most visible
      const mostVisible = visibleEntries.reduce((prev, current) => 
        current.intersectionRatio > prev.intersectionRatio ? current : prev
      );
      
      const sectionId = mostVisible.target.id;
      if (sectionId && SECTION_IDS.includes(sectionId)) {
        setActiveSection(sectionId);
      }
    }
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(handleIntersect, {
      threshold: THRESHOLD,
      rootMargin: '-60px 0px 0px 0px', // Account for fixed navbar
    });

    // Observe all sections
    SECTION_IDS.forEach((id) => {
      const element = document.getElementById(id);
      if (element) {
        observer.observe(element);
      }
    });

    return () => {
      observer.disconnect();
    };
  }, [handleIntersect]);

  return activeSection;
}

export default useScrollSpy;
