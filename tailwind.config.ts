import type { Config } from 'tailwindcss'

const config: Config = {
  darkMode: ['class'],
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Design system tokens
        accent: {
          DEFAULT: '#0D9373',
          hover: '#0B7A60',
          muted: 'rgba(13, 147, 115, 0.12)',
        },
        status: {
          success: '#10B981',
          error: '#EF4444',
          warning: '#F59E0B',
        },
        // Light mode
        light: {
          bg: '#FFFFFF',
          surface: '#FFFFFF',
          text: '#111827',
          border: '#E5E7EB',
          muted: '#6B7280',
          scratchpad: '#F5F6F8',
        },
        // Dark mode
        dark: {
          bg: '#0F1117',
          surface: '#1A1D27',
          text: '#F9FAFB',
          border: '#2D3748',
          muted: '#9CA3AF',
          scratchpad: '#1A1D27',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['Fira Code', 'Fira Mono', 'monospace'],
      },
      fontSize: {
        scratchpad: ['14px', { lineHeight: '1.7' }],
      },
      borderRadius: {
        widget: '8px',
        scratchpad: '0px',
      },
      boxShadow: {
        widget: '0 1px 3px rgba(0,0,0,0.08)',
        'widget-dark': '0 1px 3px rgba(0,0,0,0.24)',
      },
      spacing: {
        'widget-pad': '16px',
        'item-gap': '8px',
        'section-gap': '24px',
      },
      backgroundImage: {
        'grid-pattern':
          'radial-gradient(circle, rgba(13,147,115,0.04) 1px, transparent 1px)',
      },
      backgroundSize: {
        'grid-pattern': '32px 32px',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
}

export default config
