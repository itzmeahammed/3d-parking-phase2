/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        'deep-teal': '#004F4D',
        'warm-sand': '#E2C275',
        'charcoal': '#1E1E1E',
        'mint': '#98FF98',
        'coral': '#FF6F61',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        'float': 'float 3s ease-in-out infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        glow: {
          '0%': { boxShadow: '0 0 5px rgba(20, 184, 166, 0.5)' },
          '100%': { boxShadow: '0 0 20px rgba(20, 184, 166, 0.8)' },
        },
      },
      backdropBlur: {
        xs: '2px',
      },
    },
  },
  plugins: [],
  safelist: [
    'bg-teal-100',
    'bg-teal-500',
    'bg-teal-600',
    'bg-gray-100',
    'bg-gray-500',
    'bg-gray-600',
    'bg-amber-100',
    'bg-amber-500',
    'bg-amber-600',
    'bg-green-100',
    'bg-green-500',
    'bg-green-600',
    'bg-blue-100',
    'bg-blue-500',
    'bg-blue-600',
    'text-teal-600',
    'text-gray-600',
    'text-amber-600',
    'text-green-600',
    'text-blue-600',
    'dark:bg-teal-900/30',
    'dark:bg-gray-900/30',
    'dark:bg-amber-900/30',
    'dark:bg-green-900/30',
    'dark:bg-blue-900/30',
    'dark:text-teal-400',
    'dark:text-gray-400',
    'dark:text-amber-400',
    'dark:text-green-400',
    'dark:text-blue-400',
  ],
};