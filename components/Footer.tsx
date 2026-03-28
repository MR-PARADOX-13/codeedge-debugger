// DebugIQ — Footer Component — Premium 3-column layout with gradient top line and social icons
'use client';

import { useCallback } from 'react';
import { NAV_LINKS } from '@/lib/mockData';

const SOCIAL_LINKS = [
  {
    name: 'GitHub',
    href: 'https://github.com',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0 1 12 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z" />
      </svg>
    ),
  },
  {
    name: 'Twitter / X',
    href: 'https://twitter.com',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    ),
  },
  {
    name: 'Discord',
    href: 'https://discord.com',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
        <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
      </svg>
    ),
  },
];

export function Footer() {
  const handleNavClick = useCallback((href: string) => {
    const element = document.querySelector(href);
    if (element) element.scrollIntoView({ behavior: 'smooth' });
  }, []);

  return (
    <footer className="relative overflow-hidden">
      {/* Gradient aurora top border */}
      <div
        className="h-[2px] w-full"
        style={{ background: 'linear-gradient(90deg, transparent 0%, #3B9EFF 25%, #A855F7 50%, #F97316 75%, transparent 100%)' }}
        aria-hidden="true"
      />

      {/* Subtle background */}
      <div
        className="py-14 px-6"
        style={{ background: 'var(--bg-surface)' }}
      >
        {/* Aurora glow */}
        <div
          className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-[200px] rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(ellipse, rgba(59,158,255,0.06), transparent 70%)', filter: 'blur(30px)' }}
          aria-hidden="true"
        />

        <div className="relative max-w-[1200px] mx-auto">
          {/* Three-column grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 mb-10">
            {/* Col 1: Brand */}
            <div>
              <div className="flex items-center gap-2.5 mb-4">
                <span
                  className="flex items-center justify-center w-8 h-8 rounded-lg text-sm font-black"
                  style={{
                    background: 'linear-gradient(135deg, rgba(59,158,255,0.2), rgba(167,139,250,0.15))',
                    border: '1px solid rgba(59,158,255,0.3)',
                    color: '#74BCFF',
                    fontFamily: 'var(--font-mono)',
                  }}
                >
                  {'{}'}
                </span>
                <span className="font-sans font-bold text-lg text-text-primary">
                  Debug<span className="gradient-text">IQ</span>
                </span>
              </div>
              <p className="font-mono text-text-muted text-[0.8rem] leading-relaxed max-w-[240px]">
                Built for students who want to understand, not just copy-paste fixes.
              </p>
              {/* Social icons */}
              <div className="flex items-center gap-3 mt-5">
                {SOCIAL_LINKS.map((social) => (
                  <a
                    key={social.name}
                    href={social.href}
                    aria-label={social.name}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center w-9 h-9 rounded-lg text-text-muted transition-all duration-200 focus-ring"
                    style={{ background: 'var(--bg-raised)', border: '1px solid var(--border-mid)' }}
                    onMouseEnter={(e) => {
                      (e.currentTarget as HTMLElement).style.color = 'var(--primary)';
                      (e.currentTarget as HTMLElement).style.borderColor = 'rgba(59,158,255,0.4)';
                      (e.currentTarget as HTMLElement).style.boxShadow = '0 0 12px rgba(59,158,255,0.2)';
                    }}
                    onMouseLeave={(e) => {
                      (e.currentTarget as HTMLElement).style.color = '';
                      (e.currentTarget as HTMLElement).style.borderColor = 'var(--border-mid)';
                      (e.currentTarget as HTMLElement).style.boxShadow = '';
                    }}
                  >
                    {social.icon}
                  </a>
                ))}
              </div>
            </div>

            {/* Col 2: Navigation */}
            <div>
              <h3 className="font-sans font-bold text-text-primary text-[0.85rem] tracking-wider uppercase mb-4">
                Navigate
              </h3>
              <ul className="space-y-2.5">
                {NAV_LINKS.map((link) => (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      onClick={(e) => { e.preventDefault(); handleNavClick(link.href); }}
                      className="font-sans text-[0.85rem] text-text-muted transition-all duration-200 hover:text-primary focus-ring rounded group flex items-center gap-2"
                    >
                      <span className="w-0 group-hover:w-3 h-px bg-primary transition-all duration-200" aria-hidden="true" />
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Col 3: Languages */}
            <div>
              <h3 className="font-sans font-bold text-text-primary text-[0.85rem] tracking-wider uppercase mb-4">
                Supported Languages
              </h3>
              <div className="space-y-2.5">
                {[
                  { name: 'Python', icon: 'Py', color: '#3776AB' },
                  { name: 'Java', icon: '☕', color: '#F89820' },
                  { name: 'C', icon: '⚙️', color: '#A8B9CC' },
                  { name: 'More coming soon...', icon: '✨', color: 'var(--text-muted)' },
                ].map((lang) => (
                  <div key={lang.name} className="flex items-center gap-2.5">
                    <span className="text-base" aria-hidden="true">{lang.icon}</span>
                    <span
                      className="font-mono text-[0.8rem]"
                      style={{ color: lang.color === 'var(--text-muted)' ? 'var(--text-muted)' : 'var(--text-secondary)' }}
                    >
                      {lang.name}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Bottom bar */}
          <div
            className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3"
            style={{ borderTop: '1px solid var(--border-subtle)' }}
          >
            <p className="font-mono text-text-muted text-[0.72rem]">
              © 2025 DebugIQ — Made with{' '}
              <span className="text-red-400" aria-label="love">❤️</span>{' '}
              for curious students
            </p>
            <p className="font-mono text-text-muted text-[0.72rem]">
              Free forever for students
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
