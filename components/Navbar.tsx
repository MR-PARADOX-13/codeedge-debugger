// DebugIQ — Navbar Component — Premium glassmorphic navigation with gradient logo & animated CTA
'use client';

import { useState, useEffect, useCallback } from 'react';
import { useScrollSpy } from '@/hooks/useScrollSpy';
import { NAV_LINKS } from '@/lib/mockData';

export function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const activeSection = useScrollSpy();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [isMobileMenuOpen]);

  const handleNavClick = useCallback((href: string) => {
    setIsMobileMenuOpen(false);
    const element = document.querySelector(href);
    if (element) element.scrollIntoView({ behavior: 'smooth' });
  }, []);

  const handleCtaClick = useCallback(() => {
    setIsMobileMenuOpen(false);
    const element = document.querySelector('#try-it');
    if (element) element.scrollIntoView({ behavior: 'smooth' });
  }, []);

  return (
    <>
      <nav
        className={`fixed top-0 left-0 right-0 z-[100] h-[64px] transition-all duration-500`}
        style={{
          backdropFilter: 'blur(28px) saturate(200%)',
          WebkitBackdropFilter: 'blur(28px) saturate(200%)',
          background: isScrolled
            ? 'rgba(7,11,20,0.88)'
            : 'rgba(7,11,20,0.6)',
          borderBottom: isScrolled
            ? '1px solid rgba(59,158,255,0.18)'
            : '1px solid rgba(255,255,255,0.06)',
          boxShadow: isScrolled
            ? '0 4px 40px rgba(0,0,0,0.4), 0 0 0 1px rgba(59,158,255,0.08)'
            : 'none',
        }}
      >
        <div className="max-w-[1200px] mx-auto px-6 h-full flex items-center justify-between">
          {/* Logo */}
          <a
            href="#home"
            onClick={(e) => { e.preventDefault(); handleNavClick('#home'); }}
            className="flex items-center gap-2.5 focus-ring rounded group"
          >
            {/* Glowing bracket icon */}
            <span
              className="flex items-center justify-center w-8 h-8 rounded-lg text-sm font-black transition-all duration-300 group-hover:scale-110"
              style={{
                background: 'linear-gradient(135deg, rgba(59,158,255,0.25), rgba(167,139,250,0.2))',
                border: '1px solid rgba(59,158,255,0.35)',
                color: '#74BCFF',
                boxShadow: '0 0 12px rgba(59,158,255,0.25)',
                fontFamily: 'var(--font-mono)',
              }}
            >
              {'{}'}
            </span>
            <span className="font-sans font-bold text-lg text-text-primary group-hover:gradient-text transition-all duration-300">
              Debug<span className="gradient-text">IQ</span>
            </span>
          </a>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map((link) => {
              const sectionId = link.href.replace('#', '');
              const isActive = activeSection === sectionId;

              return (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(e) => { e.preventDefault(); handleNavClick(link.href); }}
                  className={`relative px-4 py-2 font-sans font-semibold text-sm rounded-lg transition-all duration-200 focus-ring ${
                    isActive
                      ? 'text-primary'
                      : 'text-text-secondary hover:text-text-primary hover:bg-white/[0.04]'
                  }`}
                >
                  {link.label}
                  {/* Animated underline */}
                  <span
                    className={`absolute bottom-1 left-4 right-4 h-0.5 rounded-full bg-primary transition-all duration-300 origin-left ${
                      isActive ? 'scale-x-100 opacity-100' : 'scale-x-0 opacity-0'
                    }`}
                  />
                </a>
              );
            })}
          </div>

          {/* CTA Button (Desktop) */}
          <button
            onClick={handleCtaClick}
            className="hidden md:flex items-center gap-2 px-5 py-2.5 font-sans font-bold text-sm rounded-xl transition-all duration-300 focus-ring group"
            style={{
              background: 'linear-gradient(135deg, #F97316, #FB923C)',
              color: '#000',
              boxShadow: '0 4px 20px rgba(249,115,22,0.4)',
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLButtonElement).style.boxShadow = '0 6px 30px rgba(249,115,22,0.65)';
              (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(-1px) scale(1.03)';
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLButtonElement).style.boxShadow = '0 4px 20px rgba(249,115,22,0.4)';
              (e.currentTarget as HTMLButtonElement).style.transform = '';
            }}
          >
            Debug My Code
            <span className="transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true">→</span>
          </button>

          {/* Mobile Hamburger */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden flex flex-col justify-center items-center w-10 h-10 gap-1.5 focus-ring rounded-lg"
            aria-label={isMobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={isMobileMenuOpen}
          >
            <span className={`w-5 h-0.5 bg-text-secondary transition-all duration-300 ${isMobileMenuOpen ? 'rotate-45 translate-y-2' : ''}`} />
            <span className={`w-5 h-0.5 bg-text-secondary transition-all duration-300 ${isMobileMenuOpen ? 'opacity-0 scale-x-0' : ''}`} />
            <span className={`w-5 h-0.5 bg-text-secondary transition-all duration-300 ${isMobileMenuOpen ? '-rotate-45 -translate-y-2' : ''}`} />
          </button>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 z-[99] md:hidden"
          style={{
            background: 'rgba(7,11,20,0.97)',
            backdropFilter: 'blur(32px)',
            WebkitBackdropFilter: 'blur(32px)',
          }}
          onClick={() => setIsMobileMenuOpen(false)}
        >
          {/* Aurora orb in mobile menu */}
          <div
            className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[400px] h-[400px] rounded-full pointer-events-none"
            style={{ background: 'radial-gradient(circle, rgba(59,158,255,0.08), rgba(167,139,250,0.05), transparent 70%)' }}
            aria-hidden="true"
          />

          <div
            className="flex flex-col items-center justify-center h-full gap-8 pt-[64px]"
            onClick={(e) => e.stopPropagation()}
          >
            {NAV_LINKS.map((link, index) => {
              const sectionId = link.href.replace('#', '');
              const isActive = activeSection === sectionId;
              return (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(e) => { e.preventDefault(); handleNavClick(link.href); }}
                  className={`font-sans font-bold text-[2rem] transition-all duration-300 focus-ring rounded ${
                    isActive ? 'gradient-text' : 'text-text-primary hover:text-primary'
                  }`}
                  style={{ animationDelay: `${index * 80}ms`, animation: 'countUp 0.4s ease-out forwards', opacity: 0 }}
                >
                  {link.label}
                </a>
              );
            })}
            <button
              onClick={handleCtaClick}
              className="mt-4 px-8 py-4 font-sans font-bold text-lg rounded-xl"
              style={{
                background: 'linear-gradient(135deg, #F97316, #FB923C)',
                color: '#000',
                boxShadow: '0 4px 24px rgba(249,115,22,0.5)',
                animationDelay: `${NAV_LINKS.length * 80}ms`,
                animation: 'countUp 0.4s ease-out forwards',
                opacity: 0,
              }}
            >
              Debug My Code →
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export default Navbar;
