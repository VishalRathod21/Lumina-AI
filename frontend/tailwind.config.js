/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: '#000000',
        surface: '#0D0D0D',
        'surface-2': '#151515',
        'surface-3': '#1C1C1C',
        border: 'rgba(255, 255, 255, 0.08)',
        'border-strong': 'rgba(255, 255, 255, 0.16)',
        'border-focus': 'rgba(255, 90, 60, 0.55)',
        'text-primary': '#FAFAFA',
        'text-secondary': '#8A8A8A',
        'text-faint': '#4D4D4D',
        'text-disabled': '#333333',
        accent: '#FF5A3C',
        'accent-hover': '#FF7052',
        'accent-dim': 'rgba(255, 90, 60, 0.12)',
        'accent-dim-strong': 'rgba(255, 90, 60, 0.22)',
        success: '#3FB950',
        error: '#F85149',
      },
      fontFamily: {
        sans: ['Inter Tight', 'Inter', '-apple-system', 'sans-serif'],
        reading: ['Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      borderRadius: {
        sm: '6px',
        md: '8px',
        lg: '12px',
        xl: '16px',
      },
    },
  },
  plugins: [],
}
