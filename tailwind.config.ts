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
        display: ['"Archivo Black"', 'Impact', '"Arial Black"', 'sans-serif'],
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
        ink: {
          DEFAULT: '#111111',
          muted: '#3F3F3C',
          subtle: '#6B6A65',
        },
        paper: {
          DEFAULT: '#FAF8F4',
          pure: '#FFFFFF',
          warm: '#F2EFE8',
          border: '#E4DFD4',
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
