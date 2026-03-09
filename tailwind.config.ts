import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        pos: {
          primary: '#2563EB',
          'primary-dark': '#1D4ED8',
          success: '#16A34A',
          warning: '#D97706',
          danger: '#DC2626',
          bg: '#F1F5F9',
          surface: '#FFFFFF',
          text: '#0F172A',
          'text-secondary': '#64748B',
          border: '#E2E8F0',
        },
      },
      fontSize: {
        'pos-xs': ['0.75rem', { lineHeight: '1rem' }],
        'pos-sm': ['0.875rem', { lineHeight: '1.25rem' }],
        'pos-base': ['1rem', { lineHeight: '1.5rem' }],
        'pos-lg': ['1.125rem', { lineHeight: '1.75rem' }],
        'pos-xl': ['1.25rem', { lineHeight: '1.75rem' }],
        'pos-2xl': ['1.5rem', { lineHeight: '2rem' }],
        'pos-3xl': ['1.875rem', { lineHeight: '2.25rem' }],
      },
      minHeight: {
        'touch': '48px',
      },
      minWidth: {
        'touch': '48px',
      },
    },
  },
  plugins: [],
};

export default config;
