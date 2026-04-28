/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        crisis: {
          900: '#060b16',
          800: '#0d1525',
          700: '#0f1c2d',
          600: '#162540',
          500: '#1e3154',
        },
        red: {
          400: '#ff6b6b',
          500: '#ff2d55',
          600: '#e0002e',
          700: '#b00025',
        },
        blue: {
          400: '#5ac8fa',
          500: '#007aff',
          600: '#0062cc',
        },
        green: {
          400: '#30d158',
          500: '#00c48c',
          600: '#009970',
        },
        amber: {
          400: '#ffd60a',
          500: '#ff9f0a',
          600: '#ff6b00',
        },
        purple: {
          400: '#da8fff',
          500: '#af52de',
          600: '#8944ab',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      animation: {
        'pulse-fast': 'pulse 0.8s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'slide-in-right': 'slideInRight 0.3s ease-out',
        'slide-in-up': 'slideInUp 0.4s ease-out',
        'fade-in': 'fadeIn 0.3s ease-out',
        'ping-slow': 'ping 2s cubic-bezier(0, 0, 0.2, 1) infinite',
        'glow': 'glow 2s ease-in-out infinite',
      },
      keyframes: {
        slideInRight: { from: { transform: 'translateX(100%)', opacity: '0' }, to: { transform: 'translateX(0)', opacity: '1' } },
        slideInUp: { from: { transform: 'translateY(20px)', opacity: '0' }, to: { transform: 'translateY(0)', opacity: '1' } },
        fadeIn: { from: { opacity: '0' }, to: { opacity: '1' } },
        glow: { '0%, 100%': { boxShadow: '0 0 5px rgba(255,45,85,0.3)' }, '50%': { boxShadow: '0 0 20px rgba(255,45,85,0.8), 0 0 40px rgba(255,45,85,0.4)' } },
      },
      backgroundImage: {
        'grid-pattern': "url(\"data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23162540' fill-opacity='0.4'%3E%3Cpath d='M0 40L40 0H20L0 20M40 40V20L20 40'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")",
      },
    },
  },
  plugins: [],
};
