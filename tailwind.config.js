/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        canvas: '#F6F6F2',
        card: '#FFFFFF',
        ink: {
          900: '#111111',
          800: '#222222',
          700: '#3D3D3D',
          500: '#6B7280',
          300: '#D1D5DB',
          100: '#F3F4F6',
        },
        brutal: {
          yellow: '#FFE600',
          amber: '#F59E0B',
          red: '#FF4D4D',
          crimson: '#DC2626',
          green: '#10B981',
          emerald: '#059669',
          blue: '#3B82F6',
          purple: '#8B5CF6',
        },
      },
      boxShadow: {
        brutal: '4px 4px 0px #111111',
        'brutal-sm': '2px 2px 0px #111111',
        'brutal-lg': '6px 6px 0px #111111',
        'brutal-xl': '8px 8px 0px #111111',
        'brutal-hover': '1px 1px 0px #111111',
        'brutal-active': '0px 0px 0px #111111',
      },
      borderWidth: {
        3: '3px',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['JetBrains Mono', 'Menlo', 'Monaco', 'Courier New', 'monospace'],
      },
    },
  },
  plugins: [],
};
