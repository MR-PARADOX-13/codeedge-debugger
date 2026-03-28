// DebugIQ — Constants — Timing, breakpoints, and configuration values

// Timing constants (in milliseconds)
export const TIMING = {
  ANALYSIS_DELAY: 1800,
  TOAST_DURATION: 2500,
  ANIMATION_FAST: 180,
  ANIMATION_NORMAL: 250,
  ANIMATION_SLOW: 350,
  COUNT_UP_DURATION: 1500,
  SHAKE_DURATION: 400,
} as const;

// Breakpoints (in pixels)
export const BREAKPOINTS = {
  XS: 375,
  SM: 640,
  MD: 768,
  LG: 1024,
  XL: 1280,
  XXL: 1440,
} as const;

// Spacing values (4px base)
export const SPACING = {
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  8: 32,
  10: 40,
  12: 48,
  16: 64,
  20: 80,
  24: 96,
  32: 128,
} as const;

// Hero stats
export const HERO_STATS = [
  { value: 3, label: 'Languages Supported' },
  { value: 5, label: 'Error Types Detected' },
  { value: '∞', label: 'Learning Insights' },
] as const;

// Psychology hook stats
export const HOOK_STATS = [
  '142 errors explained today',
  '98% found their fix',
  '3 languages, 0 jargon',
] as const;

// Tab configuration
export const RESULT_TABS = [
  { id: 'quickfix', label: 'Quick Fix', icon: '⚡' },
  { id: 'why', label: 'Why It Broke', icon: '🧠' },
  { id: 'tryagain', label: 'Try Again', icon: '🎯' },
  { id: 'learn', label: 'Learn More', icon: '📚' },
  { id: 'quiz', label: 'Quiz', icon: '🏆' },
] as const;

// Severity colors
export const SEVERITY_COLORS = {
  error: 'var(--error)',
  warning: 'var(--cta)',
  suggestion: 'var(--primary)',
  // Legacy support for backward compatibility if needed
  syntax: 'var(--error)',
  runtime: 'var(--cta)',
  memory: 'var(--primary)',
} as const;

// Toast icons
export const TOAST_ICONS = {
  success: '✓',
  error: '⚠',
  info: 'ℹ',
  warning: '!',
} as const;

// Toast border colors
export const TOAST_COLORS = {
  success: 'var(--success)',
  error: 'var(--error)',
  info: 'var(--primary)',
  warning: 'var(--cta)',
} as const;
