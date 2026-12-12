import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Barlow Condensed"', '"Archivo Black"', 'Impact', 'sans-serif'],
        wordmark: ['"Archivo Black"', 'Impact', 'sans-serif'],
        serifAccent: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: [
          '"Plus Jakarta Sans"',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          'Roboto',
          'sans-serif',
        ],
        arabic: ['"Noto Sans Arabic"', '"Segoe UI"', 'Tahoma', 'Arial', 'sans-serif'],
      },
      colors: {
        brand: {
          DEFAULT: '#EF7A1B',
          hover: '#D96810',
          soft: '#FFF1E5',
          glow: '#FF9A44',
        },
        charcoal: {
          DEFAULT: '#141312',
          card: '#1B1917',
          elevated: '#24211E',
          border: '#2E2B28',
        },
        ink: {
          DEFAULT: '#141312',
          muted: '#4A4744',
          subtle: '#75716B',
        },
        paper: {
          DEFAULT: '#FAF8F5',
          pure: '#FFFFFF',
          warm: '#F3EFE9',
          border: '#E6E1D8',
        },
      },
      boxShadow: {
        card: '0 1px 2px rgba(17, 17, 17, 0.05), 0 8px 24px -12px rgba(17, 17, 17, 0.12)',
        ink: '4px 4px 0px #111111',
        'ink-sm': '2px 2px 0px #111111',
      },
    },
  },
  plugins: [],
};

export default config;
