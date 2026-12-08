import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        surface: {
          DEFAULT: '#f6f1e7',
          lowest: '#ffffff',
          low: '#f3ede2',
          container: '#ece4d6',
          high: '#e6dccb',
          highest: '#ddd1bd',
        },
        'on-surface': '#1f2918',
        'on-surface-variant': '#4f5745',
        outline: '#7c826f',
        'outline-variant': '#d3cab8',
        primary: {
          DEFAULT: '#557a2b',
          dark: '#3e5a1e',
          darker: '#2b3f14',
          light: '#cfe0a8',
          soft: '#edf3e0',
        },
        secondary: { DEFAULT: '#8a5a2b', soft: '#f3e6d4' },
        status: {
          verde: '#5d8f1c',
          'verde-texto': '#3b5e10',
          'verde-fundo': '#eaf4d6',
          amarelo: '#d39b12',
          'amarelo-texto': '#7a5208',
          'amarelo-fundo': '#fdf1cf',
          vermelho: '#c63b2b',
          'vermelho-texto': '#8f2417',
          'vermelho-fundo': '#fbe3dd',
          critico: '#7a1d12',
          'critico-fundo': '#f6cfc6',
        },
      },
      fontFamily: {
        sans: ['var(--font-lexend)', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        DEFAULT: '0.625rem',
        md: '0.875rem',
        lg: '1.25rem',
        xl: '1.75rem',
        '2xl': '2rem',
      },
      boxShadow: {
        raised: '0px 1px 2px rgba(43, 63, 20, 0.04), 0px 8px 24px rgba(43, 63, 20, 0.07)',
        floating: '0px 18px 40px rgba(43, 63, 20, 0.16)',
      },
    },
  },
  plugins: [],
};

export default config;
