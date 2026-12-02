/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        paper: {
          50: '#FDFCFB',
          100: '#FAF8F5',
          200: '#F4EFEA',
          300: '#EBE4DB',
          400: '#DDD2C3',
          500: '#C7B7A2'
        },
        ink: {
          900: '#141416',
          800: '#232326',
          700: '#38383D',
          600: '#52525B',
          500: '#71717A',
          400: '#A1A1AA',
          300: '#D4D4D8'
        },
        editorial: {
          accent: '#C2410C', // warm terracotta
          accentHover: '#9A3412',
          light: '#FFF7ED',
          border: '#E7E5E4'
        },
        // Dedicated dark palette for obsidian literary theme
        night: {
          950: '#0B0B0C', // deep obsidian
          900: '#121214', // page background
          850: '#17171A', // elevated surface
          800: '#1E1E23', // card background
          750: '#26262D', // card hover
          700: '#33333C', // borders
          600: '#464652',
          500: '#686877',
          400: '#9494A4',
          300: '#BFBFCB',
          200: '#E2E2E9',
          100: '#F4F4F8'
        }
      },
      fontFamily: {
        serif: ['Newsreader', 'Merriweather', 'Georgia', 'serif'],
        sans: ['Plus Jakarta Sans', 'Inter', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'Courier New', 'monospace']
      }
    },
  },
  plugins: [],
}
