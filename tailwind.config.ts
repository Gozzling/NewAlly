import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./src/**/*.{ts,tsx,html}'],
  darkMode: 'class',
  theme: {
    extend: {
      // Custom type scale aligned with design principles
      // caption: small UI labels, body: main copy, subheading: secondary headings, heading: primary section titles, display: large page headings
      fontSize: {
        caption: ['0.75rem', { lineHeight: '1.2', letterSpacing: '0.02em' }], // 12px
        body: ['1rem', { lineHeight: '1.5' }], // 16px
        subheading: ['1.125rem', { lineHeight: '1.35' }], // 18px
        heading: ['1.5rem', { lineHeight: '1.3', fontWeight: '700' }], // 24px
        display: ['2rem', { lineHeight: '1.2', fontWeight: '700' }], // 32px
      },
      colors: {
        ally: {
          bg:      'var(--color-ally-bg)',
          card:    'var(--color-ally-card)',
          accent:  'var(--color-ally-accent)',
          accentDark: 'var(--color-ally-accent-dark)',
          accentLight: 'var(--color-ally-accent-light)',
          text:    'var(--color-ally-text)',
          textDim:   'var(--color-ally-text-dim)',
          muted:   'var(--color-ally-muted)',
          border:  'var(--color-ally-border)',
          borderBright: 'var(--color-ally-border-bright)',
          hover:   'var(--color-ally-hover)',
          chrome:  'var(--color-ally-chrome)',
          elevated:'var(--color-ally-elevated)',
          inactive:'var(--color-ally-inactive)',
          label:   'var(--color-ally-label)',
          surface0: 'var(--color-ally-surface0)',
          surface1: 'var(--color-ally-surface1)',
          surface2: 'var(--color-ally-surface2)',
          placementFirst: 'var(--color-placement-first)',
          placementTop4: 'var(--color-placement-top4)',
          placementBot4: 'var(--color-placement-bot4)',
          success: '#10b981',
          warning: '#f59e0b',
          error:   '#ef4444',
          gradientPrimary: 'from-[var(--color-ally-accent)] to-[var(--color-ally-accent)]',
          gradientSecondary: 'from-[#10b981] to-[#059669]',
        },
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        display: ['Rajdhani', 'sans-serif'], // for headings / logo
        numbers: ['Space Grotesk', 'monospace'], // for stats/costs/damage
      },
      borderRadius: {
        card: '12px',
        pill: '9999px',
      },
      perspective: {
        card: '1100px',
        tight: '800px',
      },
      boxShadow: {
        accent: '0 0 12px color-mix(in srgb, var(--color-ally-accent) 25%, transparent)',
        accentStrong: '0 0 20px color-mix(in srgb, var(--color-ally-accent) 40%, transparent), 0 0 40px color-mix(in srgb, var(--color-ally-accent) 20%, transparent)',
        card:   '0 2px 8px rgba(0, 0, 0, 0.4)',
        cardHover: '0 4px 16px rgba(0, 0, 0, 0.5)',
        inner: 'inset 0 2px 4px rgba(0, 0, 0, 0.6)',
        card3d:
          '0 1px 0 color-mix(in srgb, var(--color-ally-border-bright) 45%, transparent), 0 4px 0 color-mix(in srgb, #000 35%, transparent), 0 14px 32px color-mix(in srgb, #000 70%, transparent)',
        card3dHover:
          '0 1px 0 color-mix(in srgb, var(--color-ally-accent) 50%, transparent), 0 8px 0 color-mix(in srgb, #000 40%, transparent), 0 22px 48px color-mix(in srgb, #000 75%, transparent), 0 0 28px color-mix(in srgb, var(--color-ally-accent) 22%, transparent)',
        tierS:
          '0 0 20px color-mix(in srgb, var(--color-placement-first) 35%, transparent), 0 14px 32px color-mix(in srgb, #000 70%, transparent)',
        tierA:
          '0 0 16px color-mix(in srgb, var(--color-placement-top4) 28%, transparent), 0 12px 28px color-mix(in srgb, #000 65%, transparent)',
      },
      keyframes: {
        pulse: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.7' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        wiggle: {
          '0%, 100%': { transform: 'rotate(0deg)' },
          '15%': { transform: 'rotate(-5deg)' },
          '30%': { transform: 'rotate(5deg)' },
          '45%': { transform: 'rotate(-3deg)' },
          '60%': { transform: 'rotate(3deg)' },
        },
        'ally-page-in': {
          from: { opacity: '0', transform: 'translateY(6px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'ally-dropdown-in': {
          from: { opacity: '0', transform: 'translateY(-6px) scale(0.98)' },
          to: { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
        'ally-card-rise': {
          from: {
            opacity: '0',
            transform: 'translateY(18px) rotateX(10deg) scale(0.97)',
          },
          to: {
            opacity: '1',
            transform: 'translateY(0) rotateX(0) scale(1)',
          },
        },
        'ally-shine-sweep': {
          '0%': { transform: 'translateX(-120%) skewX(-14deg)', opacity: '0' },
          '35%': { opacity: '0.55' },
          '100%': { transform: 'translateX(220%) skewX(-14deg)', opacity: '0' },
        },
        'ally-stat-pop': {
          from: { opacity: '0', transform: 'translateY(10px) scale(0.96)' },
          to: { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
        'ally-sidebar-slide': {
          from: { opacity: '0', transform: 'translateX(-14px)' },
          to: { opacity: '1', transform: 'translateX(0)' },
        },
      },
      animation: {
        pulse: 'pulse 3s ease-in-out infinite',
        shimmer: 'shimmer 3s linear infinite',
        float: 'float 6s ease-in-out infinite',
        wiggle: 'wiggle 2s ease-in-out infinite',
        'ally-page-in': 'ally-page-in 0.18s ease-out',
        'ally-dropdown-in': 'ally-dropdown-in 0.18s ease-out',
        'ally-card-rise': 'ally-card-rise 0.45s cubic-bezier(0.22, 1, 0.36, 1) both',
        'ally-shine-sweep': 'ally-shine-sweep 0.85s ease-out',
        'ally-stat-pop': 'ally-stat-pop 0.4s cubic-bezier(0.22, 1, 0.36, 1) both',
        'ally-sidebar-slide': 'ally-sidebar-slide 0.35s cubic-bezier(0.22, 1, 0.36, 1) both',
      },
    },
  },
  plugins: [],
}

export default config
