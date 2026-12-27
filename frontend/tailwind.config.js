/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        clinical: {
          base: '#F4F7F9',
          surface: '#FFFFFF',
          soft: '#EEF3F6',
          tint: '#E6EFF3',
          teal: '#6FA3B6',
          tealDark: '#538BA0',
          tealDeep: '#3D7287',
          blue: '#3373A5',
          blueDark: '#265D88',
          border: '#DCE4EA',
          borderStrong: '#C5D1DA',
        },
        midnight: {
          base: '#F4F7F9',
          sidebar: '#FFFFFF',
          card: '#FFFFFF',
          cardElevated: '#F8FAFB',
        },
        ivory: {
          50: '#FFFFFF',
          100: '#1F2A33',
          200: '#3373A5',
          300: '#4F5A64',
          400: '#75828E',
        },
        sage: {
          50: '#F2F7F9',
          100: '#E5EFF3',
          200: '#C8DCE4',
          300: '#9DC0CE',
          400: '#6FA3B6',
          500: '#538BA0',
          600: '#3D7287',
        },
        accent: {
          sage: '#538BA0',
          teal: '#6FA3B6',
          blue: '#3373A5',
          ivory: '#3373A5',
          muted: '#DCE4EA',
        },
        primary: {
          50: '#F2F7FA',
          100: '#E4EFF5',
          200: '#C5DCE9',
          300: '#9AC0D6',
          400: '#6FA3B6',
          500: '#4E8BA8',
          600: '#3373A5',
          700: '#265D88',
          800: '#1F4B6E',
          900: '#1F2A33',
        },
        border: '#DCE4EA',
        card: '#FFFFFF',
        background: '#F4F7F9',
      },
      fontFamily: {
        sans: ['Inter', 'Manrope', 'system-ui', '-apple-system', 'sans-serif'],
        heading: ['Manrope', 'Inter', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
