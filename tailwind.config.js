/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: 'rgb(var(--c-hero-bg) / <alpha-value>)',
        'obsidian-soft': 'rgb(var(--c-hero-soft) / <alpha-value>)',
        'obsidian-line': 'rgb(var(--c-hero-line) / <alpha-value>)',
        moss: {
          DEFAULT: 'rgb(var(--c-hero-accent) / <alpha-value>)',
          hover: 'rgb(var(--c-hero-accent-hover) / <alpha-value>)',
          soft: 'rgb(var(--c-accent-tint) / <alpha-value>)',
        },
        gold: { DEFAULT: '#9C7A4C', soft: '#F2ECE1', deep: '#6C512D' },
        canvas: 'rgb(var(--c-canvas) / <alpha-value>)',
        surface: 'rgb(var(--c-surface) / <alpha-value>)',
        muted: 'rgb(var(--c-muted) / <alpha-value>)',
        ink: 'rgb(var(--c-ink) / <alpha-value>)',
        'ink-secondary': 'rgb(var(--c-ink-secondary) / <alpha-value>)',
        'ink-tertiary': 'rgb(var(--c-ink-tertiary) / <alpha-value>)',
        line: 'rgb(var(--c-line) / <alpha-value>)',
        'line-strong': 'rgb(var(--c-line-strong) / <alpha-value>)',
        pine: {
          DEFAULT: 'rgb(var(--c-accent) / <alpha-value>)',
          hover: 'rgb(var(--c-accent-hover) / <alpha-value>)',
          tint: 'rgb(var(--c-accent-tint) / <alpha-value>)',
          border: 'rgb(var(--c-accent-border) / <alpha-value>)',
        },
        /* Restrained semantic status tokens (flat, non-neon, non-ChatGPT-green) */
        verified: { DEFAULT: '#274C5E', tint: '#E9F0F3', border: '#B9CBD4' },
        brass: { DEFAULT: '#7A5424', tint: '#F4EDE2' },
        crimson: { DEFAULT: '#8C1D2C', tint: '#F6EAEB', border: '#DFC0C4' },
      },
      fontFamily: {
        serif: ['"Newsreader"', 'Georgia', 'serif'],
        sans: ['"DM Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        paper: '0 1px 2px rgba(28, 36, 43, 0.05), 0 6px 18px rgba(28, 36, 43, 0.06)',
        drawer: '-12px 0 36px rgba(28, 36, 43, 0.14)',
        sheet: '0 18px 48px rgba(28, 36, 43, 0.20)',
        /* Flat crisp elevation — zero glow */
        glow: '0 2px 6px rgba(28, 36, 43, 0.18), 0 16px 36px rgba(28, 36, 43, 0.28)',
      },
    },
  },
  plugins: [],
};
