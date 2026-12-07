import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        surface: {
          DEFAULT: '#f7f9fb',
          lowest: '#ffffff',
          low: '#f2f4f6',
          container: '#eceef0',
          high: '#e6e8ea',
          highest: '#e0e3e5',
        },
        'on-surface': '#191c1e',
        'on-surface-variant': '#3e4947',
        outline: '#6e7977',
        'outline-variant': '#bdc9c6',
        primary: {
          DEFAULT: '#0f766e',
          dark: '#005c55',
          light: '#a3faef',
          soft: '#e0f2ef',
        },
        secondary: { DEFAULT: '#2563eb', soft: '#dbe1ff' },
        status: {
          verde: '#16a34a',
          'verde-texto': '#166534',
          'verde-fundo': '#dcfce7',
          amarelo: '#eab308',
          'amarelo-texto': '#854d0e',
          'amarelo-fundo': '#fef9c3',
          vermelho: '#dc2626',
          'vermelho-texto': '#991b1b',
          'vermelho-fundo': '#fee2e2',
          critico: '#7f1d1d',
          'critico-fundo': '#fecaca',
        },
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        DEFAULT: '0.5rem',
        md: '0.75rem',
        lg: '1rem',
        xl: '1.5rem',
      },
      boxShadow: {
        raised: '0px 4px 12px rgba(15, 23, 42, 0.06)',
        floating: '0px 12px 32px rgba(15, 23, 42, 0.12)',
      },
    },
  },
  plugins: [],
};

export default config;
