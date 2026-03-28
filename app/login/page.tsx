'use client';

import Link from 'next/link';
import { Navbar } from '@/components/Navbar';

export default function LoginPage() {
  return (
    <>
      <Navbar />
      <main className="relative min-h-screen flex items-center justify-center py-20 px-6 bg-bg-base overflow-hidden">
        {/* Login Card */}
        <div
          className="relative z-10 w-full max-w-md rounded-2xl bg-bg-surface p-8 shadow-[0_8px_30px_rgba(0,0,0,0.5)] border border-border-subtle"
        >
          <div className="text-center mb-8">
            <h1 className="font-heading font-bold text-3xl mb-2 text-text-primary">
              Welcome back
            </h1>
            <p className="font-sans text-sm text-text-secondary">
              Log in to continue debugging smarter.
            </p>
          </div>

          <form className="space-y-5">
            <div>
              <label htmlFor="email" className="block font-sans font-medium text-sm text-text-primary mb-1.5">
                Email Address
              </label>
              <input
                id="email"
                type="email"
                placeholder="student@university.edu"
                className="w-full px-4 py-3 rounded-lg bg-bg-base border border-border-mid text-text-primary placeholder:text-text-muted focus-ring transition-colors duration-200"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="password" className="block font-sans font-medium text-sm text-text-primary">
                  Password
                </label>
                <Link href="#" className="font-sans text-sm text-primary hover:underline transition-colors">
                  Forgot?
                </Link>
              </div>
              <input
                id="password"
                type="password"
                placeholder="••••••••"
                className="w-full px-4 py-3 rounded-lg bg-bg-base border border-border-mid text-text-primary placeholder:text-text-muted focus-ring transition-colors duration-200"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3.5 mt-2 font-sans font-medium text-sm rounded-lg transition-all duration-200 focus-ring hover:-translate-y-px bg-cta text-white shadow-[0_4px_16px_var(--cta-glow)] hover:shadow-[0_4px_24px_var(--cta-glow)]"
            >
              Sign In
            </button>
          </form>

          {/* Social Auth Divider */}
          <div className="flex items-center gap-3 my-6">
            <div className="flex-1 h-px bg-border-subtle" />
            <span className="font-sans text-xs text-text-muted uppercase tracking-wider font-semibold">or</span>
            <div className="flex-1 h-px bg-border-subtle" />
          </div>

          {/* Social Buttons */}
          <div className="grid grid-cols-2 gap-3">
            <button
              className="flex items-center justify-center gap-2 py-3 rounded-lg border border-border-subtle bg-bg-surface hover:bg-bg-raised transition-colors duration-200 focus-ring hover:-translate-y-px"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" className="text-text-primary">
                <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0 1 12 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z" />
              </svg>
              <span className="font-sans font-medium text-sm text-text-primary">GitHub</span>
            </button>
            <button
              className="flex items-center justify-center gap-2 py-3 rounded-lg border border-border-subtle bg-bg-surface hover:bg-bg-raised transition-colors duration-200 focus-ring hover:-translate-y-px"
            >
              <svg width="18" height="18" viewBox="0 0 48 48" className="text-text-primary">
                <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
                <path fill="none" d="M0 0h48v48H0z" />
              </svg>
              <span className="font-sans font-medium text-sm text-text-primary">Google</span>
            </button>
          </div>

          <p className="mt-8 text-center font-sans text-sm text-text-secondary">
            Don&apos;t have an account?{' '}
            <Link href="#" className="font-sans font-medium text-sm text-primary hover:underline transition-colors ml-1">
              Sign up
            </Link>
          </p>
        </div>
      </main>
    </>
  );
}
