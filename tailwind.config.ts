// DebugIQ — Tailwind Configuration — Extended theme with CSS variables
import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "var(--primary)",
        "primary-dim": "var(--primary-dim)",
        "primary-glow": "var(--primary-glow)",
        cta: "var(--cta)",
        "cta-dim": "var(--cta-dim)",
        "cta-glow": "var(--cta-glow)",
        success: "var(--success)",
        "success-dim": "var(--success-dim)",
        error: "var(--error)",
        "error-dim": "var(--error-dim)",
        "error-border": "var(--error-border)",
        "bg-base": "var(--bg-base)",
        "bg-surface": "var(--bg-surface)",
        "bg-raised": "var(--bg-raised)",
        "bg-code": "var(--bg-code)",
        "text-primary": "var(--text-primary)",
        "text-secondary": "var(--text-secondary)",
        "text-muted": "var(--text-muted)",
        "border-subtle": "var(--border-subtle)",
        "border-mid": "var(--border-mid)",
        "border-accent": "var(--border-accent)",
      },
      fontFamily: {
        heading: ["var(--font-sans)", "sans-serif"],
        body: ["var(--font-mono)", "monospace"],
        sans: ["var(--font-sans)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      animation: {
        "pulse-dot": "pulseDot 2s ease-in-out infinite",
        shimmer: "shimmer 1.5s linear infinite",
        "bounce-arrow": "bounceArrow 2.2s ease-in-out infinite",
        "count-up": "countUp 1.5s ease-out forwards",
        shake: "shake 0.4s ease-in-out",
        "spin-slow": "spinSlow 0.8s linear infinite",
        confetti: "confettiBurst 0.8s ease-out forwards",
        "drift-a": "driftA 18s ease-in-out infinite alternate",
        "drift-b": "driftB 24s ease-in-out infinite alternate",
        "drift-c": "driftC 20s ease-in-out infinite alternate",
        "pulse-glow": "pulseGlow 2s ease-in-out infinite",
        "slide-in-right": "slideInRight 0.3s ease-out forwards",
        "slide-out-right": "slideOutRight 0.3s ease-out forwards",
      },
      keyframes: {
        pulseDot: {
          "0%, 100%": { transform: "scale(1)", opacity: "0.8" },
          "50%": { transform: "scale(1.4)", opacity: "1" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        bounceArrow: {
          "0%, 100%": { transform: "translateY(0)", opacity: "0.4" },
          "50%": { transform: "translateY(8px)", opacity: "1" },
        },
        countUp: {
          from: { opacity: "0", transform: "translateY(10px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        shake: {
          "0%, 100%": { transform: "translateX(0)" },
          "20%, 60%": { transform: "translateX(-6px)" },
          "40%, 80%": { transform: "translateX(6px)" },
        },
        spinSlow: {
          to: { transform: "rotate(360deg)" },
        },
        confettiBurst: {
          "0%": { transform: "scale(0) rotate(0deg)", opacity: "1" },
          "100%": { transform: "scale(1) rotate(180deg)", opacity: "0" },
        },
        driftA: {
          to: { transform: "translate(50px, 35px)" },
        },
        driftB: {
          to: { transform: "translate(-35px, 55px)" },
        },
        driftC: {
          to: { transform: "translate(25px, -45px)" },
        },
        pulseGlow: {
          "0%, 100%": { boxShadow: "0 4px 16px var(--cta-glow)" },
          "50%": { boxShadow: "0 4px 28px var(--cta-glow)" },
        },
        slideInRight: {
          from: { transform: "translateX(120%)", opacity: "0" },
          to: { transform: "translateX(0)", opacity: "1" },
        },
        slideOutRight: {
          from: { transform: "translateX(0)", opacity: "1" },
          to: { transform: "translateX(120%)", opacity: "0" },
        },
      },
      screens: {
        xs: "375px",
        sm: "640px",
        md: "768px",
        lg: "1024px",
        xl: "1280px",
        "2xl": "1440px",
      },
    },
  },
  plugins: [],
};

export default config;
